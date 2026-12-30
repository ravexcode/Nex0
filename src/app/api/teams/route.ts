import { NextRequest, NextResponse } from "next/server";

import supabase from "@/lib/server/db";
import { findUserTeam, getAuthUser, teamStateFor } from "@/lib/server/billing-team";
import * as Handler from "@/app/api/handlers";

/** Billing team of the signed-in user, their pending invites and, for the lead, the invoice. */
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to see your team");

    return NextResponse.json({ message: "Team got", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}

function cleanName(value: unknown) {
  const name = typeof value === "string" ? value.trim() : "";
  return name.length >= 1 && name.length <= 80 ? name : null;
}

/** Creates a team led by the signed-in user. The lead is its first active member. */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to create a team");

    const { name: rawName } = await req.json();
    const name = cleanName(rawName);
    if (!name) return Handler.errorTemplate("Enter a team name of up to 80 characters", "Bad request", 400);

    if (await findUserTeam(user.id)) {
      return Handler.errorTemplate("You are already in a team. Leave it before creating one.", "Conflict", 409);
    }

    const { data: team, error: createError } = await supabase
      .from("teams")
      .insert({ name, lead_id: user.id })
      .select("*")
      .single();
    if (createError) return Handler.supabaseErrorHandler(createError);

    const { error: memberError } = await supabase
      .from("team_members")
      .insert({ team_id: team.id, user_id: user.id, plan: "pro", status: "active" });
    if (memberError) {
      await supabase.from("teams").delete().eq("id", team.id);
      return Handler.supabaseErrorHandler(memberError);
    }

    return NextResponse.json({ message: "Team created", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}

/** Renames the team. Lead only. */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to edit your team");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") return Handler.unauthorizedErrorHandler("Only the team lead can rename the team");

    const { name: rawName } = await req.json();
    const name = cleanName(rawName);
    if (!name) return Handler.errorTemplate("Enter a team name of up to 80 characters", "Bad request", 400);

    const { error } = await supabase.from("teams").update({ name }).eq("id", found.team.id);
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({ message: "Team renamed", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}

/** Deletes the team. Lead only. Plans already paid keep running until they expire. */
export async function DELETE() {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to delete your team");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") return Handler.unauthorizedErrorHandler("Only the team lead can delete the team");

    // team_members rows go with the team (on delete cascade); the local store needs it spelled out.
    await supabase.from("team_members").delete().eq("team_id", found.team.id);
    const { error } = await supabase.from("teams").delete().eq("id", found.team.id);
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({ message: "Team deleted", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
