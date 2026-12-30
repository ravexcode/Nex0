import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import supabase from "@/lib/server/db";
import { resolveOAuthClient } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

type Search = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value ?? "";
}

export default async function AuthorizePage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const clientId = first(params.client_id);
  const redirectUri = first(params.redirect_uri);
  const state = first(params.state);
  const codeChallenge = first(params.code_challenge);
  const method = first(params.code_challenge_method) || "S256";
  const resource = first(params.resource);
  const scope = first(params.scope);
  const responseType = first(params.response_type) || "code";

  const next = `/oauth/authorize?${new URLSearchParams({
    response_type: responseType,
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: method,
    resource,
    scope,
  }).toString()}`;

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("token")?.value;
  const sessionToken = sessionCookie ? decodeURIComponent(sessionCookie) : undefined;
  if (!sessionToken) {
    redirect(`/auth/signin?next=${encodeURIComponent(next)}`);
  }

  const { data: { user } } = await supabase.auth.getUser(sessionToken);
  if (!user) {
    redirect(`/auth/clear-session?next=${encodeURIComponent(next)}`);
  }

  const client = await resolveOAuthClient(clientId);
  const invalid =
    responseType !== "code" ||
    method !== "S256" ||
    !codeChallenge ||
    !client ||
    !client.redirectUris.includes(redirectUri);

  return (
    <main className="min-h-screen bg-background text-text flex items-center justify-center px-4">
      <section className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 flex flex-col gap-4">
        <p className="text-sm uppercase tracking-wide text-text-secondary">Ravexzero MCP</p>
        <h1 className="text-2xl font-medium">Connect {client?.clientName ?? "an app"}</h1>
        {invalid ? (
          <p className="text-danger">This authorization request is invalid or the redirect URI is not allowed.</p>
        ) : (
          <>
            <p className="text-text-secondary">
              {client?.clientName} wants to use your Ravexzero account as {user.email}. It will be able to read and update the same projects, tickets, to-dos and AI sessions you can use in the app.
            </p>
            <form action="/oauth/authorize/consent" method="post" className="flex flex-col gap-3">
              <input type="hidden" name="client_id" value={clientId} />
              <input type="hidden" name="redirect_uri" value={redirectUri} />
              <input type="hidden" name="state" value={state} />
              <input type="hidden" name="code_challenge" value={codeChallenge} />
              <input type="hidden" name="resource" value={resource} />
              <input type="hidden" name="scope" value={scope} />
              <button
                type="submit"
                name="decision"
                value="allow"
                className="min-h-11 rounded-lg bg-main px-4 py-2 text-on-main"
              >
                Allow access
              </button>
              <button
                type="submit"
                name="decision"
                value="deny"
                className="min-h-11 rounded-lg border border-border px-4 py-2"
              >
                Deny
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
