import { NextResponse } from "next/server";
import { safeInternalPath } from "@/utils/safe-path";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const next = safeInternalPath(url.searchParams.get("next")) ?? "/dashboard";
  const signIn = new URL("/auth/signin", url.origin);
  signIn.searchParams.set("next", next);

  const response = NextResponse.redirect(signIn, 303);
  response.cookies.set("token", "", { path: "/", maxAge: 0 });
  response.cookies.set("refresh", "", { path: "/", maxAge: 0 });
  return response;
}
