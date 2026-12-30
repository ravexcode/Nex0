import { NextResponse } from "next/server";

import supabase from "@/lib/server/db";
import { stripe } from "@/lib/server/stripe";
import { findUserTeam, getAuthUser, invoiceFor } from "@/lib/server/billing-team";
import { PLANS, TEAM_DISCOUNT, teamPriceCents, type PaidPlan } from "@/utils/plans";
import * as Handler from "@/app/api/handlers";

const projectURL = process.env.API_URL || "http://localhost:7000";

/**
 * One Stripe Checkout for the whole team: a line item per active member at
 * their plan's price minus the team discount. The lead pays and gets the
 * invoice; the webhook records a 30-day payment for each member.
 */
export async function POST() {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to pay for your team");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") return Handler.unauthorizedErrorHandler("Only the team lead pays the team invoice");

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

    const session = await stripe.checkout.sessions.create({
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: `${found.team.name}: ${members.length} member plan${members.length === 1 ? "" : "s"} for 30 days, ${discountLabel}.`,
        },
      },
      success_url: `${projectURL}/payments/success/`,
      line_items: members.map((member) => {
        const name = (profiles ?? []).find((profile) => profile.id === member.user_id)?.display_name ?? "Member";
        return {
          price_data: {
            currency: "usd",
            unit_amount: teamPriceCents(member.plan),
            product_data: {
              name: `Ravexzero ${PLANS[member.plan].name} plan for ${name}`,
              description: `${discountLabel} (regular $${PLANS[member.plan].price})`,
              // Read back by the webhook to record each member's payment.
              metadata: { user_id: member.user_id, plan: member.plan },
            },
          },
          quantity: 1,
        };
      }),
      mode: "payment",
      customer_email: user.email ?? undefined,
      metadata: {
        kind: "team",
        team_id: found.team.id,
        email: user.email ?? "",
        user_id: user.id,
        payment: invoice.total.toString(),
        plan: "team",
      },
    });

    return NextResponse.json({ message: "Checkout got successfully!", checkout_link: session.url });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
