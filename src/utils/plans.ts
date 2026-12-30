/**
 * Plan catalog shared by the pricing pages, Stripe checkout and plan checks.
 * Prices are USD per 30 days. A paid plan lasts 30 days from its payment.
 */
export const PAID_PLANS = ["pro", "max", "ultra"] as const;
export type PaidPlan = (typeof PAID_PLANS)[number];
export type PlanId = "free" | PaidPlan;

/** A team's lead pays every member's plan in one invoice, with this discount. */
export const TEAM_DISCOUNT = 0.2;

export const PLAN_DAYS = 30;

export interface PlanInfo {
  id: PlanId;
  name: string;
  slogan: string;
  price: number;
  benefits: string[];
}

export const PLANS: Record<PlanId, PlanInfo> = {
  free: {
    id: "free",
    name: "Free",
    slogan: "Everything you need to start",
    price: 0,
    benefits: [
      "2 project limit",
      "To-do list",
      "Database diagram",
      "Flowchart builder",
      "AI workflow generation (BYO API Key)",
      "Kanban board",
      "Calendar",
      "Issue Tracking",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    slogan: "Unlock the full NexZero experience",
    price: 8,
    benefits: [
      "Everything in Free",
      "Unlimited projects",
      "Access to free AI models",
      "GitHub integration",
      "Private projects",
      "Custom profile pictures",
      "Pro badge",
    ],
  },
  max: {
    id: "max",
    name: "Max",
    slogan: "For projects that run with a team",
    price: 14,
    benefits: [
      "Everything in Pro",
      "Unlimited project members",
      "Slack integration",
    ],
  },
  ultra: {
    id: "ultra",
    name: "Ultra",
    slogan: "First in line for everything new",
    price: 24,
    benefits: [
      "Everything in Max",
      "Early access to new features",
      "Priority support",
    ],
  },
};

const RANK: Record<PlanId, number> = { free: 0, pro: 1, max: 2, ultra: 3 };

/** Any stored plan value as a plan id. The old Enterprise plan counts as Max. */
export function toPlanId(plan: unknown): PlanId {
  const value = String(plan || "free").replaceAll('"', "").trim().toLowerCase();
  if (value === "enterprise") return "max";
  return value in RANK ? (value as PlanId) : "free";
}

export function isPaidPlan(plan: unknown): plan is PaidPlan {
  return typeof plan === "string" && (PAID_PLANS as readonly string[]).includes(plan);
}

/** True when `plan` includes everything in `required`. */
export function planAtLeast(plan: unknown, required: PlanId) {
  return RANK[toPlanId(plan)] >= RANK[required];
}

export function planName(plan: unknown) {
  return PLANS[toPlanId(plan)].name;
}

/** Price of one member's plan inside a team invoice, in cents. */
export function teamPriceCents(plan: PaidPlan) {
  return Math.round(PLANS[plan].price * 100 * (1 - TEAM_DISCOUNT));
}

type PaymentLike = { plan?: unknown; paid_at?: string | Date | null };

/**
 * The plan a user has now: the latest payment made in the last 30 days,
 * otherwise the plan stored on the profile.
 */
export function currentPlan(profilePlan: unknown, payments: PaymentLike[] | null | undefined): PlanId {
  const latest = (payments ?? [])
    .filter((payment) => payment.paid_at && payment.plan)
    .sort((a, b) => new Date(b.paid_at!).getTime() - new Date(a.paid_at!).getTime())[0];

  if (latest) {
    const expires = new Date(latest.paid_at!);
    expires.setDate(expires.getDate() + PLAN_DAYS);
    if (new Date() <= expires) return toPlanId(latest.plan);
  }
  return toPlanId(profilePlan);
}
