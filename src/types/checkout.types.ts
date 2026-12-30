import type { PaidPlan } from "@/utils/plans";

/** What is being paid: one plan for the signed-in user, or their team's invoice. */
export type CheckoutTarget = { kind: "plan"; plan: PaidPlan } | { kind: "team" };

/** Amounts in USD cents. */
export interface CheckoutLine {
  name: string;
  plan: PaidPlan;
  amount: number;
}

/** What the checkout page lists. Built by the server next to the Stripe session. */
export interface CheckoutSummary {
  title: string;
  lines: CheckoutLine[];
  subtotal: number;
  discount: number;
  total: number;
}

export interface CheckoutSession {
  client_secret: string;
  summary: CheckoutSummary;
}

export type CheckoutResult =
  | { state: "ready"; session: CheckoutSession }
  | { state: "signed-out" }
  | { state: "error"; message: string };

/** processing: the bank has not confirmed yet. incomplete: nothing was paid. */
export type PaymentState = "paid" | "processing" | "incomplete";

export interface PaymentStatus {
  state: PaymentState;
  kind: "plan" | "team";
  plan: string;
  /** USD cents. */
  amount: number;
}

export type PaymentStatusResult =
  | { state: "ready"; payment: PaymentStatus }
  | { state: "signed-out" }
  | { state: "not-found" }
  | { state: "error"; message: string };
