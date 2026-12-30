"use client";

//React imports
import { lazy, Suspense, useEffect, useRef, useState } from "react";

//Next imports
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

//Animation imports
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

//Prebuilt ui imports
import Footer from "@/components/ui/footer";
import LandingGradient from "@/components/marketing/gradients/landing";
import SectionHeading from "@/components/marketing/section-heading";
import PricingCard from "@/components/marketing/pricing-card";
import { ITEMS } from "@/components/marketing/mini-dashboard/sidebar";
import type { Views } from "@/components/marketing/mini-dashboard/main";
import { PAID_PLANS, PLANS } from "@/utils/plans";

//Hooks imports
import { ArrowRightIcon, PanelLeftIcon } from "lucide-react";

//Mini dashboard has too many components/animations
const MiniDashboard = lazy(() => import("@/components/marketing/mini-dashboard/main"));

//Pricing data
const pricingPlans = (["free", ...PAID_PLANS] as const).map((id, index) => ({
  tone: index,
  tier: PLANS[id].name,
  slogan: PLANS[id].slogan,
  price: PLANS[id].price,
  type: id === "free" ? ("free" as const) : ("normal" as const),
  benefits: PLANS[id].benefits,
}));

//One feature per sidebar item, in sidebar order
const FEATURES: Array<{ id: Views; title: string; text: string }> = [
  { id: "dashboard", title: "Every project at a glance", text: "See the status of each project and jump back into the work that matters." },
  { id: "issues", title: "Issues with context", text: "Markdown tickets with priorities and states. Move through them with j and k." },
  { id: "todo", title: "Your own to-do list", text: "Personal checklists that save as you type, next to your team's work." },
  { id: "kanban", title: "Drag work across the board", text: "Move tickets from backlog to done and keep the whole team in sync." },
  { id: "flowchart", title: "Map the workflow", text: "Sketch the steps of a process and keep it beside the tasks that build it." },
  { id: "github", title: "Your repository, connected", text: "Read the issues of a GitHub repository without leaving the project." },
  { id: "ai", title: "Ask NexZero AI", text: "Chat with your workspace using our models or your own." },
];

const HEADER_HEIGHT = 56;
const LOADER_SECONDS = 1.2;

