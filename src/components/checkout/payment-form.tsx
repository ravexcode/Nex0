"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Appearance, Stripe } from "@stripe/stripe-js";
import { CheckoutElementsProvider, PaymentElement, useCheckoutElements } from "@stripe/react-stripe-js/checkout";

import MainButton from "@/components/ui/buttons/main";
import { STRIPE_PUBLISHABLE_KEY } from "@/utils/checkout";

let stripePromise: Promise<Stripe | null> | null = null;

/** Loads Stripe.js the first time the form is shown, and again after a failure. */
function getStripe() {
  stripePromise ??= loadStripe(STRIPE_PUBLISHABLE_KEY).catch((e: unknown) => {
    stripePromise = null;
    throw e;
  });
  return stripePromise;
}

// Stripe draws the fields in its own iframes, where our CSS variables do not
// exist: these are the values of the tokens in globals.css.
const APPEARANCE: Appearance = {
  theme: "night",
  labels: "above",
  variables: {
    colorPrimary: "#fafafa",
    colorBackground: "#070707",
    colorText: "#fafafa",
    colorTextSecondary: "#a3a3a3",
    colorTextPlaceholder: "#808080",
    colorDanger: "#f87171",
    colorSuccess: "#4ade80",
    colorWarning: "#facc15",
    fontFamily: "ui-sans-serif, system-ui, sans-serif",
    fontSizeBase: "16px",
    fontSizeSm: "14px",
    borderRadius: "6px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid #2e2e2e", boxShadow: "none" },
    ".Input:focus": { border: "1px solid #fafafa", boxShadow: "none", outline: "none" },
    ".Input--invalid": { border: "1px solid #f87171", boxShadow: "none" },
    ".Tab, .Block, .AccordionItem": { border: "1px solid #1c1c1c", backgroundColor: "#0c0c0c", boxShadow: "none" },
    ".Tab--selected": { border: "1px solid #fafafa", color: "#fafafa", boxShadow: "none" },
  },
};

const FAILED = "The payment did not go through. Check the details or use another method.";

type FormProps = {
  /** Creates a new session, for when this one can no longer be used. */
  onRestart: () => void;
  /** Shown when Stripe's form cannot load. */
  onUnavailable: (message: string) => void;
};

function Skeleton() {
  return (
    <div role="status" aria-label="Loading payment form" className="flex flex-col gap-4 motion-safe:animate-pulse">
      <div className="h-11 rounded-md bg-surface-active" />
      <div className="h-11 rounded-md bg-surface-active" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-11 rounded-md bg-surface-active" />
        <div className="h-11 rounded-md bg-surface-active" />
      </div>
    </div>
  );
}

function Fields({ onRestart, onUnavailable }: FormProps) {
  const state = useCheckoutElements();
  const [ready, setReady] = useState(false);
  const [paying, setPaying] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const alert = useRef<HTMLParagraphElement>(null);

  const loadError = state.type === "error" ? state.error.message : null;
  useEffect(() => {
    if (loadError) onUnavailable("Stripe's payment form could not be loaded. Nothing was charged.");
  }, [loadError, onUnavailable]);

  useEffect(() => {
    if (error) alert.current?.focus();
  }, [error]);

  if (state.type !== "success") return <Skeleton />;
  const { checkout } = state;

  if (checkout.status.type === "complete") {
    return (
      <div className="flex flex-col gap-4 text-sm leading-6 text-text-secondary">
        <p role="status">
          {paying ? "Payment submitted. Opening its status…" : "This order was already submitted. You do not need to pay again."}
        </p>
        <Link
          href={`/payments/success?session_id=${encodeURIComponent(checkout.id)}`}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-main px-4 font-medium text-on-main hover:bg-main-hover">
          See the payment status
        </Link>
      </div>
    );
  }

  if (checkout.status.type === "expired") {
    return (
      <div className="flex flex-col gap-4 text-sm leading-6 text-text-secondary">
        <p>This checkout expired before it was paid. Nothing was charged.</p>
        <MainButton size="w-full" action={onRestart}>Start again</MainButton>
      </div>
    );
  }

  const amount = checkout.total.total.amount;
  // The account's email is already in the session; only accounts without one are asked.
  const askEmail = !checkout.email;

  async function pay(event: React.FormEvent) {
    event.preventDefault();
    if (paying) return;
    setPaying(true);
    setError(null);
    try {
      // On success Stripe redirects to /payments/success, so only errors return here.
      const result = await checkout.confirm(askEmail ? { email: email.trim() } : undefined);
      if (result.type === "success") return;
      setError(result.error.message || FAILED);
    } catch {
      setError("The payment could not be confirmed. Check your connection before you try again.");
    }
    setPaying(false);
  }

  return (
    <form onSubmit={(event) => void pay(event)} className="flex flex-col gap-5" aria-busy={paying || undefined}>
      {askEmail && (
        <label className="flex flex-col gap-1.5 text-sm text-text">
          Email for the receipt
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11 rounded-md border border-border-hover bg-background-secondary px-3 text-text"
          />
        </label>
      )}

      {!ready && <Skeleton />}
      <div className={ready ? undefined : "h-0 overflow-hidden"}>
        <PaymentElement
          options={{ layout: "tabs" }}
          onReady={() => setReady(true)}
          onChange={() => setError(null)}
          onLoadError={() => onUnavailable("Stripe's payment form could not be loaded. Nothing was charged.")}
        />
      </div>

      {error && (
        <p ref={alert} role="alert" tabIndex={-1} className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2.5 text-sm leading-6 text-danger">
          {error}
        </p>
      )}

      <MainButton type="submit" size="w-full" className="min-h-11" isLoading={paying} isDisabled={!ready}>
        {paying ? "Processing payment…" : `Pay ${amount}`}
      </MainButton>
    </form>
  );
}

/** Stripe's Payment Element. Card and bank fields live in Stripe's iframes, never in our page. */
export default function PaymentForm({ clientSecret, ...form }: FormProps & { clientSecret: string }) {
  const [stripe] = useState(getStripe);

  return (
    <CheckoutElementsProvider
      stripe={stripe}
      options={{ clientSecret, elementsOptions: { appearance: APPEARANCE }, adaptivePricing: { allowed: false } }}>
      <Fields {...form} />
    </CheckoutElementsProvider>
  );
}
