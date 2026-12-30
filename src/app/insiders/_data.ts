const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nex0.ravexcode.com").replace(/\/$/, "");

export const MCP_URL = `${siteUrl}/mcp`;
export const TOKEN = "YOUR_RAVEXZERO_MCP_TOKEN";

// Tool names as registered in src/lib/server/mcp/tools.ts.
export const TOOL_GROUPS: { label: string; tools: string[] }[] = [
  { label: "Account", tools: ["get_profile", "update_profile", "upload_avatar", "delete_account", "search_users", "get_user"] },
  { label: "Projects", tools: ["list_projects", "get_project", "create_project", "update_project", "delete_project", "set_project_privacy"] },
  { label: "Issues", tools: ["get_ticket", "create_ticket", "update_ticket", "delete_ticket"] },
  { label: "Planning", tools: ["update_kanban", "create_calendar_event", "update_calendar_event", "delete_calendar_event", "save_erd", "get_flowchart", "save_flowchart"] },
  { label: "Members", tools: ["invite_member", "accept_invite", "decline_invite", "change_member_role", "remove_member"] },
  { label: "Integrations", tools: ["get_github", "connect_github", "disconnect_github", "get_slack", "connect_slack", "send_slack_message"] },
  { label: "To-do", tools: ["create_todo_list", "update_todo_list", "delete_todo_list"] },
  { label: "AI", tools: ["list_ai_catalog", "validate_ai_provider", "save_ai_providers", "list_ai_sessions", "get_ai_session", "create_ai_session", "add_ai_message", "delete_ai_session", "chat_openrouter", "chat_with_provider", "generate_project_spec", "commit_project_spec"] },
  { label: "Billing and support", tools: ["start_checkout", "report_bug", "send_suggestion"] },
];
