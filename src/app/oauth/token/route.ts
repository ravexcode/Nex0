import { corsHeaders, jsonWithCors, originFromRequest, resolveOAuthClient } from "@/lib/server/mcp/oauth";
import { consumeAuthorizationCode, resolveLiveSession } from "@/lib/server/mcp/sessions";
import { defaultScopes, issueTokenPair, pkceS256, readGrant } from "@/lib/server/mcp/tokens";
import { mcpResourceUrl } from "@/lib/server/mcp/origin";

export const dynamic = "force-dynamic";

async function readBody(req: Request) {
  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await req.json()) as Record<string, string>;
  }

  const text = await req.text();
  return Object.fromEntries(new URLSearchParams(text).entries());
}

async function liveSession(grant: {
  jti: string;
  sessionToken: string;
  refreshToken?: string | null;
}) {
  return resolveLiveSession({
    id: grant.jti,
    accessToken: grant.sessionToken,
    refreshToken: grant.refreshToken,
  });
}

export async function POST(req: Request) {
  try {
    const body = await readBody(req);
    const origin = originFromRequest(req);
    const grantType = body.grant_type;

    if (grantType === "refresh_token") {
      const grant = readGrant(body.refresh_token ?? "", "refresh");
      if (!grant) return jsonWithCors({ error: "invalid_grant" }, 400);

      const live = await liveSession(grant);
      if (!live) return jsonWithCors({ error: "invalid_grant" }, 400);

      const tokens = issueTokenPair({
        userId: grant.sub,
        sessionToken: live.sessionToken,
        refreshToken: live.refreshToken,
        clientId: grant.cid,
        scopes: grant.scp,
        resource: grant.res ?? mcpResourceUrl(origin),
      });
      return jsonWithCors(tokens);
    }

    if (grantType !== "authorization_code") {
      return jsonWithCors({ error: "unsupported_grant_type" }, 400);
    }

    const grant = readGrant(body.code ?? "", "code");
    if (!grant) return jsonWithCors({ error: "invalid_grant" }, 400);

    const client = body.client_id ? await resolveOAuthClient(body.client_id) : null;
    if (!client) return jsonWithCors({ error: "invalid_client" }, 401);
    if (grant.cid !== client.clientId) return jsonWithCors({ error: "invalid_grant" }, 400);
    if (grant.redir !== body.redirect_uri) return jsonWithCors({ error: "invalid_grant" }, 400);
    if (!body.code_verifier || pkceS256(body.code_verifier) !== grant.chal) {
      return jsonWithCors({ error: "invalid_grant", error_description: "PKCE verification failed" }, 400);
    }

    if (body.resource && grant.res && body.resource !== grant.res) {
      return jsonWithCors({ error: "invalid_target" }, 400);
    }

    const consumed = await consumeAuthorizationCode(grant.jti, grant.exp);
    if (!consumed) return jsonWithCors({ error: "invalid_grant" }, 400);

    const live = await liveSession(grant);
    if (!live) return jsonWithCors({ error: "invalid_grant" }, 400);

    const tokens = issueTokenPair({
      userId: grant.sub,
      sessionToken: live.sessionToken,
      refreshToken: live.refreshToken,
      clientId: grant.cid,
      scopes: grant.scp.length ? grant.scp : defaultScopes(body.scope),
      resource: grant.res ?? body.resource ?? mcpResourceUrl(origin),
    });

    return jsonWithCors(tokens);
  } catch {
    return jsonWithCors({ error: "invalid_request" }, 400);
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
