//Client declaration
"use client";

//Components
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";

//React imports
import { useEffect, useState } from "react";

//Next imports
import { useRouter } from "next/navigation";
import Link from "next/link";

//Icons imports
import { IconSparkleHighlight } from "@tabler/icons-react";

//Services imports
import { saveSession } from "@/services/session.service";
import { postLoginPath } from "@/utils/safe-path";

export default function OAuthCallback(){
  //Next router setup
  const router = useRouter();
  const [ error, setError ] = useState<string | null>(null);

  //Starts the app
  useEffect(() => {
    // Supabase returns tokens (or an error) in the hash; some errors come in the query.
    const hash = new URLSearchParams(window.location.hash.substring(1));
    const query = new URLSearchParams(window.location.search);
    const next = postLoginPath();

    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    const failure =
      hash.get("error_description") ?? query.get("error_description") ??
      hash.get("error") ?? query.get("error");

    //Cleans the URL so the tokens don't stay in history
    window.history.replaceState({}, document.title, window.location.pathname);

    if(!access_token) {
      const timer = setTimeout(() => setError(
        failure ? failure.replaceAll("+", " ") : "The sign-in link is invalid or has expired."
      ), 0);
      return () => clearTimeout(timer);
    }

    saveSession(access_token, refresh_token ?? undefined);
    router.replace(next);
  }, [router]);

  if(error) {
    return (
      <div className="bg-background min-h-screen grid grid-rows-[auto_1fr_auto]">
        <Header />
        <main
        id="content"
        className="flex flex-col justify-center items-center min-h-130 px-4">
          <section
          role="alert"
          className="flex w-full max-w-100 flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-10 text-center text-text">
            <h1 className="text-2xl font-semibold tracking-tight">Sign-in failed</h1>
            <p className="text-sm text-text-secondary">{error}</p>
            <Link
            href="/auth/signin"
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-md bg-main px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-main-hover">
              Back to sign in
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="bg-background min-h-screen grid grid-rows-[auto_1fr_auto]">
      <Header />
      <main
      className="flex flex-col justify-center items-center min-h-130 animate-fade-in relative w-full overflow-hidden">

        <section
        className="z-2 flex min-w-90 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-surface px-6 py-10 text-center text-text">

          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-surface-hover">
            <IconSparkleHighlight
            size={50}
            className="text-main"
            aria-hidden />
          </div>

          <h1
          className="text-3xl font-semibold tracking-tight">
            Signing you in…
          </h1>
          <p
          role="status"
          className="text-sm text-text-secondary">
            You&apos;ll be redirected to the app in a moment.
          </p>

        </section>

        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden w-screen">
            <div
            className="absolute aspect-square left-1/2 top-1/1 -translate-x-1/2 -translate-y-1/2 h-150 bg-main/60 blur-3xl rounded-full animate-pulse" />
            <div className="bg-linear-to-t from-background to-transparent w-screen h-50 left-0 bottom-0 absolute z-3 pointer-events-none"></div>
          </div>
      </main>
      <Footer />
    </div>
  )
}