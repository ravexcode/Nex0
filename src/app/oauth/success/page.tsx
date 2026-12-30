"use client";

import Link from "next/link";
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import { MailIcon } from "lucide-react";

export default function AuthSuccess() {
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <main id="content" className="relative flex h-full flex-col items-center justify-center py-20">
        <section className="z-2 flex w-full max-w-md flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-8 text-center">
          <MailIcon size={40} strokeWidth={1.5} className="text-main" aria-hidden />
          <h1 className="text-3xl font-semibold tracking-tight">Check your email</h1>
          <p className="text-sm leading-6 text-text-secondary">
            If the account needs confirmation, open the message we sent. You can also sign in if the account is already active.
          </p>
          <Link href="/auth/signin" className="mt-3 inline-flex min-h-11 items-center rounded-md bg-main px-5 text-sm font-medium text-on-main hover:bg-main-hover">
            Sign in
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
