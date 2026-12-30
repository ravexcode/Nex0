import Link from "next/link";
import { CircleDotIcon, FolderIcon, ListChecksIcon } from "lucide-react";

import OverviewCharts from "@/components/dashboard/charts/overview-charts";
import type { UserData } from "@/types/user.types";
import { getOpenIssues, getOpenTasks } from "@/utils/dashboard-data";

/** Numbers and charts about the whole workspace. */
export default function Overview({ user }: { user: UserData }) {
  const teams = user.teams ?? [];
  const issues = getOpenIssues(teams);
  const openTasks = getOpenTasks(user).length;

  const stats = [
    { label: "Projects", value: teams.length, href: "/projects", icon: FolderIcon },
    { label: "Open tasks", value: openTasks, href: "/todo", icon: ListChecksIcon },
    {
      label: "Open issues",
      value: issues.length,
      // There is no page with the issues of every project; the project cards show their counts.
      href: teams.length === 1 ? `/projects/${teams[0].project_id}/tickets` : "/projects",
      icon: CircleDotIcon,
    },
  ];

  return (
    <section aria-label="Overview" className="@container flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 @lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-card transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            <span className="flex flex-col gap-1">
              <span className="text-xs font-medium text-text-tertiary">{stat.label}</span>
              <span className="text-2xl font-semibold tracking-tight text-text">{stat.value}</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background-secondary text-text-tertiary transition-colors duration-150 group-hover:text-main">
              <stat.icon size={18} strokeWidth={1.75} aria-hidden />
            </span>
          </Link>
        ))}
      </div>

      <OverviewCharts teams={teams} issues={issues} lists={user.to_do_list ?? []} />
    </section>
  );
}
