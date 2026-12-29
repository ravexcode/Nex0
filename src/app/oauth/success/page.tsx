"use client";

import Link from "next/link";
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import { IconMail } from "@tabler/icons-react";

export default function AuthSuccess() {
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <main id="content" className="relative flex h-full flex-col items-center justify-center py-20">
        <section className="z-2 flex w-full max-w-md flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-8 text-center">
          <IconMail size={40} stroke={1.5} className="text-main" aria-hidden />
          <h1 className="text-3xl font-semibold tracking-tight">Check your email</h1>
          <p className="text-sm leading-6 text-text-secondary">
            If the account needs confirmation, open the message we sent. You can also sign in if the account is already active.
          </p>
          <Link href="/auth/signin" className="mt-3 inline-flex min-h-11 items-center rounded-md bg-stone-100 px-5 text-sm font-medium text-background hover:bg-white">
            Sign in
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
