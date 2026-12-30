"use client";

//Next imports
import Link from "next/link";
import { useRouter } from "next/navigation";

//React imports
import { useRef, useState } from "react";
import { CheckIcon, MinusIcon } from "lucide-react";

//Docs layout
import DocsShell from "@/components/docs/shell";
import { H2 } from "@/components/docs/heading";
import SnackBar from "@/components/ui/snackbar";

//Services imports
import { getSessionStr } from "@/services/session.service";

//Modules imports
import { capture } from "@/modules/payments/capture.module";

//Plans
import { checkoutPath, HAS_EMBEDDED_CHECKOUT, signInPath } from "@/utils/checkout";
import { PAID_PLANS, PLANS, PLAN_DAYS, PLAN_RANK, TEAM_DISCOUNT, type PaidPlan, type PlanId } from "@/utils/plans";

const ORDER: PlanId[] = ["free", ...PAID_PLANS];
const TEAM_OFF = Math.round(TEAM_DISCOUNT * 100);

// Comparison rows. `from` is the lowest plan that includes the feature;
// `values` overrides the cell text per plan.
const limit = (value: number | null) => (value === null ? "Unlimited" : String(value));

const ROWS: { label: string; from?: PlanId; values?: Partial<Record<PlanId, string>> }[] = [
  { label: "Projects", values: Object.fromEntries(ORDER.map((id) => [id, limit(PLANS[id].projectLimit)])) },
  { label: "Members per project", values: Object.fromEntries(ORDER.map((id) => [id, limit(PLANS[id].memberLimit)])) },
  { label: "Issue tracking", from: "free" },
  { label: "Flowchart builder", from: "free" },
  { label: "To-do lists", from: "free" },
  { label: "AI with your own provider key", from: "free" },
  { label: "Kanban board and calendar", from: "plus" },
  { label: "Database diagrams", from: "plus" },
  { label: "MCP server for AI clients", from: "plus" },
  { label: "GitHub integration", from: "plus" },
  { label: "Private projects", from: "plus" },
  { label: "Custom profile picture", from: "plus" },
  { label: "Included AI usage", values: { plus: "Standard", pro: "Higher", ultra: "Highest" } },
  { label: "Standard AI models (DeepSeek, MiniMax, MiMo, Step)", from: "plus" },
  { label: "Advanced AI models (GPT, Gemini)", from: "pro" },
  { label: "Slack integration", from: "pro" },
  { label: "Frontier AI models (Claude Opus)", from: "ultra" },
  { label: "Early access to new features", from: "ultra" },
  { label: "Priority support", from: "ultra" },
];

const FAQ = [
  {
    q: "How does billing work?",
    a: `Each payment unlocks the plan for ${PLAN_DAYS} days. Nothing renews on its own: when the period ends you return to Free unless you pay again. Payments are processed by Stripe: your card or bank details go straight to it, and Ravexzero never stores them.`,
  },
  {
    q: "What happens to my projects if I go back to Free?",
    a: "Nothing is deleted. You cannot create new projects or add members above the Free limits, and paid features such as kanban, GitHub, Slack and private projects need a paid plan again.",
  },
  {
    q: "How do AI usage limits work?",
    a: `Each paid plan includes an amount of AI usage with the built-in models for every ${PLAN_DAYS}-day period. Pro raises the limit and Ultra raises it again. When you reach it, you can upgrade or keep chatting with your own provider key, which has no limit from us.`,
  },
  {
    q: "Do I need a paid plan to use AI?",
    a: "No. Every plan can use AI with your own key from OpenAI, Anthropic, Gemini, Ollama and other providers. Paid plans also include models you can use without a key: higher plans unlock more models and higher usage limits.",
  },
  {
    q: "How does Team billing work?",
    a: `The team lead pays every member's plan in one invoice with ${TEAM_OFF}% off. Each member can be on Plus, Pro or Ultra. Only the lead receives the invoice.`,
  },
  {
    q: "Can I self-host Ravexzero?",
    a: "The source is public for personal and educational use. Hosting it for others or using it commercially needs a commercial license.",
  },
];

function Cell({ row, plan }: { row: (typeof ROWS)[number]; plan: PlanId }) {
  const text = row.values?.[plan];
  if (text) return <span className="text-text">{text}</span>;
  const included = row.from !== undefined && PLAN_RANK[plan] >= PLAN_RANK[row.from];
  return included
    ? <CheckIcon size={15} className="text-text" aria-label="Included" />
    : <MinusIcon size={15} className="text-text-tertiary/60" aria-label="Not included" />;
}

