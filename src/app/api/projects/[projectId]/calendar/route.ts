//Next imports
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

//Handlers imports
import {
  serverErrorHandler,
  badRequestErrorHandler,
  notFoundErrorHandler,
  supabaseErrorHandler,
} from "@api/handlers";

//Lib imports
import supabase from "@/lib/server/db";

//Types imports
import { CalendarDate } from "@/types/team.types";

async function authenticateUser(token: string | null) {
  if (!token) return { user: null, error: "Authorization token not inserted" };

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error) return { user: null, error: error.message };
  if (!user) return { user: null, error: "User not found" };

  return { user, error: null };
}

async function getTeamAndVerifyUser(projectId: string, token: string | null) {
  const auth = await authenticateUser(token);

  if (auth.error) {
    return { team: null, user: null, error: auth.error };
  }

  const { data: team, error: getTeamError } = await supabase
    .from("projects")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

  if (getTeamError) return { team: null, user: auth.user, error: getTeamError.message };
  if (!team) return { team: null, user: auth.user, error: "Team not found" };
  if (!team.integrants_id.includes(auth.user!.id)) {
    return { team: null, user: auth.user, error: "You're not in the team" };
  }

  return { team, user: auth.user, error: null };
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    const { event } = await req.json();
    const token = (await headers()).get("Authorization");

    if (!projectId || !event) return badRequestErrorHandler();

    const { team, error } = await getTeamAndVerifyUser(projectId, token);

    if (error) return notFoundErrorHandler(error);
    if (!team) return notFoundErrorHandler("Team not found");

    const { error: saveEventError } = await supabase
      .from("projects")
      .update({
        calendar: [...team.calendar || [], event]
      })
      .eq("project_id", projectId);

    if (saveEventError) return supabaseErrorHandler(saveEventError);

    return NextResponse.json({ message: "Event saved successfully" });
  } catch (error) {
    return serverErrorHandler(error);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    const { event, eventIndex } = await req.json();
    const token = (await headers()).get("Authorization");

    if (!projectId || !event || eventIndex === undefined) return badRequestErrorHandler();

    const { team, error } = await getTeamAndVerifyUser(projectId, token);

    if (error) return notFoundErrorHandler(error);
    if (!team) return notFoundErrorHandler("Team not found");
    if (team.calendar.length < 1) {
      return NextResponse.json(
        { message: "The calendar has no events", error: "Confusion" },
        { status: 409 }
      );
    }

    const updated = team.calendar.map((prev: CalendarDate, index: number) =>
      index === eventIndex ? event : prev
    );

    const { error: updateCalendarError } = await supabase
      .from("projects")
      .update({ calendar: updated })
      .eq("project_id", projectId);

    if (updateCalendarError) return supabaseErrorHandler(updateCalendarError);

    return NextResponse.json({ message: "Event updated successfully" });
  } catch (error) {
    return serverErrorHandler(error);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    const { projectId } = await params;
    const { eventIndex } = await req.json();
    const token = (await headers()).get("Authorization");

    if (!projectId || eventIndex === undefined) return badRequestErrorHandler();

    const { team, error } = await getTeamAndVerifyUser(projectId, token);

    if (error) return notFoundErrorHandler(error);
    if (!team) return notFoundErrorHandler("Team not found");
    if (team.calendar.length < 1) {
      return NextResponse.json(
        { message: "The calendar has no events", error: "Confusion" },
        { status: 409 }
      );
    }

    const updated = team.calendar.filter((_: CalendarDate, i: number) => i !== eventIndex);

    const { error: updateCalendarError } = await supabase
      .from("projects")
      .update({ calendar: updated })
      .eq("project_id", projectId);

    if (updateCalendarError) return supabaseErrorHandler(updateCalendarError);

    return NextResponse.json({ message: "Event removed successfully" });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
