//Client side
"use client";

//Table icons imports
import {
  IconPlus,
  IconReload
} from "@tabler/icons-react";

//React imports
import { useEffect, useState, useRef } from "react";

//Components imports
import Sidebar from "@/components/dashboard/sidebar";
import LoadingDashboard from "@/components/screens/loading-screen";
import SnackBar from "@/components/ui/snackbar";
import ProjectCard from "@/components/dashboard/project-card";

//Types imports
import { UserData } from "@/types/user.types";
import Team from "@/types/team.types";

//Next imports
import { useRouter } from "next/navigation";

//Modules imports
import { getUser } from "@/modules/user.module";
import Link from "next/link";

export default function Dashboard(){
  //Next setup
  const router = useRouter();

  //State values
  //User data
  const [ user, setUser ] = useState<UserData>();
  //Is reloading button
  const [ isReloading, setIsReloading ] = useState<boolean>(false);
  //Snackbar container
  const snackbar = useRef(null);

  //Gets user data
  useEffect(() => {
    async function update() {
      const got = await getUser(router);

      setUser(got!);
    }

    update();
    
    //Returns success
    return;
  }, [router]);

  return (
    !user ? <LoadingDashboard />
      :
    <div className="app-shell overflow-hidden">
      {/* Layout sections */}
      <SnackBar
      ref={snackbar} />

      {/* Main container */}
      {
        user && user.email ? (
          <>
            <Sidebar
            user={user} />
            <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto px-4 md:h-dvh md:px-8">
              {
                user.plan && (
                  <div
                  className="flex justify-end items-center w-full my-5">
                    <span
                    className="cursor-default rounded-md border border-border bg-surface-hover px-3 py-1 text-sm text-text">
                      { user.plan }
                    </span>
                  </div>
                )
              }

              <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
                <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-main/10 blur-3xl" />
              </div>

              <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-10">
                
                <header className="flex h-max">
                  <div
                  className="flex flex-col justify-center items-between gap-2 w-full">
                    <h1 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
                    Welcome back, {user.name}
                    </h1>
                    <p className="text-sm text-text-secondary md:text-base">
                      Here are your recent projects
                    </p>
                  </div>

                  <button
                  className="my-auto flex h-max min-h-10 w-max cursor-pointer items-center gap-2 rounded-md border border-border px-4 py-2 text-sm text-text transition-colors duration-150 hover:border-border-hover hover:bg-white/8 disabled:cursor-wait disabled:opacity-60"
                  disabled={isReloading}
                  aria-busy={isReloading || undefined}
                  onClick={ async() => {
                    setIsReloading(true);

                    await getUser(router);
                    setIsReloading(false);
                  }}>
                    <IconReload
                    size={20}
                    stroke={2}
                    aria-hidden />

                    {isReloading && (
                      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-text/30 border-t-text" aria-hidden />
                    )}
                    Refresh
                  </button>
                </header>
                
                <section className="flex flex-col gap-6">
                  
                  <div className="flex w-full items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight text-text">
                      Projects
                    </h2>

                    <Link
                    className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-stone-100 px-4 py-1.5 text-sm font-medium text-background transition-colors duration-150 hover:bg-white"
                    href="/projects/build">
                      <IconPlus
                      size={16}
                      stroke={2.5}
                      aria-hidden />
                      Create new
                    </Link>
                  </div>

                  <div className={user.teams && user.teams.length > 0 ? "grid grid-cols-1 lg:grid-cols-2 gap-6" : "flex flex-col justify-center items-center"}>
                    {
                      user.teams && user.teams.length >= 1 ? user.teams.map((team : Team, index: number) => (
                        <ProjectCard
                        key={ index }
                        id={ team.team_id }
                        title={ team.name }
                        description={ team.description }
                        index={ index }
                        status={team.status}
                        tags={ team.tags! }
                        goToTeam={() => { return router.push(`/projects/${team.team_id}`) }}/>
                      )) : (
                        <span
                        className="w-full py-10 text-center text-base text-text-secondary">No projects yet. Create a project to get started.</span>
                      )
                    }
                  </div>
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