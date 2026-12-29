"use client";

import { IconPlus } from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/dashboard/sidebar";
import LoadingDashboard from "@/components/screens/loading-screen";
import SnackBar from "@/components/ui/snackbar";
import ProjectCard from "@/components/dashboard/project-card";
import { UserData } from "@/types/user.types";
import Team, { Ticket } from "@/types/team.types";
import { getUser } from "@/modules/user.module";

type OpenIssue = Ticket & { teamId: number; teamName: string };

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserData>();
  const snackbar = useRef(null);

  useEffect(() => {
    async function update() {
      const got = await getUser(router);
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
          issues.push({ ...ticket, teamId: team.team_id, teamName: team.name });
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

  return (
    !user ? <LoadingDashboard />
      :
    <div className="app-shell overflow-hidden">
      <SnackBar ref={snackbar} />

      {
        user && user.email ? (
          <>
            <Sidebar user={user} />
            <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto px-4 md:h-dvh md:px-8">
              {
                user.plan && (
                  <div className="mt-4 mb-2 flex w-full items-center justify-end">
                    <span className="cursor-default rounded-md border border-border bg-surface-hover px-3 py-1 text-sm text-text">
                      {user.plan}
                    </span>
                  </div>
                )
              }

              <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
                <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-main/10 blur-3xl" />
              </div>

              <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 pt-2 pb-10">
                <header className="flex flex-col gap-3">
                  <h1 className="text-2xl font-semibold tracking-tight text-text">Dashboard</h1>
                  <p className="text-sm text-text-secondary">
                    {teams.length} {teams.length === 1 ? "project" : "projects"}
                    {" · "}
                    {openTasks.length} open {openTasks.length === 1 ? "task" : "tasks"}
                    {" · "}
                    {openIssues.length} open {openIssues.length === 1 ? "issue" : "issues"}
                  </p>
                </header>

                <section className="flex flex-col gap-6">
                  <div className="flex w-full items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight text-text">
                      Projects
                    </h2>

                    <Link
                      className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-stone-100 px-4 py-1.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      href="/projects/build">
                      <IconPlus size={16} stroke={2.5} aria-hidden />
                      Create new
                    </Link>
                  </div>

                  <div className={teams.length > 0 ? "grid grid-cols-1 gap-6 lg:grid-cols-2" : "flex flex-col items-center justify-center"}>
                    {
                      teams.length >= 1 ? teams.map((team: Team, index: number) => (
                        <ProjectCard
                          key={team.team_id}
                          id={team.team_id}
                          title={team.name}
                          description={team.description}
                          index={index}
                          status={team.status}
                          tags={team.tags!}
                          goToTeam={() => { return router.push(`/projects/${team.team_id}`) }}
                        />
                      )) : (
                        <span className="w-full py-10 text-center text-base text-text-secondary">
                          No projects yet. Create a project to get started.
                        </span>
                      )
                    }
                  </div>
                </section>

                <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <article className="flex flex-col rounded-lg border border-border bg-surface p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold tracking-tight text-text">To do</h2>
                      <Link
                        href="/todo"
                        className="text-sm text-text-secondary transition-colors duration-150 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                        View all
                      </Link>
                    </div>
                    {
                      openTasks.length > 0 ? (
                        <ul className="flex flex-col gap-1">
                          {openTasks.slice(0, 6).map((task, index) => (
                            <li key={`${task.listIndex}-${task.title}-${index}`}>
                              <Link
                                href={`/todo/${task.listIndex}`}
                                className="flex min-h-10 flex-col justify-center rounded-md px-2 py-2 transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
                                <span className="text-sm text-text">{task.title}</span>
                                <span className="text-xs text-text-secondary">{task.listTitle}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="py-6 text-sm text-text-secondary">
                          No open tasks. <Link href="/todo" className="text-text underline-offset-2 hover:underline">Create a list</Link>.
                        </p>
                      )
                    }
                  </article>

                  <article className="flex flex-col rounded-lg border border-border bg-surface p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold tracking-tight text-text">Open issues</h2>
                    </div>
                    {
                      openIssues.length > 0 ? (
                        <ul className="flex flex-col gap-1">
                          {openIssues.slice(0, 6).map((issue, index) => (
                            <li key={`${issue.teamId}-${issue.title}-${index}`}>
                              <Link
                                href={`/projects/${issue.teamId}/tickets`}
                                className="flex min-h-10 flex-col justify-center rounded-md px-2 py-2 transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
                                <span className="text-sm text-text">{issue.title}</span>
                                <span className="text-xs text-text-secondary">
                                  {issue.teamName}
                                  {issue.importance ? ` · ${issue.importance}` : ""}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="py-6 text-sm text-text-secondary">
                          No open issues across your projects.
                        </p>
                      )
                    }
                  </article>
                </section>

                <section className="flex flex-col rounded-lg border border-border bg-surface p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold tracking-tight text-text">Recent chats</h2>
                    <Link
                      href="/ai"
                      className="text-sm text-text-secondary transition-colors duration-150 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                      Open AI
                    </Link>
                  </div>
                  {
                    recentSessions.length > 0 ? (
                      <ul className="grid grid-cols-1 gap-1 md:grid-cols-2">
                        {recentSessions.map((session) => (
                          <li key={session.id}>
                            <Link
                              href={`/ai/${session.id}`}
                              className="flex min-h-10 flex-col justify-center rounded-md px-2 py-2 transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
                              <span className="truncate text-sm text-text">{session.title}</span>
                              <span className="text-xs text-text-secondary">{session.model}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="py-6 text-sm text-text-secondary">
                        No chats yet. <Link href="/ai" className="text-text underline-offset-2 hover:underline">Start a conversation</Link>.
                      </p>
                    )
                  }
                </section>
              </div>
            </main>
          </>
        ) : (
          <LoadingDashboard />
        )
      }
    </div>
  )
}
