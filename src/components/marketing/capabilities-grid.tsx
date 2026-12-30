//Next imports
import Link from "next/link";

//Hooks imports
import { IconPointer, IconCalendar, IconLayoutKanban, IconTable, IconLayoutDashboard, IconTicket, IconChecklist, IconUsers, IconArrowUpRight, IconSitemap, IconBrandGithub, IconLock, IconBrandSlack } from "@tabler/icons-react";

//Shared tile classes
const tileClasses =
  "group flex w-full flex-col items-start justify-start gap-3 bg-background-secondary p-6 transition-colors duration-150 hover:bg-surface";

export interface Capability {
  icon: React.ElementType;
  title: string;
  text: string;
  href?: string;
}

//Product capabilities data
export const capabilities: Capability[] = [
  {
    icon: IconLayoutDashboard,
    title: "Project dashboards",
    text: "Overview your projects, track status and jump back into work.",
  },
  {
    icon: IconTicket,
    title: "Issue tracking",
    text: "Markdown tickets with priorities and assignees, tied to your build.",
    href: "/product",
  },
  {
    icon: IconLayoutKanban,
    title: "Kanban board",
    text: "Drag-and-drop workflow across four stages, from backlog to verified.",
    href: "/product",
  },
  {
    icon: IconTable,
    title: "Database diagrams",
    text: "Design your schema visually and export live SQL or JSON.",
    href: "/product",
  },
  {
    icon: IconCalendar,
    title: "Team calendar",
    text: "Plan sprints and meetings with your whole team.",
    href: "/product",
  },
  {
    icon: IconChecklist,
    title: "To-do lists",
    text: "Personal checklists with autosave, nested tasks and tags.",
    href: "/todo",
  },
  {
    icon: IconPointer,
    title: "NexZero AI",
    text: "Chat with your workflow using OpenAI, Claude or your own models.",
    href: "/ai",
  },
  {
    icon: IconUsers,
    title: "Team management",
    text: "Add members, assign roles and control permissions per project.",
    href: "/product",
  },
  {
    icon: IconSitemap,
    title: "Flowchart builder",
    text: "Map a workflow with start, process, decision and end steps.",
    href: "/product",
  },
  {
    icon: IconBrandGithub,
    title: "GitHub repositories",
    text: "Connect a repository and read its issues from the project.",
    href: "/pricing",
  },
  {
    icon: IconLock,
    title: "Private projects",
    text: "Keep a project off public profiles and closed to new members.",
    href: "/pricing",
  },
  {
    icon: IconBrandSlack,
    title: "Slack updates",
    text: "Connect a channel and send a project update from settings.",
    href: "/pricing",
  },
];

export default function CapabilitiesGrid() {
  return (
    <div
    className="mt-12 grid w-full grid-cols-1 items-stretch gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4 timeline-view-y animate-fade-in-up animate-range-[entry_0%_cover_30%]">
      {
        capabilities.map((capability) => {
          const content = (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary shadow-card transition-colors duration-150 group-hover:text-main">
                <capability.icon
                size={18}
                stroke={1.75}
                aria-hidden />
              </span>

              <p
              className="text-base font-medium text-text">
                {capability.title}
              </p>

              <p
              className="text-sm leading-relaxed text-text-tertiary">
                {capability.text}
              </p>

              {
                capability.href && (
                  <span
                  className="mt-auto flex items-center gap-1 text-sm font-medium text-link opacity-0 -translate-x-1 transition-[opacity,translate] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                    Learn more
                    <IconArrowUpRight
                    size={16}
                    stroke={2} />
                  </span>
                )
              }
            </>
          );

          return capability.href ? (
            <Link
            key={capability.title}
            href={capability.href}
            className={tileClasses}>
              {content}
            </Link>
          ) : (
            <div
            key={capability.title}
            className={tileClasses}>
              {content}
            </div>
          );
        })
      }
    </div>
  )
}
