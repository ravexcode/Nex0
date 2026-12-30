import supabase from "@/lib/server/db";
import { buildChatSystemPrompt } from "@/utils/ai-system-prompt";

/**
 * Builds the chat system prompt for a user from their profile and projects.
 * A failed read only leaves that part out; chat still works.
 */
export async function getChatSystemPrompt(userId: string): Promise<string> {
  const [{ data: profile }, { data: teams }] = await Promise.all([
    supabase.from("profiles").select("display_name, plan").eq("id", userId).maybeSingle(),
    supabase
      .from("projects")
      .select("name, status, description, tickets")
      // integrants_id is jsonb: the filter must be a JSON array, not a Postgres array literal
      .contains("integrants_id", JSON.stringify([userId])),
  ]);

  return buildChatSystemPrompt({
    userName: profile?.display_name ?? undefined,
    plan: profile?.plan ?? undefined,
    projects: (teams ?? []).map((team) => ({
      name: team.name,
      status: team.status ?? undefined,
      description: team.description ?? undefined,
      tickets: Array.isArray(team.tickets) ? team.tickets.length : undefined,
    })),
  });
}
