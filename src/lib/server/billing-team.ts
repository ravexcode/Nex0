import { headers } from "next/headers";
import supabase from "@/lib/server/db";
import { currentPlan, PLANS, teamPriceCents, type PaidPlan } from "@/utils/plans";
import type { BillingTeamMember, BillingTeamState, TeamInvoice } from "@/types/billing-team.types";

/**
 * Billing teams: a lead pays the plans of every active member in one invoice
 * with the team discount. Each member keeps their own plan; only the payer
 * changes. Tables: teams (one per lead) and team_members.
 */

export async function getAuthUser() {
  const token = (await headers()).get("Authorization");
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

type TeamRow = { id: string; name: string; lead_id: string; created_at: string };
type MemberRow = { team_id: string; user_id: string; plan: PaidPlan; status: "invited" | "active"; created_at: string };

/** The team the user leads or is active in, with their role. */
export async function findUserTeam(userId: string) {
  const { data: led } = await supabase.from("teams").select("*").eq("lead_id", userId).maybeSingle();
  if (led) return { team: led as TeamRow, role: "lead" as const };

  const { data: membership } = await supabase
    .from("team_members")
    .select("team_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();
  if (!membership) return null;

  const { data: team } = await supabase.from("teams").select("*").eq("id", membership.team_id).maybeSingle();
  return team ? { team: team as TeamRow, role: "member" as const } : null;
}

export function invoiceFor(members: Pick<BillingTeamMember, "plan" | "status">[]): TeamInvoice {
  const billed = members.filter((member) => member.status === "active");
  const subtotal = billed.reduce((sum, member) => sum + PLANS[member.plan].price * 100, 0);
  const total = billed.reduce((sum, member) => sum + teamPriceCents(member.plan), 0);
  return { members: billed.length, subtotal, discount: subtotal - total, total };
}

async function membersOf(teamId: string): Promise<BillingTeamMember[]> {
  const { data: rows } = await supabase.from("team_members").select("*").eq("team_id", teamId);
  const members = (rows ?? []) as MemberRow[];
  if (members.length === 0) return [];

  const ids = members.map((member) => member.user_id);
  const [{ data: profiles }, { data: payments }] = await Promise.all([
    supabase.from("profiles").select("id, email, display_name, avatar_url, plan").in("id", ids),
    supabase.from("payments").select("user_id, plan, paid_at").in("user_id", ids),
  ]);

  return members
    .map((member) => {
      const profile = (profiles ?? []).find((item) => item.id === member.user_id);
      const own = (payments ?? []).filter((payment) => payment.user_id === member.user_id);
      return {
        user_id: member.user_id,
        plan: member.plan,
        status: member.status,
        name: profile?.display_name ?? "User",
        email: profile?.email ?? "",
        avatar_url: profile?.avatar_url ?? "",
        current_plan: currentPlan(profile?.plan, own),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Everything Settings > Team needs for this user. */
export async function teamStateFor(userId: string): Promise<BillingTeamState> {
  const found = await findUserTeam(userId);

  const { data: inviteRows } = await supabase
    .from("team_members")
    .select("team_id, plan")
    .eq("user_id", userId)
    .eq("status", "invited");

  const invites = [];
  for (const invite of inviteRows ?? []) {
    const { data: team } = await supabase.from("teams").select("id, name, lead_id").eq("id", invite.team_id).maybeSingle();
    if (!team) continue;
    const { data: lead } = await supabase.from("profiles").select("display_name").eq("id", team.lead_id).maybeSingle();
    invites.push({
      team_id: team.id as string,
      team_name: team.name as string,
      lead_name: (lead?.display_name as string | undefined) ?? "A user",
      plan: invite.plan as PaidPlan,
    });
  }

  if (!found) return { team: null, role: null, members: [], invoice: null, invites };

  const members = await membersOf(found.team.id);
  const { data: lead } = await supabase.from("profiles").select("display_name").eq("id", found.team.lead_id).maybeSingle();
  const team = { ...found.team, lead_name: (lead?.display_name as string | undefined) ?? "Lead" };

  if (found.role === "lead") {
    return { team, role: "lead", members, invoice: invoiceFor(members), invites };
  }

  // Members see their own row only: emails of the others stay with the lead.
  return {
    team,
    role: "member",
    members: members.filter((member) => member.user_id === userId),
    invoice: null,
    invites,
  };
}
