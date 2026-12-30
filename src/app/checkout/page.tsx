import type { Metadata } from "next";
import Link from "next/link";

import PageLayout from "@/components/layouts/page";
import CheckoutScreen from "@/components/checkout/checkout-screen";
import type { CheckoutTarget } from "@/types/checkout.types";
import { isPaidPlan } from "@/utils/plans";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Pay for a Ravexzero plan.",
  alternates: { canonical: "/checkout" },
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { plan, team } = await searchParams;
  const target: CheckoutTarget | null =
    team === "1" ? { kind: "team" } : isPaidPlan(plan) ? { kind: "plan", plan } : null;

  return (
    <PageLayout>
      {target ? (
        <CheckoutScreen key={target.kind === "team" ? "team" : target.plan} target={target} />
      ) : (
        <main className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-24 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-text">Choose a plan first</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            This link does not match a plan you can buy. Pick Plus, Pro or Ultra on the pricing page.
          </p>
          <Link href="/pricing" className="mt-6 inline-flex min-h-11 items-center rounded-md bg-main px-5 text-sm font-medium text-on-main hover:bg-main-hover">
            See plans
          </Link>
        </main>
      )}
    </PageLayout>
  );
}
