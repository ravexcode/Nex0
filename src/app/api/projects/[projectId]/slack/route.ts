import { NextRequest, NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { requireTeamMember } from "@/lib/server/team-access";
import { isUserAdmin } from "@/utils/team-admin";
import type Team from "@/types/team.types";
import { hasProPlan } from "@/lib/server/plan";
import { listSlackChannels, readSlackMessages, sendSlackMessage, slackMode } from "@/lib/server/slack";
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

    if (!hasProPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("Slack integration needs a Pro plan or higher");
    }

    const connection = access.team.slack as { channel: string } | null;
    return NextResponse.json({
      message: "Slack status loaded",
      mode: slackMode(),
      channels: listSlackChannels(),
      connection,
      messages: connection ? readSlackMessages(connection.channel) : [],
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

    if (!hasProPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("Slack integration needs a Pro plan or higher");
    }

    const { channel } = await req.json();
    if (!channel) return badRequestErrorHandler();

    const connection = { channel: String(channel), mode: slackMode() };
    const { error } = await supabase.from("projects").update({ slack: connection }).eq("project_id", projectId);
    if (error) return supabaseErrorHandler(error);
    return NextResponse.json({ message: "Slack channel connected", connection, mode: connection.mode });
  } catch (error) {
    return serverErrorHandler(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await params;
    const access = await requireTeamMember(projectId);
    if ("error" in access) {
      if (access.error === "missing-token" || access.error === "unauthorized") return unauthorizedErrorHandler("Authorization token not inserted");
      if (access.error === "not-member") return unauthorizedErrorHandler("You're not in the team");
      return notFoundErrorHandler("Team not found");
    }

    if (!hasProPlan(access.profile?.plan)) {
      return unauthorizedErrorHandler("Slack integration needs a Pro plan or higher");
    }

    const connection = access.team.slack as { channel: string } | null;
    if (!connection) return badRequestErrorHandler();

    const { text } = await req.json();
    if (!text || !String(text).trim()) return badRequestErrorHandler();

    const message = await sendSlackMessage(connection.channel, String(text).trim());
    return NextResponse.json({ message: "Slack message sent", delivery: message });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
