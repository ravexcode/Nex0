"use client";

import Image from "next/image";
import { LayoutDashboardIcon, ListChecksIcon, MousePointer2Icon, NetworkIcon, SquareKanbanIcon, TicketIcon } from "lucide-react";
import { GithubIcon } from "@/components/ui/brand-icons";
import type { Views } from "./main";

export const ITEMS: Array<{ id: Views; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean }> }> = [
  { id: "dashboard", label: "Projects", icon: LayoutDashboardIcon },
  { id: "issues", label: "Issues", icon: TicketIcon },
  { id: "todo", label: "To-do", icon: ListChecksIcon },
  { id: "kanban", label: "Kanban", icon: SquareKanbanIcon },
  { id: "flowchart", label: "Flowchart", icon: NetworkIcon },
  { id: "github", label: "GitHub", icon: GithubIcon },
  { id: "ai", label: "AI", icon: MousePointer2Icon },
];

export default function MiniDashboardSidebar({
  view,
  highlight = null,
  projectName,
  onChange,
}: {
  view: Views;
  highlight?: Views | null;
  projectName: string;
  onChange: (view: Views) => void;
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-sidebar lg:w-52 lg:border-r lg:border-b-0">
      <div className="hidden items-center gap-2 px-3 py-3 lg:flex">
        <Image src="/logos/logo.svg" alt="" width={20} height={20} className="h-5 w-5" />
        <span className="text-sm font-medium">Ravexzero</span>
      </div>
      <p className="hidden px-3 pb-2 text-xs text-text-secondary lg:block">{projectName}</p>
      <nav aria-label="Workspace views" className="flex flex-wrap gap-1 p-2 lg:flex-col lg:flex-nowrap">
        {ITEMS.map((item) => {
          const active = view === item.id;
          const spotlight = highlight === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(item.id)}
              className={"relative flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm transition-[color,background-color,box-shadow] duration-300 " + (active ? "border-border bg-sidebar-active text-text" : "border-transparent text-text-secondary hover:bg-sidebar-hover hover:text-text") + (spotlight ? " ring-2 ring-white/70 shadow-[0_0_24px_rgb(255_255_255_/_0.25)]" : "")}>
              {spotlight && (
                <span className="pointer-events-none absolute -inset-1 animate-ping rounded-lg border border-white/40 [animation-duration:1.6s]" aria-hidden />
              )}
              <item.icon size={16} strokeWidth={2} aria-hidden />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
