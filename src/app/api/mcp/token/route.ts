import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import supabase from "@/lib/server/db";
import { unauthorizedErrorHandler, serverErrorHandler } from "@/app/api/handlers";
import { issuePersonalAccessToken } from "@/lib/server/mcp/tokens";

function readCookie(value?: string) {
  if (!value) return undefined;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function POST() {
  try {
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return unauthorizedErrorHandler("User not found");

    const cookieStore = await cookies();
    const refreshToken = readCookie(cookieStore.get("refresh")?.value);

    const issued = issuePersonalAccessToken({
      userId: user.id,
      sessionToken: token,
      refreshToken,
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
