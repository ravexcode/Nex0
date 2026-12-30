//Next imports
import { NextRequest, NextResponse } from "next/server";

//Lib imports
import supabase from "@/lib/server/db";

//Handlers imports
import {
  notFoundErrorHandler,
  supabaseErrorHandler,
  serverErrorHandler,
  badRequestErrorHandler
} from "@api/handlers";

//Function for getting the user data
export async function GET(
  req: NextRequest,
  { params }: {
      params: Promise<{
      id: string
    }>
  }
){
  try {
    const { id } = await params;

    if(!id) return badRequestErrorHandler();

    // Public profile: only expose non-sensitive fields. Never return AI keys,
    // sessions, to-do lists or payment records here.
    const { data: user, error: getProfileError } = await supabase
    .from("profiles")
    .select("id, email, display_name, avatar_url, created_at, plan")
    .eq("id", id)
    .maybeSingle();

    if(getProfileError) return supabaseErrorHandler(getProfileError);
    if(!user) return notFoundErrorHandler("User not found");

    const { data: teams, error: getTeamsError } = await supabase
    .from("teams")
    .select("team_id, name, status, description, tags, is_private, integrants_id")
    .contains( "integrants_id", [ id ] );

    if(getTeamsError) return supabaseErrorHandler(getTeamsError);

    const { data: payments, error: getPaymentsError } = await supabase
    .from("payments")
    .select("plan, paid_at")
    .eq("user_id", id);

    if(getPaymentsError) return supabaseErrorHandler(getPaymentsError);

    // Plan shown on the profile: the last payment counts for 30 days.
    let plan = String(user.plan || "free");
    const lastPayment = Array.isArray(payments) ? payments[payments.length - 1] : null;
    if(lastPayment?.paid_at && lastPayment?.plan) {
      const expires = new Date(lastPayment.paid_at);
      expires.setDate(expires.getDate() + 30);
      if(new Date() <= expires) plan = String(lastPayment.plan).replaceAll('"', "");
    }

    const visibleTeams = (teams || [])
    .filter((team: { is_private?: boolean }) => !team.is_private)
    .map(({ team_id, name, status, description, tags }: { team_id: number, name: string, status: string, description: string, tags?: string[] }) => ({
      team_id, name, status, description, tags
    }));

    return NextResponse.json({
      message: "User data got",
      user: { ...user, plan },
      teams: visibleTeams
    })
  } catch(e) {
    return serverErrorHandler(e);
  }
}