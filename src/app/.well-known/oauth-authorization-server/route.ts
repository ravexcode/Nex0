import { authorizationServerMetadata, corsHeaders, jsonWithCors, originFromRequest } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return jsonWithCors(authorizationServerMetadata(originFromRequest(req)));
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
