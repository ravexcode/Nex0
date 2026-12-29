"use client";

import Link from "next/link";
import PageLayout from "@/components/layouts/page";

export default function SuccessPayment() {
  return (
    <PageLayout>
      <main id="content" className="relative flex h-full w-full flex-col items-center justify-center py-20">
        <section className="z-2 flex w-full max-w-md flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-10 text-center text-text">
          <h1 className="text-3xl font-semibold tracking-tight">Payment recorded</h1>
          <p className="text-sm leading-6 text-text-secondary">
            Your plan is saved on this account. Open the dashboard to keep working, or review the payment in Settings.
          </p>
          <Link href="/dashboard" className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-stone-100 px-4 text-sm font-medium text-background hover:bg-white">
            Go to dashboard
          </Link>
          <Link href="/settings" className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-border px-4 text-sm text-text hover:bg-surface-hover">
            View payments
          </Link>
        </section>
      </main>
    </PageLayout>
  );
}
