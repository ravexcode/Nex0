import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/server/db";
import * as Handler from "@/app/api/handlers";

type OAuthProvider = "github" | "gitlab" | "google";

// The callback must be on the domain the user is on (production, preview or
// localhost), so it comes from the request itself. Each domain's
// /oauth/callback has to be listed in Supabase Auth > URL Configuration >
// Redirect URLs; otherwise Supabase falls back to the Site URL.
export function appUrl(req: Request) {
  try {
    return new URL(req.url).origin;
  } catch {
    return (process.env.API_URL || "http://localhost:7000").replace(/\/+$/, "");
  }
}

/** Builds the provider sign-in URL. The browser follows it, then lands on /oauth/callback. */
export async function oauthRedirect(req: Request, provider: OAuthProvider) {
  try {
    const { data, error } = await createAuthClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${appUrl(req)}/oauth/callback` },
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
