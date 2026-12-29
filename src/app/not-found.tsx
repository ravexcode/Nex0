"use client";

import PageLayout from "@/components/layouts/page";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <PageLayout>
      <main id="content" className="relative flex min-h-200 w-full flex-col items-center justify-center px-4">
        <p className="text-8xl font-medium tracking-tight text-text">404</p>
        <h1 className="mt-3 text-xl font-medium text-text">Page not found</h1>
        <p className="mt-2 max-w-md text-center text-sm text-text-secondary">
          That address is not part of NexZero. Go back home or open the dashboard.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center rounded-md bg-stone-100 px-5 text-sm font-medium text-background hover:bg-white">
            Go to home
          </Link>
          <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 text-sm text-text hover:bg-surface-hover">
            Open dashboard
          </Link>
        </div>
      </main>
    </PageLayout>
  );
}
