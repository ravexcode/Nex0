import type { Metadata } from "next";
import Link from "next/link";

import DocsShell from "@/components/docs/shell";
import CodeBlock from "@/components/docs/code-block";
import Spec from "@/components/docs/spec";
import { H2, H3 } from "@/components/docs/heading";

import { MCP_URL, TOKEN, TOOL_GROUPS } from "../_data";

export const metadata: Metadata = {
  title: "MCP server",
  description: "Connect Claude, Claude Code, ChatGPT, Cursor, VS Code and other AI clients to NexZero with the remote MCP server.",
  alternates: { canonical: "/insiders/mcp" },
};

const toolCount = TOOL_GROUPS.reduce((total, group) => total + group.tools.length, 0);

export default function McpPage() {
  return (
    <DocsShell
    current="/insiders/mcp"
    title="MCP server"
    lead="Use NexZero from Claude, ChatGPT, Cursor and any other client that speaks the Model Context Protocol."
    source="src/lib/server/mcp/tools.ts"
    toc={[
      { id: "endpoint", title: "Endpoint" },
      { id: "auth", title: "Authentication" },
      { id: "clients", title: "Connect a client" },
      { id: "claude-code", title: "Claude Code", depth: 3 },
      { id: "claude", title: "Claude", depth: 3 },
      { id: "chatgpt", title: "ChatGPT", depth: 3 },
      { id: "cursor", title: "Cursor", depth: 3 },
      { id: "vscode", title: "VS Code", depth: 3 },
      { id: "muse-grok", title: "Muse and Grok", depth: 3 },
      { id: "other", title: "Other clients", depth: 3 },
      { id: "tools", title: "Tools" },
    ]}>
      <p>The server exposes the same features as the app. An AI client connected to it acts with your permissions: it sees the projects you see and can change what you can change.</p>

      <H2 id="endpoint">Endpoint</H2>
      <CodeBlock code={MCP_URL} />
      <Spec
      rows={[
        ["Transport", "Streamable HTTP"],
        ["Scopes", <code key="s">nexzero.read nexzero.write</code>],
        ["Metadata", <><code>/.well-known/oauth-protected-resource</code> and <code>/.well-known/oauth-authorization-server</code></>],
      ]} />

      <H2 id="auth">Authentication</H2>
      <p>There are two ways to sign in:</p>
      <ul>
        <li><strong>OAuth 2.1</strong> with PKCE and dynamic client registration. The client opens NexZero, you approve access, and it receives a token. Use this when the client supports it.</li>
        <li><strong>Personal token</strong> sent as <code>Authorization: Bearer &lt;token&gt;</code>. Create one in <Link href="/settings/mcp">Settings → MCP</Link>. Treat it like a password.</li>
      </ul>

      <H2 id="clients">Connect a client</H2>

      <H3 id="claude-code">Claude Code</H3>
      <p>Add the server, then run <code>/mcp</code> inside Claude Code to sign in with OAuth.</p>
      <CodeBlock code={`claude mcp add --transport http nexzero ${MCP_URL}`} />
      <p>Or use a personal token:</p>
      <CodeBlock code={`claude mcp add --transport http nexzero ${MCP_URL} \\\n  --header "Authorization: Bearer ${TOKEN}"`} />

      <H3 id="claude">Claude</H3>
      <p>In Claude on the web or desktop, open <strong>Settings → Connectors → Add custom connector</strong>, name it NexZero, paste the endpoint and choose <strong>Connect</strong>. Claude opens the NexZero consent page to finish OAuth.</p>

      <H3 id="chatgpt">ChatGPT</H3>
      <p>Turn on developer mode in <strong>Settings → Apps &amp; Connectors → Advanced</strong>, then create a connector with the endpoint and OAuth authentication. ChatGPT opens NexZero to approve access.</p>

      <H3 id="cursor">Cursor</H3>
      <p>Add this to <code>~/.cursor/mcp.json</code>, or to <code>.cursor/mcp.json</code> in a project:</p>
      <CodeBlock label="mcp.json" code={JSON.stringify({ mcpServers: { nexzero: { url: MCP_URL, headers: { Authorization: `Bearer ${TOKEN}` } } } }, null, 2)} />

      <H3 id="vscode">VS Code</H3>
      <p>Add this to <code>.vscode/mcp.json</code>. VS Code asks you to sign in on the first tool call.</p>
      <CodeBlock label=".vscode/mcp.json" code={JSON.stringify({ servers: { nexzero: { type: "http", url: MCP_URL } } }, null, 2)} />

      <H3 id="muse-grok">Muse and Grok</H3>
      <p><strong>Muse:</strong> add a custom connector with the endpoint, or paste this into the Muse Code config.</p>
      <CodeBlock label="Muse Code" code={JSON.stringify({ mcp_servers: { nexzero: { transport: "streamable_http", url: MCP_URL, headers: { Authorization: `Bearer ${TOKEN}` }, enabled: true, mode: "optional" } } }, null, 2)} />
      <p><strong>Grok:</strong> choose Connect apps, add a custom remote HTTPS connector with the endpoint, then complete OAuth or add the token as an Authorization header.</p>

      <H3 id="other">Other clients</H3>
      <p>Any client with remote MCP support works. Use the endpoint above; if the client cannot do OAuth, send the personal token in the <code>Authorization</code> header.</p>

      <H2 id="tools">Tools</H2>
      <p>{toolCount} tools, grouped by area. Each one calls the same API the app uses.</p>
      <table>
        <thead><tr><th scope="col">Area</th><th scope="col">Tools</th></tr></thead>
        <tbody>
          {TOOL_GROUPS.map((group) => (
            <tr key={group.label}>
              <td className="w-36 text-text">{group.label}</td>
              <td><span className="flex flex-wrap gap-1.5">{group.tools.map((tool) => <code key={tool}>{tool}</code>)}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </DocsShell>
  );
}
