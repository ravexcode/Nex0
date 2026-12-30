"use client";

import { FolderIcon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { usePublishSidebar } from "@/components/layouts/app-frame";
import { ProjectsSkeleton } from "@/components/screens/skeletons";
import ProjectCard from "@/components/dashboard/project-card";
import type { UserData } from "@/types/user.types";
import { getUser } from "@/modules/user.module";

export default function ProjectsScreen() {
  const router = useRouter();
  const [user, setUser] = useState<UserData>();
  usePublishSidebar(user);

  useEffect(() => {
    async function update() {
      const got = await getUser(router);
      setUser(got!);
    }

    update();
  }, [router]);

  // No email yet means the account is still resolving; keep the skeleton.
  if (!user?.email) return <ProjectsSkeleton />;

  const teams = user.teams ?? [];

  return (
    <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto md:h-dvh">
      <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background-secondary/80 px-4 backdrop-blur md:px-6">
        <h1 className="text-sm font-medium text-text">
          Projects <span className="ml-1 text-text-tertiary tabular-nums">{teams.length}</span>
        </h1>
        <Link
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main shadow-card transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          href="/projects/build">
          <PlusIcon size={16} strokeWidth={2.25} aria-hidden />
          New project
        </Link>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-8 md:px-6">
        {
          teams.length >= 1 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {teams.map((team, index) => (
                <ProjectCard
                  key={team.project_id}
                  id={team.project_id}
                  title={team.name}
                  description={team.description}
                  image={team.image_url}
                  index={index}
                  status={team.status}
                  tags={team.tags!}
                  members={team.integrants?.length ?? 0}
                  openIssues={(team.tickets ?? []).filter((ticket) => !ticket.is_completed).length}
                  goToTeam={() => router.push(`/projects/${team.project_id}`)}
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
      </div>
    </main>
  );
}
