import { getPublicOrigin } from "mcp-handler";

// offline_access is advertised so clients such as ChatGPT know refresh tokens are issued.
export const MCP_SCOPES = ["ravexzero.read", "ravexzero.write", "openid", "email", "profile", "offline_access"] as const;

export function configuredOrigin() {
  const value = process.env.NEXT_PUBLIC_SITE_URL || process.env.API_URL || "";
  return value.replace(/\/$/, "");
}

export function resolveOrigin(req?: Request) {
  if (req) {
    try {
      return getPublicOrigin(req).replace(/\/$/, "");
    } catch {
      // Fall through to configured or local origin.
    }
  }

  return configuredOrigin() || "http://localhost:7000";
}

export function mcpResourceUrl(origin: string, path: "/mcp" | "/api/mcp" = "/mcp") {
  return `${origin}${path}`;
}

export function issuerUrl(origin: string) {
  return origin;
}

