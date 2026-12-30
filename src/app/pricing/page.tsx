"use client";

//Next imports
import { useRouter } from "next/navigation";

//React imports
import { useState, useRef } from "react";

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

export default function PricingPage() {
  const router = useRouter();

  const benefits = {
    free: [
      "2 project limit",
      "To-do list",
      "Database diagram",
      "Flowchart builder",
      "AI workflow generation (BYO API Key)",
      "Kanban board",
      "Calendar",
      "Issue Tracking",
    ],
    pro: [
      "Everything in Free",
      "Unlimited projects",
      "Access to free AI models",
      "GitHub integration",
      "Private projects",
      "Custom profile pictures",
      "Pro badge",
    ],
    enterprise: [
      "Everything in Pro",
      "Unlimited team members",
      "Slack integration",
      "Early access to new features",
      "Priority support",
    ]
  };

  const [ loading, setLoading ] = useState(false);

  const snackbar = useRef(null)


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
          className="flex gap-4 items-stretch justify-center flex-wrap mt-12">
            <PricingCard
            tier="Free"
            slogan="Everything you need to start"
            price={0}
            type="free"
            benefits={benefits.free}
            action={() => {
              if(!getSessionStr()) return router.push("/auth/signin?next=/pricing");

              router.push("/dashboard");
            }} />

            <PricingCard
            tier="Pro"
            slogan="Unlock the full NexZero experience"
            price={8}
            type="normal"
            benefits={benefits.pro}
            loading={loading}
            action={async () => {
              if(!getSessionStr()) return router.push("/auth/signin?next=/pricing");

              setLoading(true);
              const link = await capture(
                router,
                snackbar,
                "pro"
              );

              if(link) return router.push(link);

              setLoading(false);
              return;
            }} />

            <PricingCard
            tier="Enterprise"
            slogan="Designed for collaborative teams"
            price={14}
            type="normal"
            benefits={benefits.enterprise}
            loading={loading} 
            action={async () => {
              if(!getSessionStr()) return router.push("/auth/signin?next=/pricing");

              setLoading(true);
              const link = await capture(
                router,
                snackbar,
                "enterprise"
              );

              if(link) return router.push(link);

              setLoading(false);
              return;
            }} />
          </div>
        </section>
        
      </main>
    </PageLayout>
  )
}