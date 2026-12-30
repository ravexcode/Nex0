import type { Metadata } from "next";
import Link from "next/link";

import DocsShell from "@/components/docs/shell";
import CodeBlock from "@/components/docs/code-block";
import Spec from "@/components/docs/spec";
import { H2, H3 } from "@/components/docs/heading";

import { MCP_URL, TOKEN, TOOL_GROUPS } from "../_data";

export const metadata: Metadata = {
  title: "MCP server",
  description: "Connect Claude, Claude Code, ChatGPT, Grok, Cursor, VS Code, Muse Code and other AI clients to Ravexzero with the remote MCP server.",
  alternates: { canonical: "/insiders/mcp" },
};

const toolCount = TOOL_GROUPS.reduce((total, group) => total + group.tools.length, 0);

export default function McpPage() {
  return (
    <DocsShell
    current="/insiders/mcp"
    title="MCP server"
    lead="Use Ravexzero from Claude, ChatGPT, Grok, Cursor, VS Code, Muse Code and any other client that speaks the Model Context Protocol."
    source="src/lib/server/mcp/tools.ts"
    toc={[
      { id: "endpoint", title: "Endpoint" },
      { id: "auth", title: "Authentication" },
      { id: "clients", title: "Connect a client" },
      { id: "claude-code", title: "Claude Code", depth: 3 },
      { id: "claude", title: "Claude", depth: 3 },
      { id: "chatgpt", title: "ChatGPT", depth: 3 },
      { id: "grok", title: "Grok", depth: 3 },
      { id: "cursor", title: "Cursor", depth: 3 },
      { id: "vscode", title: "VS Code", depth: 3 },
      { id: "muse-code", title: "Muse Code", depth: 3 },
      { id: "other", title: "Other clients", depth: 3 },
      { id: "tools", title: "Tools" },
    ]}>
      <p>The server exposes the same features as the app. An AI client connected to it acts with your permissions: it sees the projects you see and can change what you can change.</p>
      <p>The MCP server is included from the <Link href="/pricing">Plus plan</Link> up. On Free, sign-in works but the server answers with a 403 until you upgrade.</p>

      <H2 id="endpoint">Endpoint</H2>
      <CodeBlock code={MCP_URL} />
      <Spec
      rows={[
        ["Transport", "Streamable HTTP"],
        ["Scopes", <code key="s">ravexzero.read ravexzero.write offline_access</code>],
        ["Client registration", "Dynamic client registration (DCR) and Client ID Metadata Documents (CIMD)"],
        ["Metadata", <><code>/.well-known/oauth-protected-resource</code> and <code>/.well-known/oauth-authorization-server</code></>],
      ]} />

      <H2 id="auth">Authentication</H2>
      <p>There are two ways to sign in:</p>
      <ul>
        <li><strong>OAuth 2.1</strong> with PKCE and dynamic client registration. The client opens Ravexzero, you approve access, and it receives a token. Use this when the client supports it.</li>
        <li><strong>Personal token</strong> sent as <code>Authorization: Bearer &lt;token&gt;</code>. Create one in <Link href="/settings/mcp">Settings → MCP</Link>. Treat it like a password.</li>
      </ul>

      <H2 id="clients">Connect a client</H2>
      <p>Steps follow each client&apos;s own documentation, linked under every section. Prefer OAuth where the client offers it, so no token has to be copied by hand.</p>

      <H3 id="claude-code">Claude Code</H3>
      <p>Add the server, then sign in. Add <code>--scope user</code> to make it available in every project.</p>
      <CodeBlock code={`claude mcp add --transport http ravexzero ${MCP_URL}\nclaude mcp login ravexzero`} />
      <p>You can also run <code>/mcp</code> inside a session and choose <strong>Authenticate</strong>. To use a personal token instead, pass it as a header; Claude Code then skips OAuth for this server:</p>
      <CodeBlock code={`claude mcp add --transport http ravexzero ${MCP_URL} \\\n  --header "Authorization: Bearer ${TOKEN}"`} />
      <p className="text-sm"><a href="https://code.claude.com/docs/en/mcp" target="_blank" rel="noopener noreferrer">Claude Code MCP docs</a></p>

      <H3 id="claude">Claude (web, desktop and mobile)</H3>
      <ol>
        <li>Open <a href="https://claude.ai/customize/connectors" target="_blank" rel="noopener noreferrer">claude.ai/customize/connectors</a>, select <strong>+ Add</strong>, then <strong>Add custom connector</strong>.</li>
        <li>Paste the endpoint and select <strong>Continue</strong>.</li>
        <li>Under <strong>Sign-in method</strong>, keep <strong>OAuth</strong> with <strong>Claude&apos;s OAuth client (CIMD)</strong> or <strong>Automatic registration (DCR)</strong>. Both work with Ravexzero.</li>
        <li>Select <strong>Add</strong>, then <strong>Connect</strong>, and approve access on the Ravexzero consent page.</li>
        <li>In a chat, turn the connector on from <strong>+ → Connectors</strong>.</li>
      </ol>
      <p>On Team and Enterprise plans an Owner adds the connector first in <strong>Organization settings → Connectors</strong>; each member then connects their own account. Claude reaches the server from Anthropic&apos;s cloud, so a self-hosted install must be public on port 443.</p>
      <p className="text-sm"><a href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp" target="_blank" rel="noopener noreferrer">Claude custom connector docs</a></p>

      <H3 id="chatgpt">ChatGPT</H3>
      <ol>
        <li>Open <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer">chatgpt.com/plugins</a>, select <strong>+</strong>, then <strong>Add custom MCP server</strong>.</li>
        <li>Enter the name Ravexzero and paste the endpoint under <strong>Connection</strong>.</li>
        <li>Choose OAuth for authentication, accept the risk warning and select <strong>Create as a plugin</strong>.</li>
        <li>Approve access on the Ravexzero consent page. In a chat, type <code>@</code> and pick Ravexzero.</li>
      </ol>
      <p>Custom MCP servers are available on ChatGPT Business, Enterprise and Edu on the web. On Business only admins and owners can create them; on Enterprise and Edu admins can grant the permission to members.</p>
      <p className="text-sm"><a href="https://help.openai.com/en/articles/12584461-developer-mode-apps-and-full-mcp-connectors-in-chatgpt-beta" target="_blank" rel="noopener noreferrer">ChatGPT MCP docs</a></p>

      <H3 id="grok">Grok</H3>
      <p><strong>grok.com:</strong> open <a href="https://grok.com/connectors" target="_blank" rel="noopener noreferrer">grok.com/connectors</a>, select <strong>New Connector</strong> then <strong>Custom</strong>, paste the endpoint and finish the OAuth sign-in. On Business and Enterprise an admin provisions it first.</p>
      <p><strong>Grok Bot:</strong> in the desktop app open <strong>Connect apps</strong> and choose <strong>Add a custom connector</strong>. Enter the name, pick <strong>Remote HTTPS</strong>, paste the endpoint and select <strong>Add plugin</strong>. Grok Bot signs in with OAuth; to use a token, add an <code>Authorization</code> HTTP header instead.</p>
      <p><strong>Grok Build terminal:</strong></p>
      <CodeBlock code={`grok mcp add --transport http ravexzero ${MCP_URL}`} />
      <p>OAuth opens in the browser on first use. Add <code>--scope project</code> to save it in the repository.</p>
      <p className="text-sm"><a href="https://docs.grok.com/grok/connectors" target="_blank" rel="noopener noreferrer">Grok connectors</a> · <a href="https://docs.grok.com/grok-bot/computer-and-apps" target="_blank" rel="noopener noreferrer">Grok Bot apps</a> · <a href="https://docs.grok.com/build/features/mcp-servers" target="_blank" rel="noopener noreferrer">Grok Build MCP</a></p>

      <H3 id="cursor">Cursor and the Grok Build editor</H3>
      <p>Add this to <code>~/.cursor/mcp.json</code> for every project, or to <code>.cursor/mcp.json</code> in one project. Without a header the editor signs in with OAuth.</p>
      <CodeBlock label="mcp.json" code={JSON.stringify({ mcpServers: { ravexzero: { url: MCP_URL } } }, null, 2)} />
      <p>To use a personal token, add <code>{`"headers": { "Authorization": "Bearer ${TOKEN}" }`}</code> to the entry.</p>
      <p className="text-sm"><a href="https://cursor.com/docs/context/mcp" target="_blank" rel="noopener noreferrer">Cursor MCP docs</a></p>

      <H3 id="vscode">VS Code (GitHub Copilot)</H3>
      <ol>
        <li>Run <strong>MCP: Add Server</strong> from the Command Palette, choose HTTP and paste the endpoint.</li>
        <li>Pick <strong>Global → Copilot Global</strong> to use it everywhere.</li>
        <li>Complete the sign-in prompt, or use <strong>Authenticate</strong> in the server actions.</li>
      </ol>
      <p>Or edit the file yourself: <code>~/.copilot/mcp-config.json</code> for every workspace, or <code>.mcp.json</code> at the workspace root to share it with the team.</p>
      <CodeBlock label="mcp-config.json" code={JSON.stringify({ mcpServers: { ravexzero: { type: "http", url: MCP_URL, tools: ["*"] } } }, null, 2)} />
      <p>The older <code>.vscode/mcp.json</code> format is deprecated for new Copilot setups.</p>
      <p className="text-sm"><a href="https://code.visualstudio.com/docs/agents/reference/mcp-configuration" target="_blank" rel="noopener noreferrer">VS Code MCP docs</a></p>

      <H3 id="muse-code">Muse Code</H3>
      <p>Add the server to <code>~/.config/muse/settings.json</code>. The file must include <code>&quot;schema_version&quot;: 1</code> or Muse Code will not start.</p>
      <CodeBlock label="settings.json" code={JSON.stringify({ schema_version: 1, mcp_servers: { ravexzero: { transport: "streamable_http", url: MCP_URL, enabled: true, mode: "optional" } } }, null, 2)} />
      <CodeBlock code="muse mcp login ravexzero" />
      <p>For a personal token, add <code>{`"headers": { "Authorization": "Bearer ${TOKEN}" }`}</code> to the entry and skip the login.</p>
      <p className="text-sm"><a href="https://dev.meta.ai/docs/muse-code/extending" target="_blank" rel="noopener noreferrer">Muse Code MCP docs</a></p>

      <H3 id="other">Other clients</H3>
      <p>Any client with remote MCP support over Streamable HTTP works. Give it the endpoint; it discovers OAuth from the metadata URLs above. If it cannot do OAuth, send the personal token in the <code>Authorization</code> header.</p>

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
