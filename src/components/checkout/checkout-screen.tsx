"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import OrderSummary from "@/components/checkout/order-summary";
import PaymentNotice from "@/components/checkout/payment-notice";
import MainButton from "@/components/ui/buttons/main";
import { getHostedCheckout, resetCheckout, startCheckout } from "@/modules/payments/checkout.module";
import { hasSession } from "@/services/session.service";
import type { CheckoutSession, CheckoutTarget } from "@/types/checkout.types";
import { HAS_EMBEDDED_CHECKOUT, checkoutPath, signInPath } from "@/utils/checkout";

const PaymentForm = dynamic(() => import("@/components/checkout/payment-form"), { ssr: false });

export default function CheckoutScreen({ target }: { target: CheckoutTarget }) {
  const router = useRouter();
  const path = checkoutPath(target);
  const plan = target.kind === "plan" ? target.plan : null;

  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Counts retries; each one asks for a session again.
  const [attempt, setAttempt] = useState(0);
  const [openingStripe, setOpeningStripe] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!hasSession()) {
      router.replace(signInPath(path));
      return;
    }
    if (!HAS_EMBEDDED_CHECKOUT) return;
    (async () => {
      const result = await startCheckout(plan ? { kind: "plan", plan } : { kind: "team" });
      if (cancelled) return;
      if (result.state === "signed-out") router.replace(signInPath(path));
      else if (result.state === "error") setError(result.message);
      else setSession(result.session);
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt, path, plan, router]);

  const restart = useCallback(() => {
    resetCheckout();
    setSession(null);
    setError(null);
    setAttempt((value) => value + 1);
  }, []);

  const unavailable = useCallback((message: string) => {
    resetCheckout();
    setError(message);
  }, []);

  async function payOnStripe() {
    setOpeningStripe(true);
    const result = await getHostedCheckout(target);
    if ("link" in result) {
      window.location.assign(result.link);
      return;
    }
    setOpeningStripe(false);
    if ("signedOut" in result) router.replace(signInPath(path));
    else setError(result.message);
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-14">
      <Link
        href={plan ? "/pricing" : "/settings?section=team"}
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-text-secondary transition-colors duration-150 hover:text-text">
        <ArrowLeftIcon size={15} aria-hidden />
        {plan ? "Back to pricing" : "Back to team settings"}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text md:text-3xl">Checkout</h1>

      <div className="mt-6 grid items-start gap-6 md:mt-8 md:grid-cols-2 lg:gap-10">
        <OrderSummary plan={plan} summary={session?.summary ?? null} loading={!session && !error && HAS_EMBEDDED_CHECKOUT} />

        <section aria-labelledby="payment-title" className="rounded-xl border border-border bg-surface p-5 md:p-6">
          <h2 id="payment-title" className="mb-5 text-base font-medium text-text">Payment</h2>

          {error || !HAS_EMBEDDED_CHECKOUT ? (
            <div className="flex flex-col gap-4">
              <p role={error ? "alert" : undefined} className="text-sm leading-6 text-text-secondary">
                {error ?? "You finish this payment on Stripe's secure page."}
              </p>
              {HAS_EMBEDDED_CHECKOUT && <MainButton size="w-full" className="min-h-11" action={restart}>Try again</MainButton>}
              <button
                type="button"
                disabled={openingStripe}
                aria-busy={openingStripe || undefined}
                onClick={() => void payOnStripe()}
                className={
                  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md px-4 text-sm transition-colors duration-150 disabled:cursor-wait disabled:opacity-50 " +
                  (HAS_EMBEDDED_CHECKOUT
                    ? "border border-border text-text hover:bg-surface-hover"
                    : "bg-main font-medium text-on-main hover:bg-main-hover")
                }>
                {openingStripe ? "Opening Stripe…" : HAS_EMBEDDED_CHECKOUT ? "Pay on Stripe's page instead" : "Continue to Stripe"}
              </button>
            </div>
          ) : session ? (
            <PaymentForm
              key={session.client_secret}
              clientSecret={session.client_secret}
              onRestart={restart}
              onUnavailable={unavailable}
            />
          ) : (
            <div role="status" aria-label="Preparing your payment" className="flex flex-col gap-4 motion-safe:animate-pulse">
              <div className="h-11 rounded-md bg-surface-active" />
              <div className="h-11 rounded-md bg-surface-active" />
              <div className="h-11 rounded-md bg-surface-active" />
            </div>
          )}

          <div className="mt-5">
            <PaymentNotice />
          </div>
        </section>
      </div>
    </main>
  );
}
