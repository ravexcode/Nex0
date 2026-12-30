import type { CheckoutTarget } from "@/types/checkout.types";

/** Stripe's publishable key. Public by design; inlined in the browser bundle at build time. */
export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PK?.trim() ?? "";

/** Without a publishable key, payments keep using Stripe's hosted page. */
export const HAS_EMBEDDED_CHECKOUT = STRIPE_PUBLISHABLE_KEY.startsWith("pk_");

export function checkoutPath(target: CheckoutTarget) {
  return target.kind === "team" ? "/checkout?team=1" : `/checkout?plan=${target.plan}`;
}

export function signInPath(next: string) {
  return `/auth/signin?next=${encodeURIComponent(next)}`;
}

/** USD cents as "$20.00". */
export function formatCents(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}
