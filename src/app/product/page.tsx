"use client";

//React imports
import { lazy, Suspense } from "react";

//Next imports
import Link from "next/link";
import Image from "next/image";

//Docs layout
import DocsShell from "@/components/docs/shell";
import Spec from "@/components/docs/spec";
import { H2 } from "@/components/docs/heading";

//Lazy loading
//Each showcase is an interactive mini page with its own state
const DashboardShowcase = lazy(() => import("@/components/marketing/showcase/dashboard/main"));
const TicketsShowcase = lazy(() => import("@/components/marketing/showcase/tickets/main"));
const KanbanShowcase = lazy(() => import("@/components/marketing/showcase/kanban/main"));
const ErdShowcase = lazy(() => import("@/components/marketing/showcase/erd/main"));
const CalendarShowcase = lazy(() => import("@/components/marketing/showcase/calendar/main"));
const AiShowcase = lazy(() => import("@/components/marketing/showcase/ai/main"));

const showcaseFallback = (
  <div className="flex aspect-video w-full items-center justify-center rounded-md border border-border bg-surface text-sm text-text-tertiary">
    Loading demo…
  </div>
);

const FEATURES = [
  {
    id: "dashboard",
    title: "Dashboard",
    description: "Every project in one place: what the team is working on, where each project stands, and a quick way back into it.",
    bullets: ["Status from backlog to done", "Tags and descriptions in context", "New projects in seconds"],
    Demo: DashboardShowcase,
  },
  {
    id: "issues",
    title: "Issues",
    description: "Capture bugs, tasks and ideas. Write them in markdown, set a priority and assign them.",
    bullets: ["Markdown descriptions", "High, medium and low priority", "Assignees and authors"],
    Demo: TicketsShowcase,
  },
  {
    id: "kanban",
    title: "Kanban board",
    description: "Move work through four stages with drag and drop. Rename and add cards inline.",
    bullets: ["To do, in progress, done and verified", "Native drag and drop", "Inline task creation"],
    Demo: KanbanShowcase,
  },
  {
    id: "erd",
    title: "Database diagrams",
    description: "Model tables and relationships on a canvas, drag them around, and export the schema as SQL or JSON.",
    bullets: ["Draggable tables", "Typed columns", "SQL and JSON export"],
    Demo: ErdShowcase,
  },
  {
    id: "calendar",
    title: "Calendar",
    description: "Sprints, meetings and deadlines. Pick a day, add an event, and every member sees it.",
    bullets: ["Month and day views", "Click a day to add an event", "Shared with every member"],
    Demo: CalendarShowcase,
  },
  {
    id: "ai",
    title: "AI",
    description: "Plan features and build projects from a chat. Bring your own key for OpenAI, Anthropic, Gemini, Ollama and more, or use the included models on a paid plan.",
    bullets: ["Bring your own provider key", "Saved sessions", "Build mode creates tickets, cards and events"],
    Demo: AiShowcase,
  },
] as const;

export default function ProductPage() {
  return (
    <DocsShell
    current="/product"
    title="Ravexzero"
    lead="The project workspace for developers: issues, kanban boards, calendars, database diagrams, flowcharts and AI in one place."
    source="src/app/product/page.tsx"
    toc={[
      ...FEATURES.map((feature) => ({ id: feature.id, title: feature.title })),
      { id: "principles", title: "Principles" },
      { id: "creator", title: "Creator" },
      { id: "contact", title: "Contact" },
    ]}>
      <p>
        Ravexzero is built so a small team can ship without stitching five tools together. Every tool below is live in the app; the demos on this page are interactive.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
        data-plain
        href="/auth/signup"
        className="inline-flex h-9 items-center rounded bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover">
          Start building
        </Link>
        <Link
        data-plain
        href="/pricing"
        className="inline-flex h-9 items-center rounded border border-border px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-text-tertiary hover:bg-surface">
          View pricing
        </Link>
      </div>

      {FEATURES.map(({ id, title, description, bullets, Demo }) => (
        <section key={id}>
          <H2 id={id}>{title}</H2>
          <p>{description}</p>
          <ul>
            {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
          </ul>
          <div className="mt-6">
            <Suspense fallback={showcaseFallback}>
              <Demo />
            </Suspense>
          </div>
        </section>
      ))}

      <H2 id="principles">Principles</H2>
      <p>
        Good things take time. Instead of shipping dozens of half-finished tools, Ravexzero focuses on a few that are reliable, polished and useful every day.
      </p>
      <p>
        The source is public under the <Link href="/legal/license">Ravexzero Community License</Link>, and every release is listed in the <Link href="/insiders/changelog">changelog</Link>.
      </p>

      <H2 id="creator">Creator</H2>
      <div className="mt-4 flex items-center gap-4">
        <Image
        src="https://avatars.githubusercontent.com/u/195974083?v=4"
        alt="José Martinez"
        loading="lazy"
        width={96}
        height={96}
        className="aspect-square w-12 rounded-full" />
        <p className="mt-0!">
          <span className="text-text">José Martinez</span> <span className="text-text-tertiary">@ravexcode</span><br />
          Every line of code, interface and decision is made with long-term quality in mind.
        </p>
      </div>

      <H2 id="contact">Contact</H2>
      <Spec
      rows={[
        ["Email", <a key="e" href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>],
        ["Bugs and ideas", <Link key="s" href="/support">Support</Link>],
        ["Source", <a key="g" href="https://github.com/ravexcode/nexzero" target="_blank" rel="noopener noreferrer">github.com/ravexcode/nexzero</a>],
      ]} />
    </DocsShell>
  );
}
