import { NextRequest, NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { requireTeamMember } from "@/lib/server/team-access";
import { isUserAdmin } from "@/utils/team-admin";
import type Team from "@/types/team.types";
import { hasPlusPlan } from "@/lib/server/plan";
import { githubMode, listGithubIssues } from "@/lib/server/github";
import {
  badRequestErrorHandler,
  notFoundErrorHandler,
  serverErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler,
} from "@/app/api/handlers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await params;
    const access = await requireTeamMember(projectId);
    if ("error" in access) {
      if (access.error === "missing-token" || access.error === "unauthorized") return unauthorizedErrorHandler("Authorization token not inserted");
      if (access.error === "not-member") return unauthorizedErrorHandler("You're not in the team");
      return notFoundErrorHandler("Team not found");
    }

    if (!hasPlusPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("GitHub integration needs a Plus plan or higher");
    }

    const connection = access.team.github as { owner: string; repo: string } | null;
    if (!connection) {
      return NextResponse.json({ message: "GitHub is not connected", mode: githubMode(), connection: null, issues: [] });
    }

    const result = await listGithubIssues(connection.owner, connection.repo);
    return NextResponse.json({
      message: "GitHub issues loaded",
      mode: result.mode,
      connection,
      issues: result.issues,
    });
  } catch (error) {
    return serverErrorHandler(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await params;
    const access = await requireTeamMember(projectId);
    if ("error" in access) {
      if (access.error === "missing-token" || access.error === "unauthorized") return unauthorizedErrorHandler("Authorization token not inserted");
      if (access.error === "not-member") return unauthorizedErrorHandler("You're not in the team");
      return notFoundErrorHandler("Team not found");
    }

    if (!isUserAdmin(access.team as Team, access.user.id)) {
      return unauthorizedErrorHandler("Only project admins can change this setting");
    }

    if (!hasPlusPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("GitHub integration needs a Plus plan or higher");
    }

    const { owner, repo } = await req.json();
    if (!owner || !repo) return badRequestErrorHandler();

    const connection = { owner: String(owner).trim(), repo: String(repo).trim(), mode: githubMode() };
    const { error } = await supabase.from("projects").update({ github: connection }).eq("project_id", projectId);
    if (error) return supabaseErrorHandler(error);

    const result = await listGithubIssues(connection.owner, connection.repo);
    return NextResponse.json({ message: "Repository connected", connection, mode: result.mode, issues: result.issues });
  } catch (error) {
    return serverErrorHandler(error);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await params;
    const access = await requireTeamMember(projectId);
    if ("error" in access) {
      if (access.error === "missing-token" || access.error === "unauthorized") return unauthorizedErrorHandler("Authorization token not inserted");
      if (access.error === "not-member") return unauthorizedErrorHandler("You're not in the team");
      return notFoundErrorHandler("Team not found");
    }

    if (!isUserAdmin(access.team as Team, access.user.id)) {
      return unauthorizedErrorHandler("Only project admins can change this setting");
    }

    const { error } = await supabase.from("projects").update({ github: null }).eq("project_id", projectId);
    if (error) return supabaseErrorHandler(error);
    return NextResponse.json({ message: "Repository disconnected" });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
