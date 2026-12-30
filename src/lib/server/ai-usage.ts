import supabase from "@/lib/server/db";
import { resolveUserPlan } from "@/lib/server/plan";
import { PLANS, PLAN_DAYS, nextPlan, type PlanId } from "@/utils/plans";
import { canUseOpenRouterModel } from "@/utils/openrouter-models";

export type AiAllowance =
  | { ok: true; plan: PlanId; spent: number; budget: number }
  | { ok: false; status: number; message: string };

/**
 * Checks that a user may run a built-in (OpenRouter) model now: a paid plan,
 * a model included in that plan, and AI budget left in the current period.
 * The period starts at the latest payment for the plan, or 30 days ago when
 * the plan is not backed by a payment.
 */
export async function checkAiAllowance(userId: string, model: string): Promise<AiAllowance> {
  const { plan, paidAt } = await resolveUserPlan(userId);
  const budget = PLANS[plan].aiBudget;

  if (budget <= 0) {
    return { ok: false, status: 403, message: "Included AI models need a Plus plan or higher. You can still use your own provider key." };
  }

  if (!canUseOpenRouterModel(plan, model)) {
    const upgrade = nextPlan(plan);
    return { ok: false, status: 403, message: `This model is not included in ${PLANS[plan].name}.${upgrade ? ` Upgrade to ${PLANS[upgrade].name} to use it.` : ""}` };
  }

  const since = paidAt ?? new Date(Date.now() - PLAN_DAYS * 24 * 60 * 60 * 1000);
  const { data: rows } = await supabase
    .from("ai_usage")
    .select("cost")
    .eq("user_id", userId)
    .gte("created_at", since.toISOString());

  const spent = (rows ?? []).reduce((sum: number, row: { cost?: unknown }) => sum + (Number(row.cost) || 0), 0);
  if (spent >= budget) {
    const upgrade = nextPlan(plan);
    return {
      ok: false,
      status: 429,
      message: `You reached the AI usage limit of your ${PLANS[plan].name} plan for this period.${upgrade ? ` Upgrade to ${PLANS[upgrade].name} for higher limits,` : ""} or use your own provider key.`,
    };
  }

  return { ok: true, plan, spent, budget };
}

/** Saves the cost OpenRouter reported for one call. Never throws. */
export async function recordAiUsage(userId: string, model: string, usage: unknown) {
  const cost = Number((usage as { cost?: unknown } | null | undefined)?.cost) || 0;
  try {
    const { error } = await supabase.from("ai_usage").insert({ user_id: userId, model, cost });
    if (error) console.error("[ai-usage] could not record usage", error.message);
  } catch (error) {
    console.error("[ai-usage] could not record usage", error);
  }
}
