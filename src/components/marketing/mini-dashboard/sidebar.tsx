"use client";

import Image from "next/image";
import {
  IconBrandGithub,
  IconChecklist,
  IconLayoutDashboard,
  IconLayoutKanban,
  IconSitemap,
  IconPointer,
  IconTicket,
} from "@tabler/icons-react";
import type { Views } from "./main";

const ITEMS: Array<{ id: Views; label: string; icon: typeof IconLayoutDashboard }> = [
  { id: "dashboard", label: "Projects", icon: IconLayoutDashboard },
  { id: "issues", label: "Issues", icon: IconTicket },
  { id: "todo", label: "To-do", icon: IconChecklist },
  { id: "kanban", label: "Kanban", icon: IconLayoutKanban },
  { id: "flowchart", label: "Flowchart", icon: IconSitemap },
  { id: "github", label: "GitHub", icon: IconBrandGithub },
  { id: "ai", label: "AI", icon: IconPointer },
];

export default function MiniDashboardSidebar({
  view,
  projectName,
  onChange,
}: {
  view: Views;
  projectName: string;
  onChange: (view: Views) => void;
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-sidebar lg:w-52 lg:border-r lg:border-b-0">
      <div className="hidden items-center gap-2 px-3 py-3 lg:flex">
        <Image src="/logos/logo.svg" alt="" width={20} height={20} className="h-5 w-5" />
        <span className="text-sm font-medium">NexZero</span>
      </div>
      <p className="hidden px-3 pb-2 text-xs text-text-secondary lg:block">{projectName}</p>
      <nav aria-label="Workspace views" className="flex flex-wrap gap-1 p-2 lg:flex-col lg:flex-nowrap">
        {ITEMS.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(item.id)}
              className={"flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm " + (active ? "border-border bg-sidebar-active text-text" : "border-transparent text-text-secondary hover:bg-sidebar-hover hover:text-text")}>
              <item.icon size={16} stroke={2} aria-hidden />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
