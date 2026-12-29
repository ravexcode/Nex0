import Link from "next/link";

export default function InConstruction() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-background px-4 text-text">
      <h1 className="text-center text-2xl font-semibold tracking-tight">This page is not available</h1>
      <p className="mt-2 max-w-md text-center text-sm text-text-secondary">
        The page you opened is not ready. Go back to the home page or open your dashboard.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-md bg-stone-100 px-5 text-sm font-medium text-background hover:bg-white">
          Go to home
        </Link>
        <Link href="/dashboard" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 text-sm text-text hover:bg-surface-hover">
          Open dashboard
        </Link>
      </div>
    </div>
  );
}
