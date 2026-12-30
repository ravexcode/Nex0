/**
 * Plan catalog shared by the pricing pages, Stripe checkout and plan checks.
 * Prices are USD per 30 days. A paid plan lasts 30 days from its payment.
 */
export const PAID_PLANS = ["plus", "pro", "ultra"] as const;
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
  /** Projects a user can be in. null means unlimited. */
  projectLimit: number | null;
  /** Members a project owned by this plan can hold. null means unlimited. */
  memberLimit: number | null;
  /**
   * USD of included AI (OpenRouter) usage per paid period. Internal only:
   * the pricing pages show it as "higher limits", never as a dollar amount.
   */
  aiBudget: number;
}

export const PLANS: Record<PlanId, PlanInfo> = {
  free: {
    id: "free",
    name: "Free",
    slogan: "Try Ravexzero on a single project",
    price: 0,
    projectLimit: 1,
    memberLimit: 3,
    aiBudget: 0,
    benefits: [
      "1 project",
      "Up to 3 members per project",
      "Issue tracking",
      "Flowchart builder",
      "To-do lists",
      "AI with your own provider key",
    ],
  },
  plus: {
    id: "plus",
    name: "Plus",
    slogan: "Every core tool for less than a coffee",
    price: 5,
    projectLimit: 5,
    memberLimit: 10,
    aiBudget: 3,
    benefits: [
      "Everything in Free",
      "5 projects",
      "Up to 10 members per project",
      "Kanban board and calendar",
      "Database diagrams",
      "Included AI models",
      "MCP server for AI clients",
      "GitHub integration",
      "Private projects",
      "Custom profile picture",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    slogan: "For teams that ship every week",
    price: 20,
    projectLimit: null,
    memberLimit: null,
    aiBudget: 15,
    benefits: [
      "Everything in Plus",
      "Unlimited projects",
      "Unlimited project members",
      "Higher AI usage limits",
      "Advanced AI models (GPT, Gemini)",
      "Slack integration",
    ],
  },
  ultra: {
    id: "ultra",
    name: "Ultra",
    slogan: "The most AI, and every new feature first",
    price: 35,
    projectLimit: null,
    memberLimit: null,
    aiBudget: 30,
    benefits: [
      "Everything in Pro",
      "Highest AI usage limits",
      "Frontier AI models (Claude Opus)",
      "Early access to new features",
      "Priority support",
    ],
  },
};

export const PLAN_RANK: Record<PlanId, number> = { free: 0, plus: 1, pro: 2, ultra: 3 };

/**
 * Any stored plan value as a plan id. The retired Max plan, and Enterprise
 * before it, count as Pro.
 */
export function toPlanId(plan: unknown): PlanId {
  const value = String(plan || "free").replaceAll('"', "").trim().toLowerCase();
  if (value === "max" || value === "enterprise") return "pro";
  return value in PLAN_RANK ? (value as PlanId) : "free";
}

export function isPaidPlan(plan: unknown): plan is PaidPlan {
  return typeof plan === "string" && (PAID_PLANS as readonly string[]).includes(plan);
}

/** The next plan up, or null on the top plan. */
export function nextPlan(plan: unknown): PaidPlan | null {
  const rank = PLAN_RANK[toPlanId(plan)];
  return PAID_PLANS.find((id) => PLAN_RANK[id] > rank) ?? null;
}

/** True when `plan` includes everything in `required`. */
export function planAtLeast(plan: unknown, required: PlanId) {
  return PLAN_RANK[toPlanId(plan)] >= PLAN_RANK[required];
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