export default function LandingStage() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<Views>("issues");
  const [highlight, setHighlight] = useState<Views | null>(null);
  const [loading, setLoading] = useState(true);

  //Black screen for the first seconds while the dashboard loads; scroll stays locked
  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    const html = document.documentElement;
    const block = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const blockKeys = (event: KeyboardEvent) => {
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) block(event);
    };
    const unlock = () => {
      html.style.overflow = "";
      window.removeEventListener("wheel", block, { capture: true });
      window.removeEventListener("touchmove", block, { capture: true });
      window.removeEventListener("keydown", blockKeys, { capture: true });
    };

    window.scrollTo(0, 0);
    html.style.overflow = "hidden";
    window.addEventListener("wheel", block, { capture: true, passive: false });
    window.addEventListener("touchmove", block, { capture: true, passive: false });
    window.addEventListener("keydown", blockKeys, { capture: true });

    const q = gsap.utils.selector(scope);
    const intro = gsap.timeline({
      onComplete: () => {
        unlock();
        setLoading(false);
        ScrollTrigger.refresh();
      },
    })
      .fromTo(q("[data-loader-bar]"), { scaleX: 0 }, { scaleX: 1, duration: LOADER_SECONDS, ease: "power1.inOut" })
      .to(q("[data-loader]"), { autoAlpha: 0, duration: 0.4, ease: "power2.out" })
      .from(q("[data-hero-in]"), { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" }, "-=0.3");

    return () => {
      intro.kill();
      unlock();
    };
  }, []);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    gsap.registerPlugin(ScrollTrigger);

    const q = gsap.utils.selector(scope);
    const dash = q("[data-dash]")[0] as HTMLElement;
    const heroCopy = q("[data-hero-copy]")[0] as HTMLElement;
    const shade = q("[data-shade]")[0] as HTMLElement;
    const dim = q("[data-dim]")[0] as HTMLElement;
    const plans = q("[data-plans]")[0] as HTMLElement;
    const footer = q("[data-footer]")[0] as HTMLElement;

    const mm = gsap.matchMedia();

    //Features: set the dashboard view and spotlight its sidebar item
    const featureTriggers = gsap.utils.toArray<HTMLElement>("[data-feature]", scope).map((block) => {
      const id = block.dataset.feature as Views;
      return ScrollTrigger.create({
        trigger: block,
        start: "top center",
        end: "bottom center",
        onToggle: (self) => {
          if (self.isActive) {
            setView(id);
            setHighlight(id);
          } else {
            setHighlight((current) => current === id ? null : current);
          }
        },
      });
    });

    mm.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, (context) => {
      const { reduce } = context.conditions as { motion: boolean; reduce: boolean };

      if (reduce) {
        //No scaling: full dashboard, shaded under the hero and the plans
        gsap.set(shade, { opacity: 0.85 });
        ScrollTrigger.create({
          trigger: "[data-features]",
          start: "top center",
          endTrigger: plans,
          end: "top center",
          onToggle: (self) => gsap.set(shade, { opacity: self.isActive ? 0 : 0.85 }),
        });
        return;
      }

      //1. Hero: the dashboard sits under the copy, small and tilted, then grows to fill the screen
      const fullWidth = () => dash.offsetWidth;
      const startScale = () => Math.min(0.86, 1100 / fullWidth());
      const startY = () => Math.min(
        heroCopy.offsetTop + heroCopy.offsetHeight + 48,
        (window.innerHeight - HEADER_HEIGHT) * 0.66,
      );

      gsap.timeline({
        scrollTrigger: {
          trigger: "[data-grow]",
          start: `top ${HEADER_HEIGHT}px`,
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })
        .fromTo(dash,
          { scale: startScale, y: startY, rotateX: 10 },
          { scale: 1, y: 0, rotateX: 0, ease: "power2.inOut" }, 0)
        .to(heroCopy, { y: -80, autoAlpha: 0, ease: "power1.in", duration: 0.45 }, 0)
        .fromTo("[data-hero-glow]", { opacity: 1 }, { opacity: 0, duration: 0.6 }, 0);

      //2. Feature captions slide in and out with their block
      gsap.utils.toArray<HTMLElement>("[data-feature]", scope).forEach((block) => {
        const card = block.querySelector("[data-caption]");
        gsap.timeline({
          scrollTrigger: { trigger: block, start: "top 85%", end: "bottom 35%", scrub: 0.6 },
        })
          .fromTo(card, { y: 60, autoAlpha: 0, filter: "blur(8px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.2 })
          .to(card, { y: 0, duration: 0.6 })
          .to(card, { y: -40, autoAlpha: 0, filter: "blur(8px)", ease: "power2.in", duration: 0.2 });
      });

      //3. Plans: a dark layer covers the dashboard, the cards rise over it
      gsap.timeline({
        scrollTrigger: { trigger: plans, start: "top bottom", end: "top 25%", scrub: 0.5 },
      })
        .to(shade, { opacity: 0.82, ease: "none" }, 0)
        .to(dash, { scale: 0.94, filter: "blur(2px)", ease: "none" }, 0);

      gsap.from(q("[data-plan-card]"), {
        y: 60,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: plans, start: "top 60%", toggleActions: "play none none reverse" },
      });

      //4. Footer: the plans hold still while the footer slides over them, under the header
      ScrollTrigger.create({
        trigger: plans,
        start: "bottom bottom",
        endTrigger: footer,
        end: "bottom bottom",
        pin: true,
        pinSpacing: false,
      });
      gsap.fromTo(dim, { opacity: 0 }, {
        opacity: 0.8,
        ease: "none",
        scrollTrigger: { trigger: footer, start: "top bottom", end: "bottom bottom", scrub: true },
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      featureTriggers.forEach((trigger) => trigger.kill());
      mm.revert();
    };
  }, []);

  return (
    <div ref={root} className="relative">
      {loading && (
        <div
        data-loader
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-black">
          <Image src="/logos/white_gradient.svg" alt="" width={48} height={48} className="h-12 w-12 animate-pulse" preload />
          <div className="h-px w-48 overflow-hidden bg-white/10">
            <div data-loader-bar className="h-full w-full origin-left scale-x-0 bg-white" />
          </div>
          <span className="sr-only">Loading NexZero</span>
        </div>
      )}
      {/* Background: the interactive dashboard, held under the header for the whole page */}
      <div className="sticky top-14 z-0 h-[calc(100dvh-3.5rem)] overflow-hidden">
        <div data-hero-glow className="absolute inset-0">
          <LandingGradient />
        </div>

        <div className="absolute inset-3 [perspective:2000px] sm:inset-6">
          <div data-dash className="h-full w-full origin-top will-change-transform">
            <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center rounded-lg border border-border bg-background-secondary text-sm text-text-tertiary">Loading preview…</div>
            }>
              <MiniDashboard fill view={view} onViewChange={setView} highlight={highlight} />
            </Suspense>
          </div>
        </div>

        {/* Keeps the feature captions readable over the dashboard */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-l from-background/70 via-transparent to-transparent" aria-hidden />
        <div data-shade className="pointer-events-none absolute inset-0 bg-black opacity-0" aria-hidden />
      </div>

      {/* Foreground: scrolls over the background */}
      <div className="pointer-events-none relative z-10 -mt-[calc(100dvh-3.5rem)]">
        <div data-grow className="relative">
          <section className="relative flex h-[calc(100dvh-3.5rem)] flex-col items-center px-4 text-text">
            <div
            data-hero-copy
            className="pointer-events-auto relative flex w-full max-w-4xl flex-col items-center pt-16 text-center sm:pt-24">
              <Link
              data-hero-in
              href="/mcp-docs"
              className="mb-8 inline-flex h-7 items-center gap-2 rounded-full border border-border bg-surface/60 pl-1 pr-3 text-xs text-text-secondary shadow-card backdrop-blur transition-colors duration-150 hover:border-border-hover hover:text-text">
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-medium text-text">New</span>
                Use NexZero from your AI agent with MCP
                <ArrowRightIcon size={14} strokeWidth={2} aria-hidden />
              </Link>

              <h1
              data-hero-in
              className="text-balance bg-linear-to-b from-text via-text to-text/55 bg-clip-text text-5xl font-semibold leading-[1.05] tracking-[-0.035em] text-transparent sm:text-6xl md:text-7xl">
                The workspace your team ships from
              </h1>

              <p
              data-hero-in
              className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-text-tertiary">
                Issues, boards, calendars, database diagrams and AI, in one fast workspace built for developers.
              </p>

              <div
              data-hero-in
              className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <Link
                href="/auth/signup"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-main px-4 text-sm font-medium text-on-main shadow-raised transition-colors duration-150 hover:bg-main-hover">
                  Start for free
                  <ArrowRightIcon size={16} strokeWidth={2} aria-hidden />
                </Link>
                <Link
                href="/product"
                className="inline-flex h-10 items-center rounded-lg border border-border bg-surface/60 px-4 text-sm font-medium text-text backdrop-blur transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
                  Explore the product
                </Link>
              </div>
            </div>
          </section>
          {/* Scroll room for the dashboard to grow */}
          <div className="h-[110dvh]" aria-hidden />
        </div>

        <div data-features>
          {
            FEATURES.map((feature, index) => {
              const item = ITEMS.find((entry) => entry.id === feature.id);
              const Icon = item?.icon ?? PanelLeftIcon;
              return (
                <section
                key={feature.id}
                data-feature={feature.id}
                aria-label={feature.title}
                className="relative h-[220dvh] px-4 sm:px-12 lg:px-20">
                  <div
                  data-caption
                  className="pointer-events-auto sticky top-[calc(3.5rem+1.5rem)] ml-auto w-full max-w-sm rounded-xl border border-white/10 bg-background-secondary/85 p-6 shadow-pop backdrop-blur-xl">
                    <div className="flex items-center justify-between text-xs text-text-tertiary">
                      <span className="inline-flex items-center gap-1.5">
                        <PanelLeftIcon size={14} strokeWidth={2} aria-hidden />
                        Sidebar
                        <span aria-hidden>/</span>
                        <span className="inline-flex items-center gap-1 text-text">
                          <Icon size={14} strokeWidth={2} aria-hidden />
                          {item?.label}
                        </span>
                      </span>
                      <span className="tabular-nums">{String(index + 1).padStart(2, "0")} / {String(FEATURES.length).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold tracking-tight text-text">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-tertiary">{feature.text}</p>
                  </div>
                </section>
              );
            })
          }
        </div>

        <section
        id="pricing"
        data-plans
        className="pointer-events-auto flex min-h-[calc(100dvh-3.5rem)] w-full scroll-mt-24 flex-col items-center justify-center px-4 py-24 md:px-8">
          <SectionHeading
          eyebrow="Pricing"
          title="Simple pricing that scales with your team"
          subtitle="Start free and upgrade when your workflow grows." />

          <div
          className="mt-12 flex flex-wrap items-stretch justify-center gap-4">
            {
              pricingPlans.map((plan) => (
                <div key={plan.tier} data-plan-card className="flex">
                  <PricingCard
                  tier={plan.tier}
                  slogan={plan.slogan}
                  price={plan.price}
                  type={plan.type}
                  tone={plan.tone}
                  benefits={plan.benefits}
                  action={() => router.push("/pricing")} />
                </div>
              ))
            }
          </div>
        </section>

        {/* Scroll room: the plans stay on screen before the footer arrives */}
        <div className="h-[100dvh]" aria-hidden />

        {/* Darkens everything under the footer while it slides in; the header stays above */}
        <div data-dim className="pointer-events-none fixed inset-x-0 bottom-0 top-14 z-[15] bg-black opacity-0" aria-hidden />

        <div data-footer className="pointer-events-auto relative z-20">
          <Footer />
        </div>
      </div>
    </div>
  );
}
