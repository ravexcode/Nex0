import { NextRequest, NextResponse } from "next/server";

import supabase from "@/lib/server/db";
import { findUserTeam, getAuthUser, teamStateFor } from "@/lib/server/billing-team";
import { isPaidPlan } from "@/utils/plans";
import * as Handler from "@/app/api/handlers";

/** Invites a user by email, with the plan the lead will pay for them. Lead only. */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to invite members");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") return Handler.unauthorizedErrorHandler("Only the team lead can invite members");

    const { email, plan } = await req.json();
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!cleanEmail) return Handler.errorTemplate("Enter the member's email", "Bad request", 400);
    if (!isPaidPlan(plan)) return Handler.errorTemplate("Pick Plus, Pro or Ultra", "Bad request", 400);

    const { data: invited } = await supabase
      .from("profiles")
      .select("id")
      .ilike("email", cleanEmail)
      .maybeSingle();
    if (!invited) return Handler.notFoundErrorHandler("No Ravexzero account uses that email");

    const { data: existing } = await supabase
      .from("team_members")
      .select("status")
      .eq("team_id", found.team.id)
      .eq("user_id", invited.id)
      .maybeSingle();
    if (existing) {
      return Handler.errorTemplate(
        existing.status === "active" ? "That user is already in the team" : "That user is already invited",
        "Conflict",
        409,
      );
    }

    const { error } = await supabase
      .from("team_members")
      .insert({ team_id: found.team.id, user_id: invited.id, plan, status: "invited" });
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({ message: "Invite sent", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}

/** Changes the plan the lead pays for a member. Lead only. */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to edit members");

    const found = await findUserTeam(user.id);
    if (found?.role !== "lead") return Handler.unauthorizedErrorHandler("Only the team lead can change plans");

    const { user_id, plan } = await req.json();
    if (typeof user_id !== "string" || !user_id) return Handler.badRequestErrorHandler();
    if (!isPaidPlan(plan)) return Handler.errorTemplate("Pick Plus, Pro or Ultra", "Bad request", 400);

    const { data: member } = await supabase
      .from("team_members")
      .select("user_id")
      .eq("team_id", found.team.id)
      .eq("user_id", user_id)
      .maybeSingle();
    if (!member) return Handler.notFoundErrorHandler("That user is not in the team");

    const { error } = await supabase
      .from("team_members")
      .update({ plan })
      .eq("team_id", found.team.id)
      .eq("user_id", user_id);
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({ message: "Plan changed", ...(await teamStateFor(user.id)) });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}

/**
 * Removes a member or cancels an invite (lead), or leaves the team (member,
 * with their own user_id). The lead cannot leave: they delete the team.
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return Handler.unauthorizedErrorHandler("Sign in to edit members");

    const found = await findUserTeam(user.id);
    if (!found) return Handler.notFoundErrorHandler("You are not in a team");

    const { user_id } = await req.json();
    if (typeof user_id !== "string" || !user_id) return Handler.badRequestErrorHandler();

    if (found.role === "member" && user_id !== user.id) {
      return Handler.unauthorizedErrorHandler("Only the team lead can remove members");
    }
    if (user_id === found.team.lead_id) {
      return Handler.errorTemplate("The lead cannot leave. Delete the team instead.", "Bad request", 400);
    }

    const { error } = await supabase
      .from("team_members")
      .delete()
      .eq("team_id", found.team.id)
      .eq("user_id", user_id);
    if (error) return Handler.supabaseErrorHandler(error);

    return NextResponse.json({
      message: user_id === user.id ? "You left the team" : "Member removed",
      ...(await teamStateFor(user.id)),
    });
  } catch (e: unknown) {
    return Handler.serverErrorHandler(e);
  }
}