export default function PricingPage() {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<PaidPlan | null>(null);
  const snackbar = useRef(null);

  async function choose(plan: PlanId) {
    if (plan !== "free" && HAS_EMBEDDED_CHECKOUT) {
      const path = checkoutPath({ kind: "plan", plan });
      return router.push(getSessionStr() ? path : signInPath(path));
    }

    if (!getSessionStr()) return router.push("/auth/signin?next=/pricing");
    if (plan === "free") return router.push("/dashboard");

    // No publishable key: Stripe's hosted page.
    setLoadingPlan(plan);
    const link = await capture(router, snackbar, plan);
    if (link) return router.push(link);
    setLoadingPlan(null);
  }

  return (
    <DocsShell
    current="/pricing"
    title="Pricing"
    lead={`Start free and upgrade when the project grows. Plans last ${PLAN_DAYS} days per payment and never renew without you.`}
    source="src/utils/plans.ts"
    toc={[
      { id: "plans", title: "Plans" },
      { id: "team", title: "Team billing" },
      { id: "compare", title: "Compare plans" },
      { id: "faq", title: "FAQ" },
    ]}>
      <SnackBar ref={snackbar} />

      <H2 id="plans">Plans</H2>
      <div className="mt-5 grid grid-cols-1 overflow-hidden rounded-md border border-border sm:grid-cols-2">
        {ORDER.map((id, index) => {
          const plan = PLANS[id];
          const featured = id === "pro";
          const loading = loadingPlan === id;
          return (
            <article
            key={id}
            className={
              "flex flex-col gap-4 border-border p-5 " +
              (index > 0 ? "border-t sm:border-t-0 " : "") +
              (index % 2 === 1 ? "sm:border-l " : "") +
              (index > 1 ? "sm:border-t" : "")
            }>
              <div className="flex items-center gap-2">
                <h3 className="text-[15px] font-medium text-text">{plan.name}</h3>
                {featured && <span className="rounded border border-border px-1.5 font-mono text-[11px] text-text-secondary">Popular</span>}
              </div>
              <p className="mt-0! flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-[-0.04em] tabular-nums text-text">${plan.price}</span>
                <span className="text-sm text-text-tertiary">{plan.price > 0 ? `/ ${PLAN_DAYS} days` : "forever"}</span>
              </p>
              <p className="mt-0! text-sm text-text-secondary">{plan.slogan}</p>
              <button
              type="button"
              onClick={() => void choose(id)}
              disabled={loading}
              aria-busy={loading || undefined}
              className={
                "inline-flex h-9 w-full items-center justify-center gap-2 rounded text-sm font-medium transition-colors duration-150 disabled:cursor-wait disabled:opacity-60 " +
                (featured ? "bg-main text-on-main hover:bg-main-hover" : "border border-border text-text hover:border-text-tertiary hover:bg-surface")
              }>
                {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden />}
                {id === "free" ? "Start for free" : `Get ${plan.name}`}
              </button>
              <ul className="mt-0! list-none! gap-2! pl-0! text-sm">
                {plan.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2">
                    <CheckIcon size={14} className="mt-1 shrink-0 text-text-tertiary" aria-hidden />
                    {benefit}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <H2 id="team">Team billing</H2>
      <p>
        One invoice for the whole team with {TEAM_OFF}% off every seat. Each member keeps the plan they need, Plus, Pro or Ultra. The team lead pays all of them together and is the only one who receives the invoice. Members get their plan for {PLAN_DAYS} days once it is paid.
      </p>
      <p>
        <Link href="/settings?section=team">Set up a team in Settings</Link>
      </p>

      <H2 id="compare">Compare plans</H2>
      <div className="overflow-x-auto">
        <table className="min-w-[520px]">
          <caption className="sr-only">Features included in each plan</caption>
          <thead>
            <tr>
              <th scope="col" className="font-normal! text-text-tertiary!">Feature</th>
              {ORDER.map((id) => <th key={id} scope="col" className="w-20">{PLANS[id].name}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="font-normal! text-text-secondary!">{row.label}</th>
                {ORDER.map((id) => <td key={id}><Cell row={row} plan={id} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2 id="faq">FAQ</H2>
      <div className="mt-2">
        {FAQ.map((item) => (
          <details key={item.q} className="group border-b border-border py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-text [&::-webkit-details-marker]:hidden">
              {item.q}
              <span aria-hidden className="font-mono text-text-tertiary transition-transform duration-150 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3!">{item.a}</p>
          </details>
        ))}
      </div>
    </DocsShell>
  );
}
