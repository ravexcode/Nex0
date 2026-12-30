"use client";

import { BotMessageSquareIcon, CircleDotIcon, FolderIcon, ListChecksIcon, PlusIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/dashboard/sidebar";
import { DashboardSkeleton } from "@/components/screens/skeletons";
import SnackBar from "@/components/ui/snackbar";
import ProjectCard from "@/components/dashboard/project-card";
import { UserData } from "@/types/user.types";
import Team, { Ticket } from "@/types/team.types";
import { getUser } from "@/modules/user.module";
import { needsOnboarding } from "@/utils/onboarding";

type OpenIssue = Ticket & { projectId: number; teamName: string };

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserData>();
  const snackbar = useRef(null);

  useEffect(() => {
    async function update() {
      const got = await getUser(router);

      //First-time users with no projects start with the onboarding flow
      if (got && needsOnboarding(got)) {
        router.replace("/get-started");
        return;
      }

      setUser(got!);
    }

    update();
  }, [router]);

  const teams = user?.teams ?? [];

  const openTasks = useMemo(() => {
    return (user?.to_do_list ?? []).flatMap((list, listIndex) =>
      (list.tasks ?? [])
        .filter((task) => !task.isCompleted)
        .map((task) => ({
          title: task.title,
          listTitle: list.title,
          listIndex,
        }))
    );
  }, [user]);

  const openIssues = useMemo(() => {
    const issues: OpenIssue[] = [];
    for (const team of user?.teams ?? []) {
      for (const ticket of team.tickets ?? []) {
        if (!ticket.is_completed) {
          issues.push({ ...ticket, projectId: team.project_id, teamName: team.name });
        }
      }
    }
    return issues;
  }, [user]);

  const recentSessions = useMemo(() => {
    return [...(user?.ai_sessions ?? [])]
      .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
      .slice(0, 4);
  }, [user]);

  const firstName = (user?.name ?? "").split(" ")[0];
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 19) return "Good afternoon";
    return "Good evening";
  })();

  const stats = [
    { label: "Projects", value: teams.length, href: "#projects", icon: FolderIcon },
    { label: "Open tasks", value: openTasks.length, href: "/todo", icon: ListChecksIcon },
    { label: "Open issues", value: openIssues.length, href: "#issues", icon: CircleDotIcon },
  ];

  return (
    // No email yet means the account is still resolving; keep the skeleton (one app shell, not nested).
    !user?.email ? <DashboardSkeleton />
      :
    <div className="app-shell overflow-hidden">
      <SnackBar ref={snackbar} />

      {
        user && user.email ? (
          <>
            <Sidebar user={user} />
            <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto md:h-dvh">
              <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background-secondary/80 px-4 backdrop-blur md:px-6">
                <h1 className="text-sm font-medium text-text">Dashboard</h1>
                <div className="flex items-center gap-2">
                  {user.plan && (
                    <Link
                      href="/settings?section=billing"
                      className="hidden h-7 items-center rounded-md border border-border px-2 text-xs text-text-secondary transition-colors duration-150 hover:border-border-hover hover:text-text sm:inline-flex">
                      {user.plan} plan
                    </Link>
                  )}
                  <Link
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main shadow-card transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    href="/projects/build">
                    <PlusIcon size={16} strokeWidth={2.25} aria-hidden />
                    New project
                  </Link>
                </div>
              </header>

              <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 md:px-6">
                <section className="flex flex-col gap-1">
                  <p className="text-2xl font-semibold tracking-tight text-text">
                    {greeting}{firstName ? `, ${firstName}` : ""}
                  </p>
                  <p className="text-sm text-text-tertiary">
                    Here&apos;s what&apos;s happening across your workspace.
                  </p>
                </section>

                <section aria-label="Overview" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {stats.map((stat) => (
                    <Link
                      key={stat.label}
                      href={stat.href}
                      className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-card transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                      <span className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-text-tertiary">{stat.label}</span>
                        <span className="text-2xl font-semibold tabular-nums tracking-tight text-text">{stat.value}</span>
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background-secondary text-text-tertiary transition-colors duration-150 group-hover:text-main">
                        <stat.icon size={18} strokeWidth={1.75} aria-hidden />
                      </span>
                    </Link>
                  ))}
                </section>

                <section id="projects" className="flex scroll-mt-16 flex-col gap-4">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-sm font-medium text-text">
                      Projects <span className="ml-1 text-text-tertiary tabular-nums">{teams.length}</span>
                    </h2>
                  </div>

                  {
                    teams.length >= 1 ? (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {teams.map((team: Team, index: number) => (
                          <ProjectCard
                            key={team.project_id}
                            id={team.project_id}
                            title={team.name}
                            description={team.description}
                            index={index}
                            status={team.status}
                            tags={team.tags!}
                            members={team.integrants?.length ?? 0}
                            openIssues={(team.tickets ?? []).filter((ticket) => !ticket.is_completed).length}
                            goToTeam={() => { return router.push(`/projects/${team.project_id}`) }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-text-tertiary">
                          <FolderIcon size={20} strokeWidth={1.75} aria-hidden />
                        </span>
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-medium text-text">No projects yet</p>
                          <p className="text-sm text-text-tertiary">Create a project to track issues, boards and schedules.</p>
                        </div>
                        <Link
                          href="/projects/build"
                          className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover">
                          <PlusIcon size={16} strokeWidth={2.25} aria-hidden />
                          New project
                        </Link>
                      </div>
                    )
                  }
                </section>

                <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <Panel title="To do" action={{ href: "/todo", label: "View all" }}>
                    {
                      openTasks.length > 0 ? (
                        <ul className="flex flex-col">
                          {openTasks.slice(0, 6).map((task, index) => (
                            <li key={`${task.listIndex}-${task.title}-${index}`}>
                              <Link
                                href={`/todo/${task.listIndex}`}
                                className={rowClass}>
                                <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-text-tertiary" aria-hidden />
                                <span className="min-w-0 flex-1 truncate text-sm text-text">{task.title}</span>
                                <span className="shrink-0 truncate text-xs text-text-tertiary">{task.listTitle}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <EmptyRow>
                          No open tasks. <Link href="/todo" className="text-link hover:underline">Create a list</Link>
                        </EmptyRow>
                      )
                    }
                  </Panel>

                  <Panel id="issues" title="Open issues">
                    {
                      openIssues.length > 0 ? (
                        <ul className="flex flex-col">
                          {openIssues.slice(0, 6).map((issue, index) => (
                            <li key={`${issue.projectId}-${issue.title}-${index}`}>
                              <Link
                                href={`/projects/${issue.projectId}/tickets`}
                                className={rowClass}>
                                <CircleDotIcon size={15} strokeWidth={2} className="shrink-0 text-amber-400" aria-hidden />
                                <span className="min-w-0 flex-1 truncate text-sm text-text">{issue.title}</span>
                                {issue.importance && (
                                  <span className="shrink-0 rounded border border-border px-1.5 py-0.5 text-[12px] leading-none text-text-tertiary">{issue.importance}</span>
                                )}
                                <span className="hidden shrink-0 truncate text-xs text-text-tertiary sm:inline">{issue.teamName}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <EmptyRow>No open issues across your projects.</EmptyRow>
                      )
                    }
                  </Panel>
                </section>

                <Panel title="Recent chats" action={{ href: "/ai", label: "Open AI" }}>
                  {
                    recentSessions.length > 0 ? (
                      <ul className="grid grid-cols-1 md:grid-cols-2">
                        {recentSessions.map((session) => (
                          <li key={session.id}>
                            <Link
                              href={`/ai/${session.id}`}
                              className={rowClass}>
                              <BotMessageSquareIcon size={15} strokeWidth={1.75} className="shrink-0 text-text-tertiary" aria-hidden />
                              <span className="min-w-0 flex-1 truncate text-sm text-text">{session.title}</span>
                              <span className="shrink-0 truncate font-mono text-xs text-text-tertiary">{session.model}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <EmptyRow>
                        No chats yet. <Link href="/ai" className="text-link hover:underline">Start a conversation</Link>
                      </EmptyRow>
                    )
                  }
                </Panel>
              </div>
            </main>
          </>
        ) : (
          <DashboardSkeleton />
        )
      }
    </div>
  )
}

const rowClass =
  "flex min-h-10 items-center gap-3 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

function Panel(props: { id?: string; title: string; action?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <article id={props.id} className="flex scroll-mt-16 flex-col rounded-xl border border-border bg-surface shadow-card">
      <div className="flex h-11 items-center justify-between gap-3 border-b border-border px-4">
        <h2 className="text-sm font-medium text-text">{props.title}</h2>
        {props.action && (
          <Link
            href={props.action.href}
            className="text-xs text-text-tertiary transition-colors duration-150 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {props.action.label}
          </Link>
        )}
      </div>
      <div className="p-2">{props.children}</div>
    </article>
  );
}

function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className="px-2 py-6 text-center text-sm text-text-tertiary">{children}</p>;
}
