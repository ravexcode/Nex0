import { NextResponse } from "next/server";
import { headers } from "next/headers";
import supabase from "@/lib/server/db";
import { unauthorizedErrorHandler, serverErrorHandler } from "@/app/api/handlers";
import { issuePersonalAccessToken } from "@/lib/server/mcp/tokens";

export async function POST() {
  try {
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return unauthorizedErrorHandler("User not found");

    const issued = issuePersonalAccessToken({
      userId: user.id,
      sessionToken: token,
    });

    return NextResponse.json({
      message: "MCP token created",
      token: issued.token,
      expires_at: issued.expires_at,
    });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
