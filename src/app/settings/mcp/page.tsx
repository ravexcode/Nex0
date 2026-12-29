"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import SideBar from "@/components/dashboard/sidebar";
import LoadingDashboard from "@/components/screens/loading-screen";
import SnackBar from "@/components/ui/snackbar";
import { getUser } from "@/modules/user.module";
import { getSessionStr } from "@/services/session.service";
import { apiFetch } from "@/utils/http";
import type { UserData } from "@/types/user.types";

export default function McpSettingsPage() {
  const router = useRouter();
  const snackbar = useRef(null);
  const [user, setUser] = useState<UserData>();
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

  if (!user) return <LoadingDashboard />;

  const claude = `claude mcp add --transport http nexzero ${mcpUrl} --header "Authorization: Bearer ${token || "YOUR_NEXZERO_MCP_TOKEN"}"`;
  const muse = `{
  "mcp_servers": {
    "nexzero": {
      "transport": "streamable_http",
      "url": "${mcpUrl}",
      "headers": { "Authorization": "Bearer ${token || "YOUR_NEXZERO_MCP_TOKEN"}" },
      "enabled": true,
      "mode": "optional"
    }
  }
}`;

  return (
    <div className="grid grid-cols-[auto_1fr] bg-background relative animate-fade-in h-screen text-text overflow-hidden">
      <SnackBar ref={snackbar} />
      <SideBar user={user} />
      <main className="w-full flex flex-col justify-start items-center px-4 pt-16 pb-10 gap-4 z-3 relative min-h-screen overflow-auto">
        <section className="w-full max-w-4xl flex flex-col gap-4">
          <h1 className="text-2xl font-medium">MCP connections</h1>
          <p className="opacity-70">
            Connect ChatGPT, Muse, Claude Code or Grok Bot to the same NexZero projects, tickets, kanban, calendar, ERD, to-dos and AI tools you already use here.
          </p>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-3">
            <p className="font-medium">Server URL</p>
            <code className="break-all text-sm">{mcpUrl}</code>
            <button className="w-max rounded-lg border border-neutral-700 px-3 py-2" onClick={() => copy("url", mcpUrl)}>
              {copied === "url" ? "Copied" : "Copy URL"}
            </button>
          </article>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-3">
            <p className="font-medium">Access token</p>
            <p className="text-sm opacity-70">
              ChatGPT, Muse and Grok Bot can sign in with OAuth. Claude Code and Muse Code can also use a personal token in an Authorization header.
            </p>
            <button className="w-max rounded-lg bg-main px-3 py-2 text-white" onClick={createToken}>
              Create MCP token
            </button>
            {token ? (
              <>
                <code className="break-all text-sm">{token}</code>
                <button className="w-max rounded-lg border border-neutral-700 px-3 py-2" onClick={() => copy("token", token)}>
                  {copied === "token" ? "Copied" : "Copy token"}
                </button>
              </>
            ) : null}
          </article>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-2">
            <p className="font-medium">ChatGPT</p>
            <p className="text-sm opacity-70">Add a custom connector with the server URL. ChatGPT will open NexZero OAuth and ask you to allow access.</p>
          </article>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-2">
            <p className="font-medium">Muse</p>
            <p className="text-sm opacity-70">Ask Muse to add a custom connector with the server URL, or paste this Muse Code config:</p>
            <pre className="overflow-auto text-xs bg-background p-3 rounded-lg">{muse}</pre>
            <button className="w-max rounded-lg border border-neutral-700 px-3 py-2" onClick={() => copy("muse", muse)}>
              {copied === "muse" ? "Copied" : "Copy Muse config"}
            </button>
          </article>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-2">
            <p className="font-medium">Claude Code</p>
            <pre className="overflow-auto text-xs bg-background p-3 rounded-lg">{claude}</pre>
            <button className="w-max rounded-lg border border-neutral-700 px-3 py-2" onClick={() => copy("claude", claude)}>
              {copied === "claude" ? "Copied" : "Copy Claude Code command"}
            </button>
          </article>

          <article className="rounded-xl border border-neutral-800 bg-[#101010] p-5 flex flex-col gap-2">
            <p className="font-medium">Grok Bot</p>
            <p className="text-sm opacity-70">
              In Grok Bot choose Connect apps, add a custom remote HTTPS connector, paste the server URL, then complete OAuth or add the token as an Authorization header.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
