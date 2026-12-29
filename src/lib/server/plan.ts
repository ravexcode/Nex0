export function normalizePlan(plan: unknown) {
  return String(plan || "free").toLowerCase();
}

export function hasProPlan(plan: unknown) {
  const normalized = normalizePlan(plan);
  return normalized === "pro" || normalized === "enterprise";
}

export function hasEnterprisePlan(plan: unknown) {
  return normalizePlan(plan) === "enterprise";
}
