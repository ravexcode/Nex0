import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { stripe } from "@/lib/server/stripe";
import type { CheckoutSummary } from "@/types/checkout.types";

const projectURL = process.env.API_URL || "http://localhost:7000";

/** hosted: Stripe's own page. embedded: our /checkout page with Stripe's Payment Element. */
export type CheckoutMode = "hosted" | "embedded";

/** Hosted unless the browser asks for embedded: the MCP start_checkout tool needs a link. */
export function checkoutModeOf(body: unknown): CheckoutMode {
  return (body as { mode?: unknown } | null)?.mode === "embedded" ? "embedded" : "hosted";
}

type CheckoutOrder = Pick<
  Stripe.Checkout.SessionCreateParams,
  "line_items" | "metadata" | "invoice_creation" | "customer_email"
>;

/**
 * Creates the Checkout Session and answers the request. Both modes share the
 * order, so the webhook sees the same line items and metadata.
 */
export async function createCheckout(mode: CheckoutMode, order: CheckoutOrder, summary: CheckoutSummary) {
  if (mode === "embedded") {
    const session = await stripe.checkout.sessions.create({
      ...order,
      mode: "payment",
      ui_mode: "elements",
      return_url: `${projectURL}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
    });
    if (!session.client_secret) throw new Error("Stripe did not return a client secret");

    return NextResponse.json({
      message: "Checkout got successfully!",
      client_secret: session.client_secret,
      summary,
    });
  }

  const session = await stripe.checkout.sessions.create({
    ...order,
    mode: "payment",
    success_url: `${projectURL}/payments/success/`,
  });

  return NextResponse.json({
    message: "Checkout got successfully!",
    checkout_link: session.url,
  });
}
