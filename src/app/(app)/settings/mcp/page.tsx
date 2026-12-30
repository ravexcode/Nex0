"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePublishSidebar } from "@/components/layouts/app-frame";
import { FormSkeleton } from "@/components/screens/skeletons";
import SnackBar from "@/components/ui/snackbar";
import { getUser } from "@/modules/user.module";
import { getSessionStr } from "@/services/session.service";
import { apiFetch } from "@/utils/http";
import type { UserData } from "@/types/user.types";

export default function McpSettingsPage() {
  const router = useRouter();
  const snackbar = useRef(null);
  const [user, setUser] = useState<UserData>();
  usePublishSidebar(user);
  const [token, setToken] = useState<string>("");
  const [copied, setCopied] = useState("");
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const mcpUrl = `${origin}/mcp`;

  useEffect(() => {
    async function load() {
      const data = await getUser(router);
      setUser(data!);
    }
    load();
  }, [router]);

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
  }

  async function createToken() {
    const session = getSessionStr();
    if (!session) return router.push("/auth/signin");
    const response = await apiFetch("/api/mcp/token", { method: "POST", token: session });
    if (response.status >= 400 || !response.data.token) return;
    setToken(response.data.token);
  }

  if (!user) return <FormSkeleton label="Loading MCP settings" />;

  const claude = `claude mcp add --transport http ravexzero ${mcpUrl} --header "Authorization: Bearer ${token || "YOUR_RAVEXZERO_MCP_TOKEN"}"`;
  const muse = `{
  "schema_version": 1,
  "mcp_servers": {
    "ravexzero": {
      "transport": "streamable_http",
      "url": "${mcpUrl}",
      "headers": { "Authorization": "Bearer ${token || "YOUR_RAVEXZERO_MCP_TOKEN"}" },
      "enabled": true,
      "mode": "optional"
    }
  }
}`;

  return (
    <>
      <SnackBar ref={snackbar} />
      <main id="content" className="relative z-3 flex h-[calc(100dvh-3.5rem)] w-full flex-col items-center overflow-auto px-4 pb-10 pt-16 md:h-dvh">
        <section className="w-full max-w-4xl flex flex-col gap-4">
          <h1 className="text-2xl font-medium">MCP connections</h1>
          <p className="text-text-secondary">
            Connect ChatGPT, Muse, Claude Code or Grok Bot to the same Ravexzero projects, tickets, kanban, calendar, ERD, flowcharts, to-dos and AI tools you already use here.
          </p>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-3">
            <p className="font-medium">Server URL</p>
            <code className="break-all text-sm">{mcpUrl}</code>
            <button className="w-max rounded-lg border border-border px-3 py-2" onClick={() => copy("url", mcpUrl)}>
              {copied === "url" ? "Copied" : "Copy URL"}
            </button>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-3">
            <p className="font-medium">Access token</p>
            <p className="text-sm text-text-secondary">
              Claude, ChatGPT, Grok and most editors sign in with OAuth. Use a personal token only for clients that need an Authorization header. Step-by-step setup for each client is in the <a className="underline underline-offset-2" href="/insiders/mcp">MCP docs</a>.
            </p>
            <button className="w-max rounded-lg bg-main px-3 py-2 text-on-main" onClick={createToken}>
              Create MCP token
            </button>
            {token ? (
              <>
                <code className="break-all text-sm">{token}</code>
                <button className="w-max rounded-lg border border-border px-3 py-2" onClick={() => copy("token", token)}>
                  {copied === "token" ? "Copied" : "Copy token"}
                </button>
              </>
            ) : null}
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
            <p className="font-medium">ChatGPT</p>
            <p className="text-sm text-text-secondary">In chatgpt.com/plugins, select + then Add custom MCP server, paste the server URL and choose OAuth. Available on Business, Enterprise and Edu.</p>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
            <p className="font-medium">Muse</p>
            <p className="text-sm text-text-secondary">Paste this into ~/.config/muse/settings.json for Muse Code:</p>
            <pre className="overflow-auto text-xs bg-background p-3 rounded-lg">{muse}</pre>
            <button className="w-max rounded-lg border border-border px-3 py-2" onClick={() => copy("muse", muse)}>
              {copied === "muse" ? "Copied" : "Copy Muse config"}
            </button>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
            <p className="font-medium">Claude Code</p>
            <pre className="overflow-auto text-xs bg-background p-3 rounded-lg">{claude}</pre>
            <button className="w-max rounded-lg border border-border px-3 py-2" onClick={() => copy("claude", claude)}>
              {copied === "claude" ? "Copied" : "Copy Claude Code command"}
            </button>
          </article>

          <article className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
            <p className="font-medium">Grok Bot</p>
            <p className="text-sm text-text-secondary">
              In Grok Bot open Connect apps, choose Add a custom connector, pick Remote HTTPS and paste the server URL. On grok.com use Connectors, New Connector, Custom.
            </p>
          </article>
        </section>
      </main>
    </>
  );
}
