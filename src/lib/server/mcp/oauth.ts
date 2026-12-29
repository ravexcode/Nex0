import { issuerUrl, MCP_SCOPES, mcpResourceUrl, resolveOrigin } from "./origin";
import { issueClientId, readClientId } from "./tokens";

type CimdDocument = {
  client_id?: string;
  client_name?: string;
  redirect_uris?: string[];
  token_endpoint_auth_method?: string;
};

export function authorizationServerMetadata(origin: string) {
  const issuer = issuerUrl(origin);
  return {
    issuer,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/oauth/token`,
    registration_endpoint: `${origin}/oauth/register`,
    userinfo_endpoint: `${origin}/oauth/userinfo`,
    jwks_uri: `${origin}/oauth/jwks`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
    client_id_metadata_document_supported: true,
    authorization_response_iss_parameter_supported: true,
    scopes_supported: [...MCP_SCOPES],
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["HS256"],
  };
}

export function protectedResourceMetadata(origin: string, resourcePath: "/mcp" | "/api/mcp" = "/mcp") {
  return {
    resource: mcpResourceUrl(origin, resourcePath),
    authorization_servers: [issuerUrl(origin)],
    scopes_supported: [...MCP_SCOPES],
    bearer_methods_supported: ["header"],
    resource_documentation: `${origin}/mcp-docs`,
    resource_policy_uri: `${origin}/legal/privacy-policy`,
    resource_tos_uri: `${origin}/legal/tos`,
  };
}

export function isAllowedRedirectUri(uri: string) {
  try {
    const parsed = new URL(uri);
    if (parsed.protocol === "https:") return true;
    if (parsed.protocol === "http:" && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function resolveOAuthClient(clientId: string) {
  const registered = readClientId(clientId);
  if (registered) {
    return {
      clientId,
      redirectUris: registered.redirect_uris,
      clientName: registered.client_name ?? "MCP client",
      tokenEndpointAuthMethod: registered.token_endpoint_auth_method ?? "none",
    };
  }

  if (!clientId.startsWith("https://") && !clientId.startsWith("http://localhost") && !clientId.startsWith("http://127.0.0.1")) {
    return null;
  }

  try {
    const response = await fetch(clientId, {
      headers: { Accept: "application/json" },
      redirect: "error",
    });
    if (!response.ok) return null;
    const doc = (await response.json()) as CimdDocument;
    const redirectUris = Array.isArray(doc.redirect_uris) ? doc.redirect_uris.filter(isAllowedRedirectUri) : [];
    if (redirectUris.length === 0) return null;
    if (doc.client_id && doc.client_id !== clientId) return null;

    return {
      clientId,
      redirectUris,
      clientName: doc.client_name ?? "MCP client",
      tokenEndpointAuthMethod: doc.token_endpoint_auth_method ?? "none",
    };
  } catch {
    return null;
  }
}

export function registerDynamicClient(body: Record<string, unknown>) {
  const redirectUris = Array.isArray(body.redirect_uris)
    ? body.redirect_uris.map(String).filter(isAllowedRedirectUri)
    : [];

  if (redirectUris.length === 0) {
    return { error: "invalid_redirect_uri", error_description: "At least one valid redirect URI is required" };
  }

  const clientId = issueClientId({
    redirectUris,
    tokenEndpointAuthMethod: typeof body.token_endpoint_auth_method === "string" ? body.token_endpoint_auth_method : "none",
    clientName: typeof body.client_name === "string" ? body.client_name : "MCP client",
  });

  return {
    client_id: clientId,
    client_id_issued_at: Math.floor(Date.now() / 1000),
    redirect_uris: redirectUris,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
    client_name: typeof body.client_name === "string" ? body.client_name : "MCP client",
  };
}

export function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, MCP-Protocol-Version, Last-Event-ID",
    "Access-Control-Expose-Headers": "WWW-Authenticate, MCP-Session-Id",
  };
}

export function jsonWithCors(data: unknown, status = 200) {
  return Response.json(data, { status, headers: corsHeaders() });
}

export function originFromRequest(req: Request) {
  return resolveOrigin(req);
}
