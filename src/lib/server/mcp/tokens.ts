import { createHash, randomUUID } from "node:crypto";
import { decryptSecret, encryptSecret, readSignedPayload, signPayload } from "./secrets";
import { MCP_SCOPES } from "./origin";

export type McpGrant = {
  typ: "access" | "refresh" | "code" | "pat" | "client";
  jti: string;
  sub: string;
  tok: string;
  rtok?: string;
  cid: string;
  scp: string[];
  res?: string;
  redir?: string;
  chal?: string;
  exp: number;
  iat: number;
};

const ACCESS_TTL_SEC = 60 * 60;
const REFRESH_TTL_SEC = 60 * 60 * 24 * 30;
const CODE_TTL_SEC = 60 * 10;
const PAT_TTL_SEC = 60 * 60 * 24 * 90;

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

export function hashValue(value: string) {
  return createHash("sha256").update(value).digest("base64url");
}

export function pkceS256(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}

function wrapSession(sessionToken: string) {
  return encryptSecret(sessionToken);
}

function unwrapSession(wrapped: string) {
  return decryptSecret(wrapped);
}

export function issueClientId(input: {
  redirectUris: string[];
  tokenEndpointAuthMethod?: string;
  clientName?: string;
}) {
  return signPayload({
    typ: "client",
    jti: randomUUID(),
    redirect_uris: input.redirectUris,
    token_endpoint_auth_method: input.tokenEndpointAuthMethod ?? "none",
    client_name: input.clientName ?? "MCP client",
    iat: nowSec(),
  });
}

export function readClientId(clientId: string) {
  const payload = readSignedPayload<{
    typ: string;
    redirect_uris: string[];
    token_endpoint_auth_method?: string;
    client_name?: string;
  }>(clientId);

  if (!payload || payload.typ !== "client" || !Array.isArray(payload.redirect_uris)) return null;
  return payload;
}

export function issueAuthorizationCode(input: {
  userId: string;
  sessionToken: string;
  refreshToken?: string | null;
  clientId: string;
  redirectUri: string;
  scopes: string[];
  resource?: string;
  codeChallenge: string;
}) {
  const issued = nowSec();
  return signPayload({
    typ: "code",
    jti: randomUUID(),
    sub: input.userId,
    tok: wrapSession(input.sessionToken),
    rtok: input.refreshToken ? wrapSession(input.refreshToken) : undefined,
    cid: input.clientId,
    scp: input.scopes,
    res: input.resource,
    redir: input.redirectUri,
    chal: input.codeChallenge,
    iat: issued,
    exp: issued + CODE_TTL_SEC,
  } satisfies McpGrant);
}

export function issueTokenPair(input: {
  userId: string;
  sessionToken: string;
  refreshToken?: string | null;
  clientId: string;
  scopes: string[];
  resource?: string;
}) {
  const issued = nowSec();
  const access: McpGrant = {
    typ: "access",
    jti: randomUUID(),
    sub: input.userId,
    tok: wrapSession(input.sessionToken),
    rtok: input.refreshToken ? wrapSession(input.refreshToken) : undefined,
    cid: input.clientId,
    scp: input.scopes,
    res: input.resource,
    iat: issued,
    exp: issued + ACCESS_TTL_SEC,
  };
  const refresh: McpGrant = {
    ...access,
    typ: "refresh",
    jti: randomUUID(),
    exp: issued + REFRESH_TTL_SEC,
  };

  return {
    access_token: signPayload(access),
    refresh_token: signPayload(refresh),
    token_type: "Bearer",
    expires_in: ACCESS_TTL_SEC,
    scope: input.scopes.join(" "),
  };
}

export function issuePersonalAccessToken(input: {
  userId: string;
  sessionToken: string;
  refreshToken?: string | null;
}) {
  const issued = nowSec();
  const grant: McpGrant = {
    typ: "pat",
    jti: randomUUID(),
    sub: input.userId,
    tok: wrapSession(input.sessionToken),
    rtok: input.refreshToken ? wrapSession(input.refreshToken) : undefined,
    cid: "nexzero-pat",
    scp: [...MCP_SCOPES],
    iat: issued,
    exp: issued + PAT_TTL_SEC,
  };

  return {
    token: `nxz_${signPayload(grant)}`,
    expires_at: new Date(grant.exp * 1000).toISOString(),
    expires_in: PAT_TTL_SEC,
  };
}

export function readGrant(token: string, expected: McpGrant["typ"] | McpGrant["typ"][]) {
  const raw = token.startsWith("nxz_") ? token.slice(4) : token;
  const payload = readSignedPayload<McpGrant>(raw);
  if (!payload) return null;

  const allowed = Array.isArray(expected) ? expected : [expected];
  if (!allowed.includes(payload.typ)) return null;
  if (!payload.exp || payload.exp < nowSec()) return null;

  const sessionToken = unwrapSession(payload.tok);
  if (!sessionToken) return null;

  const refreshToken = payload.rtok ? unwrapSession(payload.rtok) : null;

  return { ...payload, sessionToken, refreshToken };
}

export function defaultScopes(scope?: string | null) {
  const requested = (scope ?? "")
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const allowed = requested.filter((item) => (MCP_SCOPES as readonly string[]).includes(item));
  const scopes = new Set(allowed.length ? allowed : [...MCP_SCOPES]);
  scopes.add("ravexzero.read");
  scopes.add("ravexzero.write");
  return [...scopes];
}
