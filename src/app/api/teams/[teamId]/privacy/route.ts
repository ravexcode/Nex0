import { NextRequest, NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { requireTeamMember } from "@/lib/server/team-access";
import { isUserAdmin } from "@/utils/team-admin";
import type Team from "@/types/team.types";
import { hasProPlan } from "@/lib/server/plan";
import {
  badRequestErrorHandler,
  notFoundErrorHandler,
  serverErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler,
} from "@/app/api/handlers";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ teamId: string }> }) {
  try {
    const { teamId } = await params;
    const access = await requireTeamMember(teamId);
    if ("error" in access) {
      if (access.error === "missing-token" || access.error === "unauthorized") return unauthorizedErrorHandler("Authorization token not inserted");
      if (access.error === "not-member") return unauthorizedErrorHandler("You're not in the team");
      if (access.error === "team-read") return serverErrorHandler(new Error(access.message ?? "Team read failed"));
      return notFoundErrorHandler("Team not found");
    }

    if (!isUserAdmin(access.team as Team, access.user.id)) {
      return unauthorizedErrorHandler("Only project admins can change this setting");
    }

    if (!hasProPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("Private projects need a Pro or Enterprise plan");
    }

    const { is_private } = await req.json();
    if (typeof is_private !== "boolean") return badRequestErrorHandler();

    const { error } = await supabase
      .from("teams")
      .update({ is_private })
      .eq("team_id", teamId);

    if (error) return supabaseErrorHandler(error);
    return NextResponse.json({ message: is_private ? "Project is private" : "Project is visible", is_private });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
