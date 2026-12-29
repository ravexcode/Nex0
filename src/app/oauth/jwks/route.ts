import { corsHeaders, jsonWithCors } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

export async function GET() {
  return jsonWithCors({ keys: [] });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
