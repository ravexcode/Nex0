//Next imports
import { type NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

//Lib imports
import supabase from "@/lib/server/db";
import { memberLimitError } from "@/lib/server/plan";

//Handlers imports
import {
  serverErrorHandler,
  notFoundErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler,
  badRequestErrorHandler,
  errorTemplate
} from "@/app/api/handlers";

//Add the integrant
export async function POST(
  _req: NextRequest,
  { params } : {
    params: Promise<{ projectId: string | number }>
  }
){
  try {
    // Accepts a pending invite: the signed-in user joins the team as a member.
    // Member data comes from the server, never from the request body, and the
    // user must hold a pending request for this team (sent by a team member).
    const { projectId } = await params;
    const token = (await headers()).get("Authorization");

    if(!projectId) return badRequestErrorHandler();
    if(!token) return unauthorizedErrorHandler("Authorization token not inserted");

    //Gets the user from Supabase Auth
    const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);

    //Verifies if there's an error
    if(getUserError) return unauthorizedErrorHandler(getUserError.message);

    //Verifies if the user has been returned
    if(!user) return notFoundErrorHandler("User not found");

    //Gets the team data
    const { data: team, error: getTeamError } = await supabase
    .from("projects")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

    //Verifies if there's no error
    if(getTeamError) return supabaseErrorHandler(getTeamError);

    //Verifies if the team data has been gotten
    if(!team) return notFoundErrorHandler("Team not found");

    const integrantsId: string[] = Array.isArray(team.integrants_id) ? team.integrants_id.map(String) : [];
    if(integrantsId.includes(String(user.id))) {
      return errorTemplate("You're already in the team", "Conflict", 409);
    }

    const { data: profile, error: getProfileError } = await supabase
    .from("profiles")
    .select("id, email, display_name, avatar_url, request")
    .eq("id", user.id)
    .maybeSingle();

    if(getProfileError) return supabaseErrorHandler(getProfileError);
    if(!profile) return notFoundErrorHandler("Profile not found");

    const pending: Array<{ id?: string | number }> = Array.isArray(profile.request) ? profile.request : [];
    const hasInvite = pending.some((item) => String(item.id) === String(projectId));
    if(!hasInvite) return unauthorizedErrorHandler("You don't have an invite to this team");

    //Verifies the owner's plan has room for one more member
    const memberError = await memberLimitError(team);
    if(memberError) return unauthorizedErrorHandler(memberError);

    //Integrant
    const new_integrant = {
      id: user.id,
      email: profile.email || user.email,
      username: profile.display_name || user.user_metadata?.display_name || user.email || "User",
      type: "member",
      avatar_url: profile.avatar_url ?? ""
    }

    //Save in the team
    const { error: saveIntegrantError } = await supabase
    .from("projects")
    .update({
      integrants: [
        ...(team.integrants ?? []),
        new_integrant
      ],
      integrants_id: [
        ...(team.integrants_id ?? []),
        new_integrant.id
      ],
    })
    .eq("project_id", projectId);

    //Supabase error handler
    if(saveIntegrantError) return supabaseErrorHandler(saveIntegrantError);

    //The invite has been used
    const { error: clearRequestError } = await supabase
    .from("profiles")
    .update({ request: pending.filter((item) => String(item.id) !== String(projectId)) })
    .eq("id", user.id);

    if(clearRequestError) return supabaseErrorHandler(clearRequestError);

    //Success
    return NextResponse.json({
      message: "Integrant saved"
    });
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}


//Delete function
export async function DELETE(
  req: NextRequest,
  { params } : {
    params: Promise<{ projectId: string | number }>
  }
){
  try {
    //Gets the data
    const { id } = await req.json();
    const { projectId } = await params;
    const token = (await headers()).get("Authorization");

    //Verifies if the data is OK
    if(!projectId || !id) return badRequestErrorHandler();

    if(!token) return unauthorizedErrorHandler("Authorization token not inserted");

    //Gets the user from Supabase Auth
    const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);

    //Verifies if the user has been returned
    if(!user) return notFoundErrorHandler("User not found");

    //Verifies if there's an error
    if(getUserError) return unauthorizedErrorHandler(getUserError.message);

    //Gets the team data
    const { data: team, error: getTeamError } = await supabase
    .from("projects")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

    //Verifies if the team data has been gotten
    if(!team) return notFoundErrorHandler("Team not found");

    //Verifies if there's no error
    if(getTeamError) return supabaseErrorHandler(getTeamError);

    //Verifies if the user is in the team
    if(!team?.integrants_id.includes(user.id)) return unauthorizedErrorHandler("You're not in the team");

    //Check if user is admin
    const currentUserIntegrant = team.integrants.find((integrant: {id: string; type: string}) => integrant.id === user.id);
    
    if(!currentUserIntegrant || (currentUserIntegrant.type !== "admin" && currentUserIntegrant.type !== "owner")) return NextResponse.json({
      message: "You don't have permission to delete integrants",
      error: "Forbidden"
    }, {
      status: 403
    });

    //Filter out the integrant to delete
    const updatedIntegrants = team.integrants.filter((integrant: {id: string}) => integrant.id !== id);

    //Save in the team
    const { error: saveIntegrantError } = await supabase
    .from("projects")
    .update({
      integrants: updatedIntegrants
    })
    .eq("project_id", projectId);

    //Supabase error handler
    if(saveIntegrantError) return supabaseErrorHandler(saveIntegrantError);

    //Success
    return NextResponse.json({
      message: "Integrant deleted"
    })
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}