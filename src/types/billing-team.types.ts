import type { PaidPlan, PlanId } from "@/utils/plans";

/** A billing team: the lead pays every active member's plan in one invoice. */
export interface BillingTeam {
  id: string;
  name: string;
  lead_id: string;
  lead_name: string;
  created_at: string;
}

export interface BillingTeamMember {
  user_id: string;
  /** The plan the lead pays for this member. */
  plan: PaidPlan;
  status: "invited" | "active";
  name: string;
  email: string;
  avatar_url: string;
  /** The plan the member has right now, from their payments. */
  current_plan: PlanId;
}

/** Amounts in USD cents. */
export interface TeamInvoice {
  members: number;
  subtotal: number;
  discount: number;
  total: number;
}

export interface BillingTeamInvite {
  team_id: string;
  team_name: string;
  lead_name: string;
  plan: PaidPlan;
}

export interface BillingTeamState {
  team: BillingTeam | null;
  role: "lead" | "member" | null;
  members: BillingTeamMember[];
  invoice: TeamInvoice | null;
  invites: BillingTeamInvite[];
}
