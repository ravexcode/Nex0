//Next imports
import { NextRequest, NextResponse } from "next/server";

//Lib imports
import supabase from "@/lib/server/db";

//Handlers imports
import { currentPlan } from "@/utils/plans";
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
    .from("projects")
    .select("project_id, name, status, description, tags, is_private, integrants_id")
    .contains( "integrants_id", [ id ] );

    if(getTeamsError) return supabaseErrorHandler(getTeamsError);

    const { data: payments, error: getPaymentsError } = await supabase
    .from("payments")
    .select("plan, paid_at")
    .eq("user_id", id);

    if(getPaymentsError) return supabaseErrorHandler(getPaymentsError);

    // Plan shown on the profile: the last payment counts for 30 days.
    const plan = currentPlan(user.plan, payments);

    const visibleTeams = (teams || [])
    .filter((team: { is_private?: boolean }) => !team.is_private)
    .map(({ project_id, name, status, description, tags }: { project_id: number, name: string, status: string, description: string, tags?: string[] }) => ({
      project_id, name, status, description, tags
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