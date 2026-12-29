import type { AuthInfo } from "@modelcontextprotocol/server";
import supabase from "@/lib/server/db";
import { MCP_SCOPES } from "./origin";
import { resolveLiveSession } from "./sessions";
import { readGrant } from "./tokens";

export async function verifyMcpBearer(_req: Request, bearerToken?: string): Promise<AuthInfo | undefined> {
  if (!bearerToken) return undefined;

  const grant = readGrant(bearerToken, ["access", "pat"]);
  if (grant) {
    const live = await resolveLiveSession({
      id: grant.sub,
      accessToken: grant.sessionToken,
      refreshToken: grant.refreshToken,
    });
    if (!live) return undefined;

    return {
      token: bearerToken,
      clientId: grant.cid,
      scopes: grant.scp,
      expiresAt: grant.exp,
      extra: {
        userId: live.user.id,
        sessionToken: live.sessionToken,
        email: live.user.email,
      },
    };
  }

  const sessionToken = bearerToken.replace(/^Bearer\s+/i, "");
  const { data: { user }, error } = await supabase.auth.getUser(sessionToken);
  if (error || !user) return undefined;

  return {
    token: sessionToken,
    clientId: "nexzero-session",
    scopes: [...MCP_SCOPES],
    extra: {
      userId: user.id,
      sessionToken,
      email: user.email,
    },
  };
}

export function sessionTokenFromAuth(auth?: AuthInfo) {
  const extra = auth?.extra as { sessionToken?: string } | undefined;
  return extra?.sessionToken ?? null;
}
