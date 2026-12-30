import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/server/db";
import * as Handler from "@/app/api/handlers";

type OAuthProvider = "github" | "gitlab" | "google";

function appUrl() {
  return (process.env.API_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:7000").replace(/\/+$/, "");
}

/** Builds the provider sign-in URL. The browser follows it, then lands on /oauth/callback. */
export async function oauthRedirect(provider: OAuthProvider) {
  try {
    const { data, error } = await createAuthClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${appUrl()}/oauth/callback` },
    });

    if (error || !data?.url) {
      return Handler.errorTemplate(
        error?.message ?? `Sign in with ${provider} is not available`,
        "Service Unavailable",
        503
      );
    }

    return NextResponse.json({ message: `Ready for start with ${provider}`, url: data.url });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
