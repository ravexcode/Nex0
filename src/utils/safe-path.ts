export function safeInternalPath(value: string | null | undefined) {
  if (!value) return null;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("://")) return null;

  try {
    const resolved = new URL(value, "https://nexzero.local");
    if (resolved.origin !== "https://nexzero.local") return null;
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return null;
  }
}

const LOGIN_NEXT_KEY = "nexzero_login_next";

export function rememberLoginNext(next?: string | null) {
  if (typeof window === "undefined") return;
  const safe = safeInternalPath(next ?? new URLSearchParams(window.location.search).get("next"));
  if (safe) sessionStorage.setItem(LOGIN_NEXT_KEY, safe);
  else sessionStorage.removeItem(LOGIN_NEXT_KEY);
}

export function postLoginPath(explicit?: string | null) {
  if (typeof window === "undefined") return "/dashboard";
  const next =
    explicit ??
    new URLSearchParams(window.location.search).get("next") ??
    sessionStorage.getItem(LOGIN_NEXT_KEY);
  const safe = safeInternalPath(next);
  sessionStorage.removeItem(LOGIN_NEXT_KEY);
  return safe ?? "/dashboard";
}
