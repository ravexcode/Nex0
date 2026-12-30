"use client";

//Next imports
import Link from "next/link";
import { useRouter } from "next/navigation";

//React imports
import { useState, useRef } from "react";
import { ReceiptTextIcon, UsersIcon } from "lucide-react";

//Prebuilt UI imports
import PageLayout from "@/components/layouts/page";
import PricingCard from "@/components/marketing/pricing-card";
import LandingGradient from "@/components/marketing/gradients/landing";
import SectionHeading from "@/components/marketing/section-heading";
import SnackBar from "@/components/ui/snackbar";

//Providers imports
import SmoothProvider from "@/components/ui/smooth-provider";

//Services imports
import { getSessionStr } from "@/services/session.service";

//Modules imports
import { capture } from "@/modules/payments/capture.module";

//Plans
import { PAID_PLANS, PLANS, TEAM_DISCOUNT, type PaidPlan } from "@/utils/plans";

export default function PricingPage() {
  const router = useRouter();

  const [ loadingPlan, setLoadingPlan ] = useState<PaidPlan | null>(null);

  const snackbar = useRef(null)

  async function buy(plan: PaidPlan) {
    if(!getSessionStr()) return router.push("/auth/signin?next=/pricing");

    setLoadingPlan(plan);
    const link = await capture(router, snackbar, plan);

    if(link) return router.push(link);

    setLoadingPlan(null);
  }

  return (
    <PageLayout>
      <SnackBar
      ref={snackbar} />

      <main
      id="content"
      className="relative flex items-start justify-center">
        <SmoothProvider />
        <LandingGradient />

        <section
        className="relative py-10 z-2 mt-16 flex flex-col items-center justify-center w-full px-4">
          <SectionHeading
          eyebrow="Pricing"
          title="Simple pricing that scales with your team"
          subtitle="Start free and upgrade when your workflow grows. Cancel anytime." />

          <div
          className="flex gap-4 items-stretch justify-center flex-wrap mt-12 max-w-7xl">
            <PricingCard
            tier={PLANS.free.name}
            slogan={PLANS.free.slogan}
            price={PLANS.free.price}
            type="free"
            benefits={PLANS.free.benefits}
            action={() => {
              if(!getSessionStr()) return router.push("/auth/signin?next=/pricing");

              router.push("/dashboard");
            }} />

            {PAID_PLANS.map((plan) => (
              <PricingCard
              key={plan}
              tier={PLANS[plan].name}
              slogan={PLANS[plan].slogan}
              price={PLANS[plan].price}
              type="normal"
              benefits={PLANS[plan].benefits}
              loading={loadingPlan === plan}
              action={() => void buy(plan)} />
            ))}
          </div>

          <article
          aria-labelledby="team-plan"
          className="mt-6 flex w-full max-w-5xl flex-col gap-6 rounded-xl border border-border bg-background-secondary p-6 shadow-card md:flex-row md:items-center md:justify-between">
            <div className="flex max-w-2xl flex-col gap-2">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-main/15 px-2.5 py-0.5 text-xs font-medium text-main">
                <UsersIcon size={13} aria-hidden />
                {Math.round(TEAM_DISCOUNT * 100)}% off every plan
              </span>
              <h2 id="team-plan" className="text-xl font-semibold tracking-tight text-text">
                Team
              </h2>
              <p className="text-sm leading-relaxed text-text-secondary">
                One invoice for the whole team. Each member keeps the plan they need, Pro, Max or Ultra, and the
                team lead pays all of them together with {Math.round(TEAM_DISCOUNT * 100)}% off.
              </p>
              <p className="flex items-center gap-1.5 text-xs text-text-tertiary">
                <ReceiptTextIcon size={13} aria-hidden />
                Only the lead receives the invoice. Members get their plan for 30 days when it is paid.
              </p>
            </div>
            <Link
            href="/settings?section=team"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              Set up a team
            </Link>
          </article>
        </section>
        
      </main>
    </PageLayout>
  )
}
