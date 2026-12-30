import supabase from "@/lib/server/db";
import { PLANS, currentPlan, nextPlan, planAtLeast, toPlanId, type PlanId } from "@/utils/plans";

export function normalizePlan(plan: unknown) {
  return toPlanId(plan);
}

/** Plus or higher: GitHub, MCP, private projects, profile pictures, built-in AI. */
export function hasPlusPlan(plan: unknown) {
  return planAtLeast(plan, "plus");
}

/** Pro or higher: Slack integration. The retired Max plan counts as Pro. */
export function hasProPlan(plan: unknown) {
  return planAtLeast(plan, "pro");
}

/**
 * The plan a user has now, from their payments of the last 30 days. Stripe
 * records payments only, so profiles.plan alone is not up to date.
 */
export async function resolveUserPlan(userId: string): Promise<{ plan: PlanId; paidAt: Date | null }> {
  const [{ data: profile }, { data: payments }] = await Promise.all([
    supabase.from("profiles").select("plan").eq("id", userId).maybeSingle(),
    supabase.from("payments").select("plan, paid_at").eq("user_id", userId),
  ]);

  const plan = currentPlan(profile?.plan, payments);
  const latest = (payments ?? [])
    .filter((payment: { paid_at?: string | null; plan?: unknown }) => payment.paid_at && toPlanId(payment.plan) === plan)
    .map((payment: { paid_at: string }) => new Date(payment.paid_at))
    .sort((a: Date, b: Date) => b.getTime() - a.getTime())[0];

  return { plan, paidAt: latest ?? null };
}

/** Error message when the user cannot join or create one more project, else null. */
export async function projectLimitError(userId: string, plan: PlanId) {
  const limit = PLANS[plan].projectLimit;
  if (limit === null) return null;

  const { data: projects } = await supabase
    .from("projects")
    .select("project_id")
    // integrants_id is jsonb: the filter must be a JSON array, not a Postgres array literal
    .contains("integrants_id", JSON.stringify([userId]));

  if ((projects?.length ?? 0) < limit) return null;
  const upgrade = nextPlan(plan);
  return `Projects limit reached: ${PLANS[plan].name} includes ${limit} project${limit === 1 ? "" : "s"}.${upgrade ? ` Upgrade to ${PLANS[upgrade].name} for more.` : ""}`;
}

/** Error message when the project cannot take one more member, else null. */
export async function memberLimitError(project: { owner_id?: string | null; integrants_id?: unknown }) {
  if (!project.owner_id) return null;
  const { plan } = await resolveUserPlan(String(project.owner_id));
  const limit = PLANS[plan].memberLimit;
  if (limit === null) return null;

  const count = Array.isArray(project.integrants_id) ? project.integrants_id.length : 0;
  if (count < limit) return null;
  const upgrade = nextPlan(plan);
  return `This project is full: the owner's ${PLANS[plan].name} plan includes ${limit} members.${upgrade ? ` The owner can upgrade to ${PLANS[upgrade].name} for more.` : ""}`;
}
