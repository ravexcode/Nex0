import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import {
  errorTemplate,
  notFoundErrorHandler,
  serverErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler
} from "@api/handlers";
import supabase from "@/lib/server/db";
import { isDashboardLayout } from "@/utils/dashboard-layout";

//Saves the user's dashboard widgets. null goes back to the default layout
export async function PUT(req: NextRequest) {
  try {
    const token = (await headers()).get("Authorization");
    if(!token) return unauthorizedErrorHandler("Authorization key not inserted");

    const body = await req.json().catch(() => null);
    const dashboard: unknown = body?.dashboard;

    if(dashboard !== null && !isDashboardLayout(dashboard)) {
      return errorTemplate("Invalid dashboard layout", "Bad Request", 400);
    }

    const { data: auth, error: getUserError } = await supabase.auth.getUser(token);

    if(getUserError || !auth.user) return unauthorizedErrorHandler(getUserError?.message ?? "User not found");

    const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({ dashboard })
    .eq("id", auth.user.id)
    .select("id")
    .maybeSingle();

    if(updateError) return supabaseErrorHandler(updateError);
    if(!updated) return notFoundErrorHandler("Profile not found");

    return NextResponse.json({
      message: "Dashboard saved"
    });
  } catch(e) {
    return serverErrorHandler(e);
  }
}
