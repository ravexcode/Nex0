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

//Services imports
import { saveSession } from "@/services/session.service";
import { postLoginPath } from "@/utils/safe-path";
import { cancelSignIn, startSignIn } from "@/utils/sign-in-transition";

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
      const timer = setTimeout(() => {
        setError(failure ? failure.replaceAll("+", " ") : "The sign-in link is invalid or has expired.");
        cancelSignIn();
      }, 0);
      return () => clearTimeout(timer);
    }

    saveSession(access_token, refresh_token ?? undefined);
    startSignIn(next);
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
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-md bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover">
              Back to sign in
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    )
  }

  //SignInLoader (root layout) covers this route until the session is ready
  return null;
}
