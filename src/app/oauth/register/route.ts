import { corsHeaders, jsonWithCors, registerDynamicClient } from "@/lib/server/mcp/oauth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const result = registerDynamicClient(body);
    if ("error" in result) return jsonWithCors(result, 400);
    return jsonWithCors(result, 201);
  } catch {
    return jsonWithCors({ error: "invalid_client_metadata" }, 400);
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
