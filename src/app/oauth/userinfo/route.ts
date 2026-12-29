import supabase from "@/lib/server/db";
import { corsHeaders, jsonWithCors } from "@/lib/server/mcp/oauth";
import { verifyMcpBearer } from "@/lib/server/mcp/verify";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const header = req.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7) : header;
  const auth = await verifyMcpBearer(req, bearer);
  if (!auth) {
    return jsonWithCors({ error: "invalid_token" }, 401);
  }

  const extra = auth.extra as { sessionToken?: string; userId?: string; email?: string };
  const { data: { user } } = await supabase.auth.getUser(extra.sessionToken ?? "");
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, email")
    .eq("id", extra.userId ?? user?.id ?? "")
    .maybeSingle();

  return jsonWithCors({
    sub: extra.userId ?? user?.id,
    email: profile?.email ?? extra.email ?? user?.email,
    email_verified: true,
    name: profile?.display_name ?? user?.user_metadata?.display_name ?? "User",
    picture: profile?.avatar_url ?? "",
  });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}
