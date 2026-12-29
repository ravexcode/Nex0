import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nex0.ravexcode.com";

export default function McpDocsPage() {
  const mcpUrl = `${siteUrl.replace(/\/$/, "")}/mcp`;

  return (
    <div className="min-h-screen bg-background text-text grid grid-rows-[auto_1fr_auto]">
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-16">
        <h1 className="text-3xl font-medium">NexZero MCP</h1>
        <p className="text-text-secondary">
          NexZero exposes a remote Model Context Protocol server so ChatGPT, Muse, Claude Code and Grok Bot can use the same workspace features available in the app.
        </p>
        <section className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
          <h2 className="text-xl">Endpoint</h2>
          <code>{mcpUrl}</code>
          <p className="text-sm text-text-secondary">Transport: Streamable HTTP. Authentication: OAuth 2.1 with PKCE, or a personal MCP token.</p>
        </section>
        <section className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-2">
          <h2 className="text-xl">Connect</h2>
          <ul className="list-disc pl-5 text-text-secondary flex flex-col gap-1">
            <li>ChatGPT: add a custom MCP connector with the endpoint URL and complete OAuth.</li>
            <li>Muse: add a custom connector or a Muse Code streamable_http server.</li>
            <li>Claude Code: claude mcp add --transport http nexzero {mcpUrl}</li>
            <li>Grok Bot: add a custom remote HTTPS connector and complete OAuth or a bearer token.</li>
          </ul>
        </section>
        <p>
          Signed-in users can create a token in <a className="text-main" href="/settings/mcp">Settings → MCP</a>.
        </p>
      </main>
      <Footer />
    </div>
  );
}
