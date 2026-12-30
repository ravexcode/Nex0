//view in client
"use client";

//React imports
import { useRef, lazy, Suspense } from "react";

//Next imports
import Link from "next/link";
import { useRouter } from "next/navigation";

//Prebuilt ui imports
import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import LandingGradient from "@/components/marketing/gradients/landing";
import SmoothProvider from "@/components/ui/smooth-provider";
import SnackBar from "@/components/ui/snackbar";
import SectionHeading from "@/components/marketing/section-heading";
import CapabilitiesGrid from "@/components/marketing/capabilities-grid";
import PricingCard from "@/components/marketing/pricing-card";
import MiniCode from "@/components/marketing/mini-code";
import LandingScroll from "@/components/marketing/landing-scroll";

//Hooks imports
import { IconPointer, IconCheck, IconRocket, IconCode, IconBrandGithub, IconArrowRight } from "@tabler/icons-react";

//Lazy loading
//Carousel consumes many resources because it renders images
const TechCarousel = lazy(() => import("@/components/marketing/carousel/techs"));
const ProvCarousel = lazy(() => import("@/components/marketing/carousel/providers"));
//Mini dashboard has too many components/animations
const MiniDashboard = lazy(() => import("@/components/marketing/mini-dashboard/main"));

//Pricing data
const pricingPlans = [
  {
    tier: "Free",
    slogan: "Everything you need to start",
    price: 0,
    type: "free" as const,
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
  {
    tier: "Pro",
    slogan: "Unlock the full NexZero experience",
    price: 8,
    type: "normal" as const,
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
  {
    tier: "Enterprise",
    slogan: "Designed for collaborative teams",
    price: 14,
    type: "normal" as const,
    benefits: [
      "Everything in Pro",
      "Unlimited team members",
      "Slack integration",
      "Early access to new features",
      "Priority support",
    ],
  },
];

const values = [
  { icon: IconRocket, title: "One workspace", text: "Projects, tickets, calendars, flowcharts and databases in a single place." },
  { icon: IconPointer, title: "AI powered", text: "Generate projects and workflows from a prompt, with your own models or ours." },
  { icon: IconCode, title: "Developer friendly", text: "Connect a GitHub repository, keep projects private, and work from your editor through MCP." },
];

const sectionClass = "w-full max-w-6xl flex scroll-mt-24 flex-col px-4 md:px-8";

//Landing page
export default function HomePage(){
  const snackbar = useRef(null);
  const router = useRouter();

  return (
    <div className="bg-background min-h-dvh overflow-x-clip">
      <SnackBar ref={snackbar} />

      <Header />

      <main
      id="content"
      className="flex flex-col items-center gap-28 pb-28 sm:gap-40">
        <SmoothProvider />
        <LandingScroll />

        {/* Hero */}
        <section
        className="relative flex w-full flex-col items-center overflow-hidden px-4 pt-24 text-text sm:pt-32">
          <LandingGradient />

          <div
          data-hero-copy
          className="relative z-2 flex w-full max-w-4xl flex-col items-center text-center">
            <Link
            href="/mcp-docs"
            className="mb-8 inline-flex h-7 items-center gap-2 rounded-full border border-border bg-surface/60 pl-1 pr-3 text-xs text-text-secondary shadow-card backdrop-blur transition-colors duration-150 hover:border-border-hover hover:text-text animate-fade-in-down">
              <span className="rounded-full bg-main/15 px-2 py-0.5 font-medium text-link">New</span>
              Use NexZero from your AI agent with MCP
              <IconArrowRight size={14} stroke={2} aria-hidden />
            </Link>

            <h1
            className="text-balance bg-linear-to-b from-text via-text to-text/55 bg-clip-text text-5xl font-semibold leading-[1.05] tracking-[-0.035em] text-transparent sm:text-6xl md:text-7xl animate-fade-in-up">
              The workspace your team ships from
            </h1>

            <p
            className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-text-tertiary animate-fade-in-up animate-delay-100">
              Issues, boards, calendars, database diagrams and AI, in one fast workspace built for developers.
            </p>

            <div
            className="mt-10 flex flex-wrap items-center justify-center gap-3 animate-fade-in-up animate-delay-200">
              <Link
              href="/auth/signup"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-main px-4 text-sm font-medium text-white shadow-raised transition-colors duration-150 hover:bg-main-hover">
                Start for free
                <IconArrowRight size={16} stroke={2} aria-hidden />
              </Link>
              <Link
              href="/product"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-surface/60 px-4 text-sm font-medium text-text backdrop-blur transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
                Explore the product
              </Link>
            </div>
          </div>

          <div
          data-hero-preview
          className="relative z-2 mt-20 w-full max-w-6xl [perspective:2000px]">
            <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-1/2 rounded-full bg-main/20 blur-3xl" aria-hidden />
            <div className="relative max-h-[620px] overflow-hidden rounded-xl border border-white/10 bg-background-secondary p-1.5 shadow-pop [transform:rotateX(8deg)] origin-top">
              <Suspense
              fallback={
                <div
                className="flex aspect-video w-full items-center justify-center text-sm text-text-tertiary">Loading preview…</div>
              }>
                <MiniDashboard />
              </Suspense>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background to-transparent" aria-hidden />
          </div>
        </section>

        <div className="flex w-full flex-col gap-4 opacity-80 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <Suspense fallback={null}>
            <TechCarousel />
          </Suspense>
          <Suspense fallback={null}>
            <ProvCarousel />
          </Suspense>
        </div>

        <section
        data-scroll-section
        className={sectionClass}>
          <SectionHeading
          align="left"
          eyebrow="Why NexZero"
          title="Stop switching between five tools to ship one feature"
          subtitle="Keep planning, code and conversations next to each other, so context never gets lost." />

          <div
          className="mt-12 grid w-full grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
            {
              values.map((value) => (
                <div
                key={value.title}
                className="flex flex-col gap-3 bg-background-secondary p-6 transition-colors duration-150 hover:bg-surface">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-main shadow-card">
                    <value.icon size={18} stroke={1.75} aria-hidden />
                  </span>
                  <p className="text-base font-medium text-text">
                    {value.title}
                  </p>
                  <p className="text-sm leading-relaxed text-text-tertiary">
                    {value.text}
                  </p>
                </div>
              ))
            }
          </div>
        </section>

        <section
        data-scroll-section
        className={sectionClass}>
          <SectionHeading
          align="left"
          eyebrow="Features"
          title="Everything you need to ship"
          subtitle="Projects, teams, code, databases and AI in a single workspace." />

          <CapabilitiesGrid />
        </section>

        <section
        data-scroll-section
        className={sectionClass}>
          <div
          className="grid w-full grid-cols-1 items-center gap-12 md:grid-cols-2">
            <div
            className="flex w-full flex-col items-start gap-6">
              <SectionHeading
              align="left"
              eyebrow="For developers"
              title="Built for code and databases"
              subtitle="Plan the schema, map the flow and track every task without leaving your workspace." />

              <ul
              className="flex w-full flex-col gap-2.5">
                {
                  [
                    "Entity relation diagrams for your database",
                    "Flowchart builder for the project workflow",
                    "Tickets and issues tied to your repository",
                  ].map((benefit) => (
                    <li
                    key={benefit}
                    className="flex items-center gap-2.5 text-sm text-text-secondary">
                      <IconCheck
                      size={16}
                      stroke={2.25}
                      className="shrink-0 text-main"
                      aria-hidden />
                      {benefit}
                    </li>
                  ))
                }
              </ul>

              <Link
              href="/product"
              className="inline-flex h-9 items-center gap-1.5 text-sm font-medium text-link transition-colors duration-150 hover:text-text">
                Explore product
                <IconArrowRight size={16} stroke={2} aria-hidden />
              </Link>
            </div>

            <div
            className="w-full rounded-xl border border-border bg-surface p-5 shadow-raised">
              <MiniCode />
            </div>
          </div>
        </section>

        <section
        id="pricing"
        data-scroll-section
        className={sectionClass + " items-center"}>
          <SectionHeading
          eyebrow="Pricing"
          title="Simple pricing that scales with your team"
          subtitle="Start free and upgrade when your workflow grows." />

          <div
          className="mt-12 flex flex-wrap items-stretch justify-center gap-4">
            {
              pricingPlans.map((plan) => (
                <PricingCard
                key={plan.tier}
                tier={plan.tier}
                slogan={plan.slogan}
                price={plan.price}
                type={plan.type}
                benefits={plan.benefits}
                action={() => router.push("/pricing")} />
              ))
            }
          </div>
        </section>

        <section
        data-scroll-section
        className={sectionClass}>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-background-secondary px-6 py-16 text-center shadow-raised sm:px-12">
            <div
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "radial-gradient(closest-side, rgb(94 106 210 / 0.35), transparent)" }}
            aria-hidden />
            <div className="relative flex flex-col items-center gap-6">
              <SectionHeading
              title="Start building in minutes"
              subtitle="Free forever for small teams. Open source, so you can read every line." />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                href="/auth/signup"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-main px-4 text-sm font-medium text-white shadow-raised transition-colors duration-150 hover:bg-main-hover">
                  Create an account
                  <IconArrowRight size={16} stroke={2} aria-hidden />
                </Link>
                <a
                href="https://github.com/ravexcode/nexzero"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
                  <IconBrandGithub size={16} aria-hidden />
                  Star on GitHub
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
