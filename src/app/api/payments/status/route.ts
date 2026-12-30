import { type NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { stripe } from "@/lib/server/stripe";
import { getAuthUser } from "@/lib/server/billing-team";
import type { PaymentState, PaymentStatus } from "@/types/checkout.types";
import * as Handler from "@/app/api/handlers";

const NOT_FOUND = "Payment not found";

function stateOf(session: Stripe.Checkout.Session): PaymentState {
  if (session.payment_status === "paid") return "paid";
  if (session.status !== "complete") return "incomplete";

  // Completed but unpaid: a delayed method that is still pending, or that failed.
  const intent = session.payment_intent;
  const status = intent && typeof intent === "object" ? intent.status : null;
  return status === "requires_payment_method" || status === "canceled" ? "incomplete" : "processing";
}

/** Status of one Checkout Session, only for the user who started it. */
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to see this payment");

    const id = req.nextUrl.searchParams.get("session_id") ?? "";
    if (!/^cs_[A-Za-z0-9_]{1,250}$/.test(id)) return Handler.notFoundErrorHandler(NOT_FOUND);

    let session: Stripe.Checkout.Session;
    try {
      session = await stripe.checkout.sessions.retrieve(id, { expand: ["payment_intent"] });
    } catch (e: unknown) {
      if (e instanceof Stripe.errors.StripeInvalidRequestError && e.code === "resource_missing") {
        return Handler.notFoundErrorHandler(NOT_FOUND);
      }
      throw e;
    }

    // Same answer as an unknown id: do not reveal other people's sessions.
    if (session.metadata?.user_id !== user.id) return Handler.notFoundErrorHandler(NOT_FOUND);

    const payment: PaymentStatus = {
      state: stateOf(session),
      kind: session.metadata.kind === "team" ? "team" : "plan",
      plan: session.metadata.plan ?? "",
      amount: session.amount_total ?? 0,
    };
    return NextResponse.json({ message: "Payment got", payment });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
