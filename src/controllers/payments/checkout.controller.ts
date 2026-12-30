import {
  createCheckoutRequest,
  createHostedCheckoutRequest,
  fetchPaymentStatusRequest,
} from "@/client/payment";
import type { CheckoutSummary, CheckoutTarget, PaymentStatus } from "@/types/checkout.types";

export async function createCheckoutController(token: string, target: CheckoutTarget) {
  const req = await createCheckoutRequest(token, target);

  return {
    message: req.data.message as string | undefined,
    status: req.status,
    client_secret: req.data.client_secret as string | undefined,
    summary: req.data.summary as CheckoutSummary | undefined,
  };
}

export async function createHostedCheckoutController(token: string, target: CheckoutTarget) {
  const req = await createHostedCheckoutRequest(token, target);

  return {
    message: req.data.message as string | undefined,
    status: req.status,
    link: req.data.checkout_link as string | undefined,
  };
}

export async function fetchPaymentStatusController(token: string, sessionId: string) {
  const req = await fetchPaymentStatusRequest(token, sessionId);

  return {
    message: req.data.message as string | undefined,
    status: req.status,
    payment: req.data.payment as PaymentStatus | undefined,
  };
}
