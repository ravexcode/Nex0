import { planAtLeast, toPlanId } from "@/utils/plans";

export function normalizePlan(plan: unknown) {
  return toPlanId(plan);
}

/** Pro or higher: GitHub, private projects, profile pictures. */
export function hasProPlan(plan: unknown) {
  return planAtLeast(plan, "pro");
}

/** Max or higher: Slack integration. The old Enterprise plan counts as Max. */
export function hasMaxPlan(plan: unknown) {
  return planAtLeast(plan, "max");
}
