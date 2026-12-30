import { headers } from "next/headers";
import supabase from "@/lib/server/db";
import { currentPlan } from "@/utils/plans";

export async function requireTeamMember(projectId: string | undefined) {
  const token = (await headers()).get("Authorization");
  if (!projectId) return { error: "missing-team" as const };
  if (!token) return { error: "missing-token" as const };

  const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);
  if (getUserError || !user) return { error: "unauthorized" as const };

  const { data: team, error: getTeamError } = await supabase
    .from("projects")
    .select("*")
    .eq("project_id", projectId)
    .maybeSingle();

  if (getTeamError) return { error: "team-read" as const, message: getTeamError.message };
  if (!team) return { error: "missing-team-row" as const };

  const integrants = Array.isArray(team.integrants_id) ? team.integrants_id.map(String) : [];
  if (!integrants.includes(String(user.id))) return { error: "not-member" as const };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, plan, display_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("user_id", user.id);

  const plan = currentPlan(profile?.plan, payments);

  return { user, team, profile: { ...(profile ?? {}), plan } };
}
