import { corsHeaders, jsonWithCors, originFromRequest, protectedResourceMetadata } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const origin = originFromRequest(req);
  return jsonWithCors(protectedResourceMetadata(origin, "/api/mcp"));
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
