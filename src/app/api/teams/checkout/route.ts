import type { NextRequest } from "next/server";

import supabase from "@/lib/server/db";
import { checkoutModeOf, createCheckout } from "@/lib/server/checkout";
import { findUserTeam, getAuthUser, invoiceFor } from "@/lib/server/billing-team";
import { PLANS, TEAM_DISCOUNT, teamPriceCents, type PaidPlan } from "@/utils/plans";
import * as Handler from "@/app/api/handlers";

/**
 * One Stripe Checkout for the whole team: a line item per active member at
 * their plan's price minus the team discount. The lead pays and gets the
 * invoice; the webhook records a 30-day payment for each member.
 */
export async function POST(req: NextRequest) {
  try {
    // The hosted flow sends no body.
    const mode = checkoutModeOf(await req.json().catch(() => null));

    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to pay for your team");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") {
      return Handler.errorTemplate("Only the team lead pays the team invoice", "Forbidden", 403);
    }

    const { data: rows, error } = await supabase
      .from("team_members")
      .select("user_id, plan, status")
      .eq("team_id", found.team.id)
      .eq("status", "active");
    if (error) return Handler.supabaseErrorHandler(error);

    const members = (rows ?? []) as { user_id: string; plan: PaidPlan; status: "active" }[];
    if (members.length === 0) return Handler.errorTemplate("The team has no active members", "Bad request", 400);

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", members.map((member) => member.user_id));

    const invoice = invoiceFor(members);
    const discountLabel = `${Math.round(TEAM_DISCOUNT * 100)}% team discount`;

    const nameOf = (userId: string) =>
      (profiles ?? []).find((profile) => profile.id === userId)?.display_name ?? "Member";

    return await createCheckout(mode, {
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: `${found.team.name}: ${members.length} member plan${members.length === 1 ? "" : "s"} for 30 days, ${discountLabel}.`,
        },
      },
      line_items: members.map((member) => ({
        price_data: {
          currency: "usd",
          unit_amount: teamPriceCents(member.plan),
          product_data: {
            name: `Ravexzero ${PLANS[member.plan].name} plan for ${nameOf(member.user_id)}`,
            description: `${discountLabel} (regular $${PLANS[member.plan].price})`,
            // Read back by the webhook to record each member's payment.
            metadata: { user_id: member.user_id, plan: member.plan },
          },
        },
        quantity: 1,
      })),
      customer_email: user.email ?? undefined,
      metadata: {
        kind: "team",
        team_id: found.team.id,
        email: user.email ?? "",
        user_id: user.id,
        payment: invoice.total.toString(),
        plan: "team",
      },
    }, {
      title: found.team.name,
      lines: members.map((member) => ({
        name: nameOf(member.user_id),
        plan: member.plan,
        amount: PLANS[member.plan].price * 100,
      })),
      subtotal: invoice.subtotal,
      discount: invoice.discount,
      total: invoice.total,
    });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
