//Lib imports
import supabase from "@/lib/server/db";
import { projectLimitError, resolveUserPlan } from "@/lib/server/plan";
import { IMAGE_URL_ERROR, isImageUrl } from "@/utils/image-url";

//Next imports
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

//Handlers imports
import {
  errorTemplate,
  serverErrorHandler,
  notFoundErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler,
  badRequestErrorHandler
} from "@/app/api/handlers";

export async function POST(req: NextRequest) {
  try {
    //User data for log in
    const token = (await headers()).get("Authorization");
    const { name, description, tags, status, image_url } = await req.json();

    //Verifies if the data is OK. The description and the image are optional.
    if(!name || !tags || !status) return badRequestErrorHandler();
    if(image_url && !isImageUrl(image_url)) return errorTemplate(IMAGE_URL_ERROR, "Bad Request", 400);

    if(!token) return unauthorizedErrorHandler("Authorization token not inserted");

    //Gets the user from Supabase Auth
    const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);

    //Verifies if the user has been returned
    if(!user) return notFoundErrorHandler("User not found");

    //Verifies if there's an error
    if(getUserError) return unauthorizedErrorHandler(getUserError.message);

    //Gets the data
    const { data: profile } = await supabase
    .from("profiles")
    .select("id, plan, email, display_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

    //Verifies the plan's project limit
    const { plan } = await resolveUserPlan(user.id);
    const limitError = await projectLimitError(user.id, plan);
    if(limitError) return unauthorizedErrorHandler(limitError);
    
    //The creator is the only initial member. Other people join through
    //the invite flow, never from the request body.
    const integrants = [
      {
        id: user.id,
        email: profile?.email || user.email,
        username: profile?.display_name || user.user_metadata?.display_name || user.email || "User",
        type: "admin",
        avatar_url: profile?.avatar_url ?? null,
      },
    ];

    //Creates the team
    const team = {
      name,
      description: typeof description === "string" ? description.trim() : "",
      integrants,
      integrants_id: [user.id],
      owner_id: user.id,
      created_at: new Date(),
      tags,
      kanban_board: {
        "todo": [],
        "inprogress": [],
        "done": [],
        "verified": []
      },
      status,
      //Only sent when set, so projects without one never need the column
      ...(image_url ? { image_url } : {})
    };

    //Saves the team to user data
    const { data: newTeam, error: saveTeamError } = await supabase
    .from("projects")
    .insert([team])
    .select()
    .single();

    //Looks if there's an error
    if(saveTeamError) return supabaseErrorHandler(saveTeamError);

    //If all is OK returns success
    return NextResponse.json({
      message: "Team created successfully",
      team: newTeam
    })
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}


//Updates the team
export async function PUT(req: NextRequest){
  try {
    //Gets the data
    const { id, name, description, status, tags, image_url } = await req.json();

    const token = (await headers()).get("Authorization");

    //Verifies if the data is OK
    if(!id || (!name && !description && !status && !tags && image_url === undefined)) return badRequestErrorHandler();

    //undefined keeps the image, "" or null clears it
    const clearsImage = image_url === "" || image_url === null;
    if(image_url !== undefined && !clearsImage && !isImageUrl(image_url)) {
      return errorTemplate(IMAGE_URL_ERROR, "Bad Request", 400);
    }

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
    .eq("project_id", id)
    .maybeSingle();

    //Verifies if the team data has been gotten
    if(!team) return notFoundErrorHandler("Team not found");

    //Verifies if there's no error
    if(getTeamError) return supabaseErrorHandler(getTeamError);

    //Verifies if the user is in the team
    if(!team?.integrants_id.includes(user.id)) return unauthorizedErrorHandler("You're not in the team");

    //Builds a partial update with only the provided fields
    const updates: Record<string, unknown> = {};
    if (name) updates.name = name;
    if (description) updates.description = description;
    if (status) updates.status = status;
    if (tags) updates.tags = tags;
    if (image_url !== undefined) updates.image_url = clearsImage ? null : image_url;

    //Saves the value in the DB
    const { error: updateTeamError } = await supabase
    .from("projects")
    .update(updates)
    .eq("project_id", id);

    //Verifies if there's no error
    if(updateTeamError) return supabaseErrorHandler(updateTeamError);

    //if all is ok returns success msg
    return NextResponse.json({
      message: "Team updated"
    });
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}