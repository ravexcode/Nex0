import {
  getHostedCheckoutService,
  getPaymentStatusService,
  resetCheckoutService,
  startCheckoutService,
} from "@/services/payments/checkout.service";
import type { CheckoutTarget } from "@/types/checkout.types";

export function startCheckout(target: CheckoutTarget) {
  return startCheckoutService(target);
}

export function resetCheckout() {
  return resetCheckoutService();
}

export function getHostedCheckout(target: CheckoutTarget) {
  return getHostedCheckoutService(target);
}

export function getPaymentStatus(sessionId: string) {
  return getPaymentStatusService(sessionId);
}
