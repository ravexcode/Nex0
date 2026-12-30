import type { CheckoutTarget } from "@/types/checkout.types";
import type { PaidPlan } from "@/utils/plans";
import { apiFetch } from "@/utils/http";

export async function captureRequest(token: string, plan: PaidPlan) {
  return apiFetch("/api/payments/capture", {
    method: "POST",
    token,
    body: {
      plan,
    },
  });
}

/** Asks for a session to render in our own checkout page. */
export async function createCheckoutRequest(token: string, target: CheckoutTarget) {
  return apiFetch(target.kind === "team" ? "/api/teams/checkout" : "/api/payments/capture", {
    method: "POST",
    token,
    body: target.kind === "team" ? { mode: "embedded" } : { mode: "embedded", plan: target.plan },
  });
}

/** Asks for the link of Stripe's hosted page. */
export async function createHostedCheckoutRequest(token: string, target: CheckoutTarget) {
  return target.kind === "team"
    ? apiFetch("/api/teams/checkout", { method: "POST", token })
    : captureRequest(token, target.plan);
}

export async function fetchPaymentStatusRequest(token: string, sessionId: string) {
  return apiFetch(`/api/payments/status?session_id=${encodeURIComponent(sessionId)}`, { method: "GET", token });
}
