import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { defaultScopes, issueAuthorizationCode } from "@/lib/server/mcp/tokens";
import { issuerUrl, mcpResourceUrl, resolveOrigin } from "@/lib/server/mcp/origin";
import { resolveOAuthClient } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

function readCookie(value?: string) {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function POST(req: Request) {
  const form = await req.formData();
  const clientId = String(form.get("client_id") ?? "");
  const redirectUri = String(form.get("redirect_uri") ?? "");
  const state = String(form.get("state") ?? "");
  const codeChallenge = String(form.get("code_challenge") ?? "");
  const resource = String(form.get("resource") ?? "");
  const scope = String(form.get("scope") ?? "");
  const decision = String(form.get("decision") ?? "deny");

  const origin = resolveOrigin(req);
  const issuer = issuerUrl(origin);
  const client = await resolveOAuthClient(clientId);

  const fail = (error: string) => {
    if (!client || !client.redirectUris.includes(redirectUri)) {
      return NextResponse.json({ error }, { status: 400 });
    }
    const url = new URL(redirectUri);
    url.searchParams.set("error", error);
    if (state) url.searchParams.set("state", state);
    url.searchParams.set("iss", issuer);
    return NextResponse.redirect(url, 303);
  };

  if (!client || !client.redirectUris.includes(redirectUri)) {
    return NextResponse.json({ error: "invalid_client" }, { status: 400 });
  }

  if (decision !== "allow") return fail("access_denied");
  if (!codeChallenge) return fail("invalid_request");

  const cookieStore = await cookies();
  const sessionToken = readCookie(cookieStore.get("token")?.value);
  const refreshToken = readCookie(cookieStore.get("refresh")?.value);
  if (!sessionToken) {
    const next = `/oauth/authorize?${new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      resource,
      scope,
    }).toString()}`;
    return NextResponse.redirect(new URL(`/auth/signin?next=${encodeURIComponent(next)}`, origin), 303);
  }

  const { data: { user }, error } = await supabase.auth.getUser(sessionToken);
  if (error || !user) return fail("access_denied");

  const code = issueAuthorizationCode({
    userId: user.id,
    sessionToken,
    refreshToken,
    clientId,
    redirectUri,
    scopes: defaultScopes(scope),
    resource: resource || mcpResourceUrl(origin),
    codeChallenge,
  });

  const url = new URL(redirectUri);
  url.searchParams.set("code", code);
  if (state) url.searchParams.set("state", state);
  url.searchParams.set("iss", issuer);
  return NextResponse.redirect(url, 303);
}
