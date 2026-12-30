"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getPaymentStatus } from "@/modules/payments/checkout.module";
import type { PaymentStatus, PaymentStatusResult } from "@/types/checkout.types";
import { checkoutPath, formatCents, signInPath } from "@/utils/checkout";
import { isPaidPlan, planName, PLAN_DAYS } from "@/utils/plans";

const RECHECK_MS = 4000;
const RECHECKS = 5;

const primaryClass =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md bg-main px-4 text-sm font-medium text-on-main hover:bg-main-hover disabled:cursor-wait disabled:opacity-50";
const secondaryClass =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md border border-border px-4 text-sm text-text hover:bg-surface-hover disabled:cursor-wait disabled:opacity-50";

function Card({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <section aria-live="polite" className="flex w-full max-w-md flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-10 text-center text-text">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mb-3 text-sm leading-6 text-text-secondary">{text}</p>
      {children}
    </section>
  );
}

function retryPath(payment: PaymentStatus) {
  if (payment.kind === "team") return checkoutPath({ kind: "team" });
  return isPaidPlan(payment.plan) ? checkoutPath({ kind: "plan", plan: payment.plan }) : "/pricing";
}

/**
 * Where Stripe sends the user after paying. Our checkout adds the session id,
 * so the real status is shown; the hosted page does not, so nothing is claimed.
 */
export default function PaymentResult({ sessionId }: { sessionId: string | null }) {
  const router = useRouter();
  const [result, setResult] = useState<PaymentStatusResult | null>(null);
  const [checks, setChecks] = useState(0);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      const next = await getPaymentStatus(sessionId);
      if (cancelled) return;
      if (next.state === "signed-out") {
        router.replace(signInPath(`/payments/success?session_id=${encodeURIComponent(sessionId)}`));
        return;
      }
      setResult(next);
      setChecking(false);
      // Card payments settle in seconds; bank ones take days, so this stops soon.
      if (next.state === "ready" && next.payment.state === "processing" && checks < RECHECKS) {
        timer = setTimeout(() => setChecks((value) => value + 1), RECHECK_MS);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [checks, router, sessionId]);

  const dashboard = <Link href="/dashboard" className={primaryClass}>Go to dashboard</Link>;
  const payments = <Link href="/settings" className={secondaryClass}>View payments</Link>;

  if (!sessionId) {
    return (
      <Card
        title="Thanks for using Ravexzero"
        text="If you completed a payment, Stripe is confirming it and your plan appears in Settings shortly after.">
        {dashboard}
        {payments}
      </Card>
    );
  }

  if (!result) return <Card title="Checking your payment" text="This takes a few seconds." />;

  const checkAgain = (
    <button
      type="button"
      disabled={checking}
      onClick={() => {
        setChecking(true);
        setChecks((value) => value + 1);
      }}
      className={result.state === "error" ? primaryClass : secondaryClass}>
      {checking ? "Checking…" : "Check again"}
    </button>
  );

  if (result.state === "error") {
    return <Card title="Status unavailable" text={`${result.message} Do not pay again until you have checked it.`}>{checkAgain}{payments}</Card>;
  }

  if (result.state !== "ready") {
    return (
      <Card title="Payment not found" text="This payment does not belong to the account you are signed in with, or the link is wrong.">
        {payments}
      </Card>
    );
  }

  const { payment } = result;
  const amount = formatCents(payment.amount);

  if (payment.state === "paid") {
    return (
      <Card
        title="Payment received"
        text={
          payment.kind === "team"
            ? `You paid ${amount} for your team. Every member on the invoice gets their plan for ${PLAN_DAYS} days. It can take a minute to appear.`
            : `You paid ${amount} for the ${planName(payment.plan)} plan. It lasts ${PLAN_DAYS} days and does not renew. It can take a minute to appear.`
        }>
        {dashboard}
        {payments}
      </Card>
    );
  }

  if (payment.state === "processing") {
    return (
      <Card
        title="Payment processing"
        text={`Your ${amount} payment is not confirmed yet. Some bank methods take a few days. The plan starts when the payment is confirmed, so you do not need to pay again.`}>
        {dashboard}
        {checkAgain}
      </Card>
    );
  }

  return (
    <Card title="Payment not completed" text="This payment was not completed and no plan was activated. You can try again or use another payment method.">
      <Link href={retryPath(payment)} className={primaryClass}>Try again</Link>
      <Link href="/support" className={secondaryClass}>Contact support</Link>
    </Card>
  );
}
