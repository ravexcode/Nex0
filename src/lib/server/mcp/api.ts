import { configuredOrigin } from "./origin";

type ApiCallOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
};

function internalBaseUrl() {
  if (process.env.MCP_INTERNAL_URL) return process.env.MCP_INTERNAL_URL.replace(/\/$/, "");

  // Vercel functions have no local server to call, so go through the public site.
  // The origin comes from the environment, never from the request: it receives the session token.
  if (process.env.VERCEL) {
    const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    const origin = configuredOrigin() || (productionHost ? `https://${productionHost}` : "");
    if (origin) return origin;
  }

  return `http://127.0.0.1:${process.env.PORT || "7000"}`;
}

export async function callAppApi(
  sessionToken: string,
  path: string,
  options: ApiCallOptions = {}
) {
  const headers: Record<string, string> = {
    Authorization: sessionToken,
    ...(options.headers ?? {}),
  };

  let payload: BodyInit | undefined;
  if (options.body !== undefined) {
    if (!headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    payload = JSON.stringify(options.body);
  }

  const response = await fetch(`${internalBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: payload,
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = { message: await response.text() };
  }

  return { status: response.status, data };
}

export function redactProfile(data: unknown) {
  if (!data || typeof data !== "object") return data;
  const clone = structuredClone(data) as {
    profile?: { ai?: Array<{ api_key?: string; name?: string; models?: string[]; url?: string }> };
  };

  if (clone.profile?.ai) {
    clone.profile.ai = clone.profile.ai.map((provider) => ({
      ...provider,
      api_key: provider.api_key ? "••••••••" : "",
    }));
  }

  return clone;
}
