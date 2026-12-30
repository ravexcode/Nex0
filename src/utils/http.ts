export function buildHeaders(
  token?: string,
  extra?: Record<string, string>
) {
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: token } : {}),
    ...extra,
  };
}

export async function parseResponse(req: Response) {
  try {
    return await req.json();
  } catch (e: unknown) {
    if (e instanceof Error) {
      return { message: e.message, status: req.status };
    }
    return { message: "Server error", status: 500 };
  }
}

type ApiFetchOptions = {
  method?: string;
  token?: string;
  body?: unknown;
  headers?: Record<string, string>;
};

// Access tokens expire after about an hour. On a 401 the browser trades the
// refresh token for a new pair once, saves it and retries the request.
let refreshing: Promise<string | null> | null = null;

function readCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const refreshToken = readCookie("refresh");
  if (!refreshToken) return null;

  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: buildHeaders(),
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data?.token) return null;
        const { saveSession } = await import("@/services/session.service");
        saveSession(data.token, data.refresh_token);
        return data.token as string;
      } catch {
        return null;
      } finally {
        setTimeout(() => { refreshing = null; }, 0);
      }
    })();
  }

  return refreshing;
}

export async function apiFetch(
  url: string,
  options: ApiFetchOptions = {}
) {
  const send = (token?: string) => fetch(url, {
    method: options.method || "GET",
    headers: buildHeaders(token, options.headers),
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let req = await send(options.token);

  if (req.status === 401 && options.token) {
    const fresh = await refreshAccessToken();
    if (fresh) req = await send(fresh);
  }

  const data = await parseResponse(req);

  return {
    status: req.status,
    data,
  };
}
