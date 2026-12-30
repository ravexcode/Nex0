import { CalendarDaysIcon, KanbanSquareIcon, TicketIcon, FolderKanbanIcon } from "lucide-react";

import MainButton from "@/components/ui/buttons/main";
import AltButton from "@/components/ui/buttons/alternate";

import { getStatusColor } from "@/client/projects/shared";

import type { AiProjectSpec } from "@/types/ai-project.types";

interface Props {
  spec: AiProjectSpec;
  isCommitting: boolean;
  onCommit: () => void;
  onCancel: () => void;
}

export default function ProjectBuildCard({
  spec,
  isCommitting,
  onCommit,
  onCancel,
}: Props) {
  const { project, kanban, tickets, calendar } = spec;
  const kanbanTotal =
    kanban.todo.length +
    kanban.inprogress.length +
    kanban.done.length +
    kanban.verified.length;

  const stats = [
    { label: "Kanban cards", value: kanbanTotal, Icon: KanbanSquareIcon },
    { label: "Tickets", value: tickets.length, Icon: TicketIcon },
    { label: "Calendar events", value: calendar.length, Icon: CalendarDaysIcon },
  ];

  return (
    <section
      aria-labelledby="ai-build-card-title"
      className="w-full overflow-hidden rounded-xl border border-border-hover bg-surface shadow-raised animate-fade-in-up animate-duration-200">
      <header className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-xs text-text-tertiary">
        <FolderKanbanIcon size={14} strokeWidth={2} aria-hidden />
        Project draft, review before creating
      </header>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <h3 id="ai-build-card-title" className="min-w-0 text-lg font-semibold tracking-tight text-text">
              {project.name}
            </h3>
            <span
              className={
                "mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium text-white " +
                getStatusColor(project.status)
              }>
              {project.status}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-text-secondary">{project.description}</p>

          {project.tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-border bg-surface-hover px-2 py-0.5 text-xs text-text-secondary">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>

        <dl className="grid grid-cols-3 gap-2">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="flex flex-col gap-1 rounded-lg border border-border bg-background-secondary p-3">
              <dt className="flex items-center gap-1.5 text-xs text-text-tertiary">
                <Icon size={13} strokeWidth={2} aria-hidden className="shrink-0" />
                <span className="truncate">{label}</span>
              </dt>
              <dd className="text-xl font-semibold tabular-nums tracking-tight text-text">{value}</dd>
            </div>
          ))}
        </dl>

        {tickets.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-text-tertiary">First tickets</p>
            <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
              {tickets.slice(0, 3).map((ticket) => (
                <li key={ticket.title} className="flex items-center gap-2 px-3 py-2 text-sm text-text">
                  <span className="size-3 shrink-0 rounded-full border border-text-tertiary" aria-hidden />
                  <span className="truncate">{ticket.title}</span>
                </li>
              ))}
              {tickets.length > 3 && (
                <li className="px-3 py-2 text-xs text-text-tertiary">
                  +{tickets.length - 3} more
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AltButton size="w-full sm:w-auto sm:px-4" action={onCancel} isLoading={isCommitting}>
            Discard
          </AltButton>
          <MainButton size="w-full sm:w-auto sm:px-4" action={onCommit} isLoading={isCommitting}>
            Create project
          </MainButton>
        </div>
      </div>
    </section>
  );
}
