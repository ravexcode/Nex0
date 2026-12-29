import { apiFetch } from "@/utils/http";

export async function signInRequest(credentials: {
  email: string;
  password: string;
}) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: credentials,
  });
}

export async function signUpRequest(credentials: {
  email: string;
  name: string;
  password: string;
}) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: credentials,
  });
}

const ENABLED_OAUTH_PROVIDERS = new Set(["github"]);

export async function oauthRedirectRequest(provider: string) {
  const name = provider.toLowerCase();
  if(!ENABLED_OAUTH_PROVIDERS.has(name)) {
    return {
      status: 403,
      data: {
        message: "OAuth provider is disabled",
        url: null,
      },
    };
  }

  return apiFetch(`/api/auth/${name}`, {
    method: "GET",
  });
}
