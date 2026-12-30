import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { registerRavexzeroTools } from "./tools";
import { verifyMcpBearer } from "./verify";
import { corsHeaders } from "./oauth";

const mcpHandler = createMcpHandler(
  (server) => {
    registerRavexzeroTools(server);
  },
  {
    serverInfo: {
      name: "ravexzero",
      version: "0.119.0",
    },
    instructions:
      "Ravexzero MCP server. Use these tools to manage the signed-in user's projects, tickets, kanban boards, calendars, ERDs, flowcharts, members, to-do lists, AI sessions, GitHub, Slack and account settings. Always call get_profile first when you need the current user or project ids.",
  }
);

const authedHandler = withMcpAuth(mcpHandler, verifyMcpBearer, {
  required: true,
  requiredScopes: ["ravexzero.read"],
  resourceMetadataPath: "/.well-known/oauth-protected-resource",
});

export async function handleMcpRequest(req: Request) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  const response = await authedHandler(req);
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders())) {
    headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
