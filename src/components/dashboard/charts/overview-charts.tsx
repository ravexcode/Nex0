import Link from "next/link";

import BarList, { type BarItem } from "@/components/dashboard/charts/bar-list";
import ChartCard from "@/components/dashboard/charts/chart-card";
import type Team from "@/types/team.types";
import type { Status } from "@/types/team.types";
import type { ToDoList } from "@/types/user.types";
import type { OpenIssue } from "@/utils/dashboard-data";
import { statusDot } from "@/utils/project-status";

const PRIORITIES = ["High", "Medium", "Low"] as const;
const STATUSES: Status[] = ["Backlog", "Planning", "In progress", "On Hold", "Done"];
const MAX_LISTS = 5;

const linkClass = "text-link underline underline-offset-2 hover:no-underline";

/** Counts per name in a fixed order. Bars are relative to the longest one. */
function countBars(names: readonly string[], values: string[], other: string): BarItem[] {
  const counts = names.map((name) => ({ name, value: values.filter((value) => value === name).length }));
  const rest = values.filter((value) => !names.includes(value)).length;
  if (rest > 0) counts.push({ name: other, value: rest });

  const max = Math.max(1, ...counts.map((count) => count.value));
  return counts.map(({ name, value }) => ({ key: name, label: name, value, max }));
}

function PriorityChart({ issues }: { issues: OpenIssue[] }) {
  const items = countBars(PRIORITIES, issues.map((issue) => issue.ticket.importance), "Not set");

  return (
    <ChartCard
      title="Open issues by priority"
      summary={`${issues.length} open`}
      empty={issues.length === 0 && "No open issues."}>
      <BarList items={items} />
    </ChartCard>
  );
}

function StatusChart({ teams }: { teams: Team[] }) {
  const items = countBars(STATUSES, teams.map((team) => team.status), "Not set")
    .map((item) => ({ ...item, dot: statusDot(item.key) }));

  return (
    <ChartCard
      title="Projects by status"
      summary={`${teams.length} total`}
      empty={teams.length === 0 && (
        <span>No projects yet. <Link href="/projects/build" className={linkClass}>Create one</Link></span>
      )}>
      <BarList items={items} />
    </ChartCard>
  );
}

function TasksChart({ lists }: { lists: ToDoList[] }) {
  const progress = lists.flatMap((list, index) => {
    const tasks = list.tasks ?? [];
    if (tasks.length === 0) return [];
    const done = tasks.filter((task) => task.isCompleted).length;
    return [{ key: String(index), label: list.title, value: done, max: tasks.length, valueText: `${done} of ${tasks.length}` }];
  });
  const done = progress.reduce((sum, list) => sum + list.value, 0);
  const total = progress.reduce((sum, list) => sum + list.max, 0);
  const hidden = progress.length - MAX_LISTS;

  return (
    <ChartCard
      title="Completed tasks by list"
      summary={`${done} of ${total} done`}
      empty={total === 0 && (
        <span>No tasks yet. <Link href="/todo" className={linkClass}>Open to-do lists</Link></span>
      )}>
      <BarList items={progress.slice(0, MAX_LISTS)} showTrack />
      {hidden > 0 && (
        <Link href="/todo" className="text-xs text-text-tertiary transition-colors duration-150 hover:text-text">
          {hidden} more {hidden === 1 ? "list" : "lists"}
        </Link>
      )}
    </ChartCard>
  );
}

interface Props {
  teams: Team[];
  issues: OpenIssue[];
  lists: ToDoList[];
}

export default function OverviewCharts({ teams, issues, lists }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @4xl:grid-cols-3">
      <PriorityChart issues={issues} />
      <StatusChart teams={teams} />
      <TasksChart lists={lists} />
    </div>
  );
}
