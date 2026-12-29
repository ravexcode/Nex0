type ApiCallOptions = {
  method?: string;
  body?: unknown;
  formData?: FormData;
  headers?: Record<string, string>;
};

function apiKey() {
  const key = process.env.API_KEY;
  if (!key) throw new Error("API_KEY is not configured");
  return key;
}

function internalBaseUrl() {
  const port = process.env.PORT || "7000";
  return process.env.MCP_INTERNAL_URL || `http://127.0.0.1:${port}`;
}

export async function callAppApi(
  sessionToken: string,
  path: string,
  options: ApiCallOptions = {}
) {
  const headers: Record<string, string> = {
    Authorization: sessionToken,
    "nexzero-api-key": apiKey(),
    ...(options.headers ?? {}),
  };

  let payload: BodyInit | undefined;
  if (options.formData) {
    payload = options.formData;
  } else if (options.body !== undefined) {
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
