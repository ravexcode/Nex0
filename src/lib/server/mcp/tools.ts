import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import supabase from "@/lib/server/db";
import { runUserProviderChat } from "@/lib/server/user-ai";
import { callAppApi, redactProfile } from "./api";
import { sessionTokenFromAuth } from "./verify";

type ToolContext = {
  http?: {
    req?: Request & { auth?: { extra?: Record<string, unknown> } };
  };
};

const oauthMeta = {
  securitySchemes: [{ type: "oauth2", scopes: ["ravexzero.read", "ravexzero.write"] }],
};

function jsonResult(data: unknown, isError = false) {
  return {
    isError,
    structuredContent: data && typeof data === "object" ? (data as Record<string, unknown>) : { result: data },
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function sessionOf(ctx: ToolContext) {
  const token = sessionTokenFromAuth(ctx.http?.req?.auth as never);
  if (!token) {
    throw new Error("Authentication required");
  }
  return token;
}

async function run(
  ctx: ToolContext,
  path: string,
  options?: { method?: string; body?: unknown; headers?: Record<string, string> }
) {
  const result = await callAppApi(sessionOf(ctx), path, options);
  if (result.status >= 400) return jsonResult(result.data, true);
  return jsonResult(result.data);
}

const projectId = z.union([z.string(), z.number()]).describe("Project/team id");

export function registerRavexzeroTools(server: McpServer) {
  server.registerTool(
    "get_profile",
    {
      title: "Get profile",
      description: "Return the signed-in Ravexzero user, plan, projects, payments and to-do lists.",
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      inputSchema: z.object({}),
      _meta: { ...oauthMeta, "openai/profile": true },
    },
    async (_args, ctx) => {
      const result = await callAppApi(sessionOf(ctx as ToolContext), "/api/users/me");
      if (result.status >= 400) return jsonResult(result.data, true);
      return jsonResult(redactProfile(result.data));
    }
  );

  server.registerTool(
    "update_profile",
    {
      title: "Update profile",
      description: "Update the signed-in user's display name and avatar URL.",
      inputSchema: z.object({
        name: z.string().min(1),
        avatar_url: z.string(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ name, avatar_url }, ctx) => run(ctx as ToolContext, "/api/users/update", { method: "PUT", body: { name, avatar_url } })
  );

  server.registerTool(
    "upload_avatar",
    {
      title: "Upload avatar",
      description: "Upload a custom profile picture. Requires Plus or higher. Accepts PNG, JPEG or WebP up to 1 MB as base64.",
      inputSchema: z.object({
        content_base64: z.string().min(1),
        mime_type: z.enum(["image/png", "image/jpeg", "image/webp"]),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ content_base64, mime_type }, ctx) => {
      const bytes = Buffer.from(content_base64, "base64");
      if (!bytes.length || bytes.length > 1_000_000) {
        return jsonResult({ message: "Avatar must be a PNG, JPEG or WebP file up to 1 MB" }, true);
      }
      const extension = mime_type === "image/png" ? "png" : mime_type === "image/webp" ? "webp" : "jpg";
      const formData = new FormData();
      formData.append("file", new File([bytes], `avatar.${extension}`, { type: mime_type }));
      const result = await callAppApi(sessionOf(ctx as ToolContext), "/api/users/avatar", {
        method: "POST",
        formData,
      });
      if (result.status >= 400) return jsonResult(result.data, true);
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "delete_account",
    {
      title: "Delete account",
      description: "Permanently delete the signed-in Ravexzero account.",
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      inputSchema: z.object({}),
      _meta: oauthMeta,
    },
    async (_args, ctx) => run(ctx as ToolContext, "/api/users/delete", { method: "DELETE" })
  );

  server.registerTool(
    "search_users",
    {
      title: "Search users",
      description: "Search Ravexzero users by email so they can be invited to a project.",
      inputSchema: z.object({ email: z.string().min(1) }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ email }, ctx) => run(ctx as ToolContext, `/api/users/search/${encodeURIComponent(email)}`)
  );

  server.registerTool(
    "get_user",
    {
      title: "Get user",
      description: "Get a public Ravexzero user profile and their projects.",
      inputSchema: z.object({ id: z.string().min(1) }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ id }, ctx) => run(ctx as ToolContext, `/api/users/${encodeURIComponent(id)}`)
  );

  server.registerTool(
    "list_projects",
    {
      title: "List projects",
      description: "List the projects the signed-in user belongs to.",
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      inputSchema: z.object({}),
      _meta: oauthMeta,
    },
    async (_args, ctx) => {
      const result = await callAppApi(sessionOf(ctx as ToolContext), "/api/users/me");
      if (result.status >= 400) return jsonResult(result.data, true);
      const payload = result.data as { teams?: unknown };
      return jsonResult({ projects: payload.teams ?? [] });
    }
  );

  server.registerTool(
    "get_project",
    {
      title: "Get project",
      description: "Get a project including tickets, kanban, calendar, ERD and members.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}`)
  );

  server.registerTool(
    "create_project",
    {
      title: "Create project",
      description: "Create a Ravexzero project owned by the signed-in user. Invite other members afterwards. Free includes 1 project and Plus 5; Pro and Ultra are unlimited.",
      inputSchema: z.object({
        name: z.string().min(1),
        description: z.string().min(1),
        status: z.string().min(1),
        tags: z.array(z.string()),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/projects", { method: "POST", body: args })
  );

  server.registerTool(
    "update_project",
    {
      title: "Update project",
      description: "Update a project's name, description, status or tags.",
      inputSchema: z.object({
        id: projectId,
        name: z.string().optional(),
        description: z.string().optional(),
        status: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/projects", { method: "PUT", body: args })
  );

  server.registerTool(
    "delete_project",
    {
      title: "Delete project",
      description: "Delete a project the user belongs to.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}`, { method: "DELETE" })
  );

  server.registerTool(
    "set_project_privacy",
    {
      title: "Set project privacy",
      description: "Make a project private or visible. Requires a Plus plan or higher.",
      inputSchema: z.object({ project_id: projectId, is_private: z.boolean() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, is_private }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/privacy`, { method: "PUT", body: { is_private } })
  );

  server.registerTool(
    "get_ticket",
    {
      title: "Get ticket",
      description: "Get one project ticket by index.",
      inputSchema: z.object({ project_id: projectId, index: z.number().int().nonnegative() }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, index }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}/tickets/${index}`)
  );

  server.registerTool(
    "create_ticket",
    {
      title: "Create ticket",
      description: "Create a ticket on a project.",
      inputSchema: z.object({
        project_id: projectId,
        creator: z.string(),
        creator_id: z.string(),
        to: z.string(),
        title: z.string(),
        message: z.string(),
        importance: z.enum(["High", "Medium", "Low"]),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, ...ticket }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/tickets`, { method: "POST", body: ticket })
  );

  server.registerTool(
    "update_ticket",
    {
      title: "Update ticket",
      description: "Replace a ticket at the given index.",
      inputSchema: z.object({
        project_id: projectId,
        ticketIndex: z.number().int().nonnegative(),
        ticket: z.record(z.string(), z.unknown()),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, ticketIndex, ticket }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/tickets`, { method: "PUT", body: { ticketIndex, ticket } })
  );

  server.registerTool(
    "delete_ticket",
    {
      title: "Delete ticket",
      description: "Delete a ticket by index.",
      inputSchema: z.object({ project_id: projectId, index: z.number().int().nonnegative() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id, index }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/tickets/${index}`, { method: "DELETE" })
  );

  server.registerTool(
    "update_kanban",
    {
      title: "Update kanban board",
      description: "Replace a project's kanban board columns and cards.",
      inputSchema: z.object({
        project_id: projectId,
        kanban_data: z.object({
          todo: z.array(z.record(z.string(), z.unknown())),
          inprogress: z.array(z.record(z.string(), z.unknown())),
          done: z.array(z.record(z.string(), z.unknown())),
          verified: z.array(z.record(z.string(), z.unknown())),
        }),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, kanban_data }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/kanban`, { method: "POST", body: { kanban_data } })
  );

  server.registerTool(
    "create_calendar_event",
    {
      title: "Create calendar event",
      description: "Add an event to a project calendar.",
      inputSchema: z.object({ project_id: projectId, event: z.record(z.string(), z.unknown()) }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, event }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/calendar`, { method: "POST", body: { event } })
  );

  server.registerTool(
    "update_calendar_event",
    {
      title: "Update calendar event",
      description: "Update a project calendar event by index.",
      inputSchema: z.object({
        project_id: projectId,
        eventIndex: z.number().int().nonnegative(),
        event: z.record(z.string(), z.unknown()),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, eventIndex, event }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/calendar`, { method: "PUT", body: { eventIndex, event } })
  );

  server.registerTool(
    "delete_calendar_event",
    {
      title: "Delete calendar event",
      description: "Delete a project calendar event by index.",
      inputSchema: z.object({ project_id: projectId, eventIndex: z.number().int().nonnegative() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id, eventIndex }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/calendar`, { method: "DELETE", body: { eventIndex } })
  );

  server.registerTool(
    "save_erd",
    {
      title: "Save ERD",
      description: "Save a project's database diagram nodes and connections.",
      inputSchema: z.object({
        project_id: projectId,
        erd: z.array(z.unknown()),
        connections: z.array(z.unknown()),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, erd, connections }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/erd`, {
        method: "POST",
        body: { projectId: project_id, erd, connections },
      })
  );

  server.registerTool(
    "get_flowchart",
    {
      title: "Get flowchart",
      description: "Load a project's flowchart.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}/flowchart`)
  );

  server.registerTool(
    "save_flowchart",
    {
      title: "Save flowchart",
      description: "Save a project's flowchart nodes and edges.",
      inputSchema: z.object({
        project_id: projectId,
        nodes: z.array(z.unknown()),
        edges: z.array(z.unknown()),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, nodes, edges }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/flowchart`, { method: "PUT", body: { nodes, edges } })
  );

  server.registerTool(
    "accept_invite",
    {
      title: "Accept invite",
      description: "Join a project the signed-in user has a pending invite for. Use invite_member to invite someone else.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/integrants`, { method: "POST", body: {} })
  );

  server.registerTool(
    "invite_member",
    {
      title: "Invite member",
      description: "Invite a Ravexzero user to a project by email.",
      inputSchema: z.object({ project_id: projectId, requested_email: z.string().email() }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, requested_email }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/integrants/request`, {
        method: "POST",
        body: { requested_email },
      })
  );

  server.registerTool(
    "decline_invite",
    {
      title: "Decline invite",
      description: "Decline a pending project invitation by request index.",
      inputSchema: z.object({ project_id: projectId, request_index: z.number().int() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id, request_index }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/integrants/request`, {
        method: "DELETE",
        body: { request_index },
      })
  );

  server.registerTool(
    "change_member_role",
    {
      title: "Change member role",
      description: "Change a project member role to admin or member.",
      inputSchema: z.object({
        project_id: projectId,
        member_id: z.string(),
        new_role: z.enum(["admin", "member"]),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, member_id, new_role }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/integrants/change-role`, {
        method: "PATCH",
        body: { member_id, new_role },
      })
  );

  server.registerTool(
    "remove_member",
    {
      title: "Remove member",
      description: "Remove a member from a project.",
      inputSchema: z.object({ project_id: projectId, member_id: z.string() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id, member_id }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/integrants/remove-member`, {
        method: "DELETE",
        body: { member_id },
      })
  );

  server.registerTool(
    "get_github",
    {
      title: "Get GitHub integration",
      description: "Load GitHub issues for a connected project repository. Requires Plus or higher.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: true, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}/github`)
  );

  server.registerTool(
    "connect_github",
    {
      title: "Connect GitHub",
      description: "Connect a GitHub repository to a project.",
      inputSchema: z.object({ project_id: projectId, owner: z.string(), repo: z.string() }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, owner, repo }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/github`, { method: "PUT", body: { owner, repo } })
  );

  server.registerTool(
    "disconnect_github",
    {
      title: "Disconnect GitHub",
      description: "Disconnect GitHub from a project.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}/github`, { method: "DELETE" })
  );

  server.registerTool(
    "get_slack",
    {
      title: "Get Slack integration",
      description: "Load Slack channels and messages for a project. Requires Pro or higher.",
      inputSchema: z.object({ project_id: projectId }),
      annotations: { readOnlyHint: true, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id }, ctx) => run(ctx as ToolContext, `/api/projects/${project_id}/slack`)
  );

  server.registerTool(
    "connect_slack",
    {
      title: "Connect Slack",
      description: "Connect a Slack channel to a project.",
      inputSchema: z.object({ project_id: projectId, channel: z.string() }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, channel }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/slack`, { method: "PUT", body: { channel } })
  );

  server.registerTool(
    "send_slack_message",
    {
      title: "Send Slack message",
      description: "Send a message to the project's connected Slack channel.",
      inputSchema: z.object({ project_id: projectId, text: z.string().min(1) }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ project_id, text }, ctx) =>
      run(ctx as ToolContext, `/api/projects/${project_id}/slack`, { method: "POST", body: { text } })
  );

  server.registerTool(
    "create_todo_list",
    {
      title: "Create to-do list",
      description: "Create a personal to-do list.",
      inputSchema: z.object({
        list_title: z.string(),
        list_description: z.string(),
        tags: z.array(z.string()).optional(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/todos", { method: "POST", body: args })
  );

  server.registerTool(
    "update_todo_list",
    {
      title: "Update to-do list",
      description: "Update a to-do list title, description, tags or tasks.",
      inputSchema: z.object({
        list_index: z.number().int().nonnegative(),
        content: z.object({
          title: z.string(),
          description: z.string(),
          tags: z.array(z.string()).optional(),
        }).optional(),
        tasks: z.array(z.object({
          title: z.string(),
          isCompleted: z.boolean().optional(),
        })).optional(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ list_index, content, tasks }, ctx) => {
      const token = sessionOf(ctx as ToolContext);
      let last: unknown = { message: "Nothing to update" };

      if (content) {
        const result = await callAppApi(token, "/api/todos", {
          method: "PUT",
          body: { list_index, content },
        });
        if (result.status >= 400) return jsonResult(result.data, true);
        last = result.data;
      }

      if (tasks) {
        const result = await callAppApi(token, "/api/todos", {
          method: "PUT",
          body: { list_index, tasks },
        });
        if (result.status >= 400) return jsonResult(result.data, true);
        last = result.data;
      }

      return jsonResult(last);
    }
  );

  server.registerTool(
    "delete_todo_list",
    {
      title: "Delete to-do list",
      description: "Delete a personal to-do list by index.",
      inputSchema: z.object({ list_index: z.number().int().nonnegative() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ list_index }, ctx) => run(ctx as ToolContext, "/api/todos", { method: "DELETE", body: { list_index } })
  );

  server.registerTool(
    "list_ai_catalog",
    {
      title: "List AI provider catalog",
      description: "List AI providers supported by Ravexzero.",
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      inputSchema: z.object({}),
      _meta: oauthMeta,
    },
    async (_args, ctx) => run(ctx as ToolContext, "/api/ai/provider")
  );

  server.registerTool(
    "validate_ai_provider",
    {
      title: "Validate AI provider",
      description: "Validate an AI provider API key before saving it.",
      inputSchema: z.object({
        provider: z.string(),
        api_key: z.string(),
        custom_url: z.string().optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ provider, api_key, custom_url }, ctx) =>
      run(ctx as ToolContext, "/api/ai/provider", {
        method: "POST",
        headers: {
          provider,
          "provider-api-key": api_key,
          ...(custom_url ? { "custom-url": custom_url } : {}),
        },
      })
  );

  server.registerTool(
    "save_ai_providers",
    {
      title: "Save AI providers",
      description: "Save the user's connected AI providers and models.",
      inputSchema: z.object({
        ai: z.array(z.object({
          name: z.string(),
          api_key: z.string(),
          models: z.array(z.string()),
          url: z.string().optional(),
        })),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ ai }, ctx) => run(ctx as ToolContext, "/api/users/update", { method: "POST", body: { ai } })
  );

  server.registerTool(
    "list_ai_sessions",
    {
      title: "List AI sessions",
      description: "List the user's Ravexzero AI chat sessions.",
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      inputSchema: z.object({}),
      _meta: oauthMeta,
    },
    async (_args, ctx) => run(ctx as ToolContext, "/api/ai/sessions")
  );

  server.registerTool(
    "get_ai_session",
    {
      title: "Get AI session",
      description: "Get one AI chat session and its messages.",
      inputSchema: z.object({ id: z.string() }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ id }, ctx) => run(ctx as ToolContext, `/api/ai/sessions/${id}`)
  );

  server.registerTool(
    "create_ai_session",
    {
      title: "Create AI session",
      description: "Create a Ravexzero AI chat session.",
      inputSchema: z.object({
        title: z.string(),
        provider: z.string(),
        model: z.string(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/ai/sessions", { method: "POST", body: args })
  );

  server.registerTool(
    "add_ai_message",
    {
      title: "Add AI message",
      description: "Append a user or assistant message to an AI session.",
      inputSchema: z.object({
        id: z.string(),
        sent_by: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ id, sent_by, content }, ctx) =>
      run(ctx as ToolContext, `/api/ai/sessions/${id}/messages`, { method: "POST", body: { sent_by, content } })
  );

  server.registerTool(
    "delete_ai_session",
    {
      title: "Delete AI session",
      description: "Delete an AI chat session.",
      inputSchema: z.object({ id: z.string() }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: true },
      _meta: oauthMeta,
    },
    async ({ id }, ctx) => run(ctx as ToolContext, `/api/ai/sessions/${id}`, { method: "DELETE" })
  );

  server.registerTool(
    "chat_openrouter",
    {
      title: "Chat with OpenRouter",
      description: "Send a chat completion through the built-in OpenRouter provider. Plus and higher; each plan includes its own models and usage limits.",
      inputSchema: z.object({
        model: z.string(),
        messages: z.array(z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string(),
        })),
      }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/ai/openrouter/chat", { method: "POST", body: args })
  );

  server.registerTool(
    "chat_with_provider",
    {
      title: "Chat with connected provider",
      description: "Send a chat using one of the user's saved AI providers.",
      inputSchema: z.object({
        provider: z.string(),
        model: z.string(),
        messages: z.array(z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string(),
        })),
      }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ provider, model, messages }, ctx) => {
      const token = sessionOf(ctx as ToolContext);
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) return jsonResult({ message: "Unauthorized" }, true);

      const result = await runUserProviderChat(user.id, provider, model, messages);
      if (!result.ok) return jsonResult({ message: result.message }, true);
      return jsonResult({ content: result.content });
    }
  );

  server.registerTool(
    "generate_project_spec",
    {
      title: "Generate project spec",
      description: "Ask Ravexzero AI to generate a project spec from a conversation.",
      inputSchema: z.object({
        provider: z.string(),
        model: z.string(),
        messages: z.array(z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string(),
        })),
      }),
      annotations: { readOnlyHint: true, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/ai/build-project/generate", { method: "POST", body: args })
  );

  server.registerTool(
    "commit_project_spec",
    {
      title: "Commit project spec",
      description: "Save a generated AI project spec as a real Ravexzero project.",
      inputSchema: z.object({ spec: z.record(z.string(), z.unknown()) }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ spec }, ctx) => run(ctx as ToolContext, "/api/ai/build-project/commit", { method: "POST", body: { spec } })
  );

  server.registerTool(
    "start_checkout",
    {
      title: "Start checkout",
      description: "Create a Stripe checkout link for the Plus, Pro or Ultra plan.",
      inputSchema: z.object({ plan: z.enum(["plus", "pro", "ultra"]) }),
      annotations: { readOnlyHint: false, openWorldHint: true, destructiveHint: false },
      _meta: oauthMeta,
    },
    async ({ plan }, ctx) => run(ctx as ToolContext, "/api/payments/capture", { method: "POST", body: { plan } })
  );

  server.registerTool(
    "report_bug",
    {
      title: "Report a bug",
      description: "Submit a Ravexzero bug report.",
      inputSchema: z.object({
        title: z.string(),
        description: z.string(),
        steps: z.string(),
        version: z.string(),
        error_date: z.string(),
        email: z.string().optional(),
        screenshot_url: z.string().optional(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/support/bugs", { method: "POST", body: args })
  );

  server.registerTool(
    "send_suggestion",
    {
      title: "Send suggestion",
      description: "Submit a product suggestion.",
      inputSchema: z.object({
        title: z.string(),
        description: z.string(),
        email: z.string().optional(),
      }),
      annotations: { readOnlyHint: false, openWorldHint: false, destructiveHint: false },
      _meta: oauthMeta,
    },
    async (args, ctx) => run(ctx as ToolContext, "/api/support/suggestions", { method: "POST", body: args })
  );
}
