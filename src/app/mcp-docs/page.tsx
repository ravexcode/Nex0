import { permanentRedirect } from "next/navigation";

// MCP docs moved to the Insiders page. OAuth metadata (resource_documentation)
// and older links still point here.
export default function McpDocsPage() {
  permanentRedirect("/insiders/mcp");
}
