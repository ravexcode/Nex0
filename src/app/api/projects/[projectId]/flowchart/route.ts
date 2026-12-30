import { NextRequest, NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { requireTeamMember } from "@/lib/server/team-access";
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
      if (access.error === "team-read") return serverErrorHandler(new Error(access.message ?? "Team read failed"));
      return notFoundErrorHandler("Team not found");
    }

    const flowchart = access.team.flowchart ?? { nodes: [], edges: [] };
    return NextResponse.json({ message: "Flowchart loaded", flowchart });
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
      if (access.error === "team-read") return serverErrorHandler(new Error(access.message ?? "Team read failed"));
      return notFoundErrorHandler("Team not found");
    }

    const { nodes, edges } = await req.json();
    if (!Array.isArray(nodes) || !Array.isArray(edges)) return badRequestErrorHandler();

    const { error } = await supabase
      .from("projects")
      .update({ flowchart: { nodes, edges } })
      .eq("project_id", projectId);

    if (error) return supabaseErrorHandler(error);
    return NextResponse.json({ message: "Flowchart saved" });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
