import { CheckIcon } from "lucide-react";

import type { CheckoutSummary } from "@/types/checkout.types";
import { formatCents } from "@/utils/checkout";
import { PLANS, PLAN_DAYS, TEAM_DISCOUNT, type PaidPlan } from "@/utils/plans";

/** What is being paid. `plan` is null for a team invoice; `summary` is null until the server answers. */
export default function OrderSummary({
  plan,
  summary,
  loading,
}: {
  plan: PaidPlan | null;
  summary: CheckoutSummary | null;
  loading: boolean;
}) {
  const info = plan ? PLANS[plan] : null;
  const total = summary?.total ?? (info ? info.price * 100 : null);

  return (
    <section aria-labelledby="order-title" className="rounded-xl border border-border bg-surface p-5 md:p-6">
      <h2 id="order-title" className="text-base font-medium text-text">
        {info ? `${info.name} plan` : (summary?.title ?? "Team invoice")}
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        {info ? info.slogan : "One payment for the plan of every active member."}
      </p>

      {info && (
        <ul className="mt-5 flex flex-col gap-2 text-sm text-text-secondary">
          {info.benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2">
              <CheckIcon size={14} className="mt-1 shrink-0 text-text-tertiary" aria-hidden />
              {benefit}
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5 text-sm">
        {!info && loading && (
          <div aria-hidden className="flex flex-col gap-2.5 motion-safe:animate-pulse">
            <div className="h-5 rounded bg-surface-active" />
            <div className="h-5 rounded bg-surface-active" />
          </div>
        )}
        {!info && summary?.lines.map((line, index) => (
          <div key={index} className="flex justify-between gap-4">
            <dt className="min-w-0 text-text">
              <span className="block truncate">{line.name}</span>
              <span className="text-text-tertiary">{PLANS[line.plan].name}</span>
            </dt>
            <dd className="tabular-nums text-text-secondary">{formatCents(line.amount)}</dd>
          </div>
        ))}
        {!info && summary && (
          <>
            <div className="flex justify-between gap-4 border-t border-border pt-2.5 text-text-secondary">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatCents(summary.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-text-secondary">
              <dt>Team discount ({Math.round(TEAM_DISCOUNT * 100)}%)</dt>
              <dd className="tabular-nums">−{formatCents(summary.discount)}</dd>
            </div>
          </>
        )}
        {total !== null && (
          <div className="flex items-baseline justify-between gap-4 text-text">
            <dt className="font-medium">Total for {PLAN_DAYS} days</dt>
            <dd className="text-xl font-semibold tracking-tight tabular-nums">{formatCents(total)}</dd>
          </div>
        )}
      </dl>

      <p className="mt-4 text-sm leading-6 text-text-secondary">
        This is a single payment in US dollars. It covers {PLAN_DAYS} days and does not renew.
      </p>
    </section>
  );
}
