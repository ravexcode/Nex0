import Link from "next/link";
import {
  BotMessageSquareIcon,
  CalendarIcon,
  CircleDotIcon,
  FolderIcon,
  FolderPlusIcon,
  ListChecksIcon,
  SettingsIcon,
} from "lucide-react";

import {
  inlineLinkClass,
  metaClass,
  rowLimit,
  RowTitle,
  WidgetEmpty,
  WidgetList,
  WidgetRow,
} from "@/components/dashboard/widgets/widget-parts";
import RemoteImage from "@/components/ui/remote-image";
import type { WidgetSize, WidgetType } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";
import { getOpenIssues, getOpenTasks, getRecentChats, getUpcomingEvents } from "@/utils/dashboard-data";
import { planAtLeast } from "@/utils/plans";
import { statusDot } from "@/utils/project-status";

interface ContentProps {
  user: UserData;
  size: WidgetSize;
}

function IssuesWidget({ user, size }: ContentProps) {
  const issues = getOpenIssues(user.teams ?? []).slice(0, rowLimit(size));
  if (issues.length === 0) return <WidgetEmpty>No open issues across your projects.</WidgetEmpty>;

  return (
    <WidgetList>
      {issues.map(({ ticket, index, projectId, projectName }) => (
        <WidgetRow key={`${projectId}-${index}`} href={`/projects/${projectId}/tickets/${index}`}>
          <CircleDotIcon size={15} strokeWidth={2} className="shrink-0 text-amber-400" aria-hidden />
          <RowTitle>{ticket.title}</RowTitle>
          {ticket.importance && (
            <span className="shrink-0 rounded border border-border px-1.5 py-0.5 text-xs leading-none text-text-tertiary">
              {ticket.importance}
            </span>
          )}
          <span className={metaClass}>{projectName}</span>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

function ProjectsWidget({ user, size }: ContentProps) {
  const teams = (user.teams ?? []).slice(0, rowLimit(size));
  if (teams.length === 0) {
    return (
      <WidgetEmpty>
        No projects yet. <Link href="/projects/build" className={inlineLinkClass}>Create one</Link>
      </WidgetEmpty>
    );
  }

  return (
    <WidgetList>
      {teams.map((team) => (
        <WidgetRow key={team.project_id} href={`/projects/${team.project_id}`}>
          <RemoteImage
            src={team.image_url}
            alt=""
            size={24}
            className="size-6 shrink-0 rounded-md border border-border bg-background-secondary object-contain"
          />
          <RowTitle>{team.name}</RowTitle>
          <span className="flex shrink-0 items-center gap-2 text-xs text-text-tertiary">
            <span className={`size-2 rounded-full ${statusDot(team.status)}`} aria-hidden />
            {team.status}
          </span>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

function TasksWidget({ user, size }: ContentProps) {
  const tasks = getOpenTasks(user).slice(0, rowLimit(size));
  if (tasks.length === 0) {
    return (
      <WidgetEmpty>
        No open tasks. <Link href="/todo" className={inlineLinkClass}>Open to-do lists</Link>
      </WidgetEmpty>
    );
  }

  return (
    <WidgetList>
      {tasks.map((task, index) => (
        <WidgetRow key={index} href={`/todo/${task.listIndex}`}>
          <span className="size-3.5 shrink-0 rounded-full border border-text-tertiary" aria-hidden />
          <RowTitle>{task.title}</RowTitle>
          <span className={metaClass}>{task.listTitle}</span>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

function ChatsWidget({ user, size }: ContentProps) {
  const chats = getRecentChats(user).slice(0, rowLimit(size));
  if (chats.length === 0) {
    return (
      <WidgetEmpty>
        No chats yet. <Link href="/ai" className={inlineLinkClass}>Start a conversation</Link>
      </WidgetEmpty>
    );
  }

  return (
    <WidgetList>
      {chats.map((chat) => (
        <WidgetRow key={chat.id} href={`/ai/${chat.id}`}>
          <BotMessageSquareIcon size={15} strokeWidth={1.75} className="shrink-0 text-text-tertiary" aria-hidden />
          <RowTitle>{chat.title}</RowTitle>
          <span className={`font-mono ${metaClass}`}>{chat.model}</span>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

function EventsWidget({ user, size }: ContentProps) {
  // The project sidebar disables the calendar on Free, so don't link into it.
  if (!planAtLeast(user.plan, "plus")) {
    return (
      <WidgetEmpty>
        The calendar is part of the Plus plan. <Link href="/pricing" className={inlineLinkClass}>See plans</Link>
      </WidgetEmpty>
    );
  }

  const now = new Date();
  const events = getUpcomingEvents(user.teams ?? [], now).slice(0, rowLimit(size));
  if (events.length === 0) return <WidgetEmpty>No upcoming events in your projects.</WidgetEmpty>;

  return (
    <WidgetList>
      {events.map(({ event, date, projectId, projectName }, index) => (
        <WidgetRow key={index} href={`/projects/${projectId}/calendar`}>
          <CalendarIcon size={15} strokeWidth={1.75} className="shrink-0 text-text-tertiary" aria-hidden />
          <time dateTime={date.toISOString()} className="shrink-0 text-xs text-text-secondary">
            {date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
            })}
          </time>
          <RowTitle>{event.title}</RowTitle>
          <span className={metaClass}>{projectName}</span>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

const SHORTCUTS = [
  { href: "/projects/build", label: "New project", icon: FolderPlusIcon },
  { href: "/projects", label: "All projects", icon: FolderIcon },
  { href: "/todo", label: "To-do lists", icon: ListChecksIcon },
  { href: "/ai", label: "AI chat", icon: BotMessageSquareIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

function ShortcutsWidget() {
  return (
    <WidgetList>
      {SHORTCUTS.map(({ href, label, icon: Icon }) => (
        <WidgetRow key={href} href={href}>
          <Icon size={15} strokeWidth={1.75} className="shrink-0 text-text-tertiary" aria-hidden />
          <RowTitle>{label}</RowTitle>
        </WidgetRow>
      ))}
    </WidgetList>
  );
}

interface WidgetInfo {
  title: string;
  action?: { href: string; label: string };
  Content: (props: ContentProps) => React.ReactNode;
}

export const WIDGETS: Record<WidgetType, WidgetInfo> = {
  issues: { title: "Latest issues", Content: IssuesWidget },
  projects: { title: "Projects", action: { href: "/projects", label: "View all" }, Content: ProjectsWidget },
  tasks: { title: "To do", action: { href: "/todo", label: "View all" }, Content: TasksWidget },
  chats: { title: "Recent chats", action: { href: "/ai", label: "Open AI" }, Content: ChatsWidget },
  events: { title: "Upcoming events", Content: EventsWidget },
  shortcuts: { title: "Shortcuts", Content: ShortcutsWidget },
};
