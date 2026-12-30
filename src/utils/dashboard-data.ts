import type { AiChatSession } from "@/types/ai.types";
import type Team from "@/types/team.types";
import type { CalendarDate, Ticket } from "@/types/team.types";
import type { UserData } from "@/types/user.types";

export interface OpenIssue {
  ticket: Ticket;
  /** Position in the project's tickets array, which is what the ticket URL uses. */
  index: number;
  projectId: number;
  projectName: string;
}

export interface OpenTask {
  title: string;
  listTitle: string;
  listIndex: number;
}

export interface UpcomingEvent {
  event: CalendarDate;
  date: Date;
  projectId: number;
  projectName: string;
}

const time = (value: string | undefined) => (value ? Date.parse(value) || 0 : 0);

/** Open issues of every project, newest first. Issues without a date go last. */
export function getOpenIssues(teams: Team[]): OpenIssue[] {
  return teams
    .flatMap((team) =>
      (team.tickets ?? []).map((ticket, index) => ({
        ticket,
        index,
        projectId: team.project_id,
        projectName: team.name,
      }))
    )
    .filter((issue) => !issue.ticket.is_completed)
    .sort((a, b) => time(b.ticket.created_at) - time(a.ticket.created_at) || b.index - a.index);
}

export function getOpenTasks(user: UserData): OpenTask[] {
  return (user.to_do_list ?? []).flatMap((list, listIndex) =>
    (list.tasks ?? [])
      .filter((task) => !task.isCompleted)
      .map((task) => ({ title: task.title, listTitle: list.title, listIndex }))
  );
}

export function getRecentChats(user: UserData): AiChatSession[] {
  return [...(user.ai_sessions ?? [])].sort((a, b) => time(b.updated_at) - time(a.updated_at));
}

/** Events from today on, soonest first. Days are local, like on the calendar page. */
export function getUpcomingEvents(teams: Team[], now: Date): UpcomingEvent[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  return teams
    .flatMap((team) =>
      (team.calendar ?? []).map((event) => ({
        event,
        // Stored as JSON, so the date arrives as a string.
        date: new Date(event.date),
        projectId: team.project_id,
        projectName: team.name,
      }))
    )
    .filter(({ date }) => date.getTime() >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
