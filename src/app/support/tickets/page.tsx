import Link from "next/link";
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";

export default function SupportTicketsPage() {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <main id="content" className="mx-auto flex w-full max-w-3xl flex-col px-4 py-16 md:px-8">
        <h1 className="text-4xl font-semibold tracking-tight">Support</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-text-secondary">
          Choose the form that matches what you need. Bug reports and suggestions are saved with the workspace. For account or license questions, write to support.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link href="/support/bugs" className="rounded-lg border border-border bg-surface p-5 transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
            <h2 className="text-lg font-medium text-text">Report a bug</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">Tell us what broke, the steps to reproduce it, and the version you used.</p>
          </Link>
          <Link href="/support/suggestions" className="rounded-lg border border-border bg-surface p-5 transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
            <h2 className="text-lg font-medium text-text">Make a suggestion</h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">Describe a change that would make the workspace easier to use.</p>
          </Link>
        </div>
        <p className="mt-8 text-sm text-text-secondary">
          Contact: <a className="text-text underline underline-offset-2" href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>
        </p>
      </main>
      <Footer />
    </div>
  );
}
