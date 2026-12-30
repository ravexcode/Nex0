import { NextRequest, NextResponse } from "next/server";

import supabase from "@/lib/server/db";
import { findUserTeam, getAuthUser, teamStateFor } from "@/lib/server/billing-team";
import * as Handler from "@/app/api/handlers";

/** Accepts or declines an invite to a team: { team_id, accept }. */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to answer invites");

    const { team_id, accept } = await req.json();
    if (typeof team_id !== "string" || !team_id || typeof accept !== "boolean") {
      return Handler.badRequestErrorHandler();
    }

    const { data: invite } = await supabase
      .from("team_members")
      .select("status")
      .eq("team_id", team_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!invite || invite.status !== "invited") return Handler.notFoundErrorHandler("Invite not found");

    if (!accept) {
      const { error } = await supabase
        .from("team_members")
        .delete()
        .eq("team_id", team_id)
        .eq("user_id", user.id);
      if (error) return Handler.supabaseErrorHandler(error);
      return NextResponse.json({ message: "Invite declined", ...(await teamStateFor(user.id)) });
    }

    // One team per user, so nobody's plan is paid twice.
    if (await findUserTeam(user.id)) {
      return Handler.errorTemplate("Leave your current team before joining another", "Conflict", 409);
    }

    const { error } = await supabase
      .from("team_members")
      .update({ status: "active" })
      .eq("team_id", team_id)
      .eq("user_id", user.id);
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({ message: "You joined the team", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
