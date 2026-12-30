//Client side
"use client"

//Next imports
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

//React imports
import { useEffect, useState, useRef } from "react";

//Types imports
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

//Prebuild ui imports
import TeamSidebar from "@/components/dashboard/team-sidebar";
import SnackBar from "@/components/ui/snackbar";
import { ProjectOverviewSkeleton } from "@/components/screens/skeletons";
import BgGradient from "@/components/ui/bg-gradient";
import DashCard from "@/components/dashboard/dash-card";

//Client imports
import { loadOverviewPage } from "@/client/projects/overview";
import { getStatusColor, truncate } from "@/client/projects/shared";

import { CircleDotIcon, CircleUserIcon } from "lucide-react";

export default function TeamPage(){
  //NextJS Setup
  const params = useParams();
  const router = useRouter();

  //States handler
  //User data
  const [ user, setUser ] = useState<UserData>();
  //Team data
  const [ team, setTeam ] = useState<Team>();

  //Snackbar container
  const snackbar = useRef(null);

  //Sets the data
  useEffect(() => {
    async function get() {
      const data = await loadOverviewPage(Number(params.id), router, snackbar);

      if(!data) return;

      setUser(data.user);
      setTeam(data.team);

      return;
    }

    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
      team && user ? (
        <div
        className="app-shell">
          <SnackBar
          ref={snackbar} />
          <TeamSidebar
          user={user}
          team={team} />

          <main
          id="content"
          className="relative flex h-[calc(100dvh-3.5rem)] w-full flex-col items-start justify-start overflow-y-auto bg-background px-4 py-5 md:h-dvh md:px-10">
            <BgGradient />

            {/* Team data section */}
            <section
            className="flex flex-col py-2 w-full justify-center items-start mb-5">
              <h2
              className="mb-2 text-3xl font-semibold tracking-tight md:text-5xl">
                {team.name}
              </h2>

              <p
              className="opacity-70">
                {team.description}
              </p>

              <div
              className="flex gap-2 flex-wrap w-full justify-start items-center mt-5 cursor-default">
                {
                  team.tags && team.tags.length >= 1 && team.tags.map((tag: string, index: number) =>
                    <div
                    key={index}
                    className="text-sm px-4 py-1 rounded-full border border-main/50 bg-main/30 duration-150 hover:bg-main/50">
                      {tag}
                    </div>
                  )
                }
              </div>

              <p
              className="text-sm opacity-80 font-light mt-2">
                Team ID: {team.project_id}
              </p>

              <p
              className="mt-1 flex gap-2 justify-center items-center w-max rounded-full text-sm">
                <span className={"w-1.5 h-1.5 rounded-full block " + getStatusColor(team.status)}></span>
                { team.status }
              </p>
            </section>


            <section
            className="w-full h-full py-5 flex flex-col md:grid md:grid-cols-2 items-center justify-center gap-5">

              { /* Team integrants */ }
              <DashCard
              className="flex flex-col gap-2 items-center justify-start"
              size="w-full h-full">
                <p
                className="text-xl font-medium tracking-wide w-full text-start">
                  {team.name} integrants
                </p>

                <span
                className="my-1 h-px bg-surface-hover rounded-full w-full" />

                {
                  team.integrants && team.integrants.length > 0 && team.integrants.map((int) =>
                    <Link
                    href={`/users/${int.id}`}
                    key={int.id}
                    className="w-full py-2 px-4 text-sm flex justify-start items-center hover:backdrop-brightness-200 rounded-sm duration-150 cursor-pointer"
                    title={"Go to " + int.username + "'s profile" }>
                      {
                        int.avatar_url ? (
                          <Image
                          src={int.avatar_url}
                          alt={int.email + " profile picture"}
                          width={50}
                          height={50}
                          className="rounded-full aspect-square block w-8" />
                        ) : (
                          <CircleUserIcon />
                        )
                      }

                      <div
                      className="flex flex-col items-start justify-center px-4 mr-auto">
                        <p
                        className="text-base font-medium">
                          { truncate(int.username, 20) }
                        </p>
                        <p
                        className="text-text-secondary">
                          { truncate(int.email, 25) }
                        </p>
                      </div>

                      <p
                      className="text-link uppercase font-medium tracking-widest">
                        { int.type ?? "Member" }
                      </p>
                    </Link>
                  )
                }
              </DashCard>

              { /* Team tickets */ }
              <DashCard
              className="flex flex-col gap-2 items-center justify-start"
              size="w-full h-full">
                <p
                className="text-xl font-medium tracking-wide w-full text-start">
                  {team.name} issues
                </p>

                <span
                className="my-1 h-px bg-surface-hover rounded-full w-full" />

                {
                  team.tickets && team.tickets.length > 0 ?
                    team.tickets.map((ticket, i) =>
                      <div
                      key={"Ticket" + i}
                      className="w-full py-2 px-4 rounded-md hover:backdrop-brightness-200">
                        {
                          ticket.title
                        }
                      </div>
                    )
                  :
                    <div
                    className="w-full h-full flex flex-col items-center justify-center text-text-secondary">
                      <CircleDotIcon
                      size={50}
                      strokeWidth={1.5} />
                      <p
                      className="text-2xl font-medium">
                        No issues found!
                      </p>
                      <Link
                      href={`/projects/${params.id}/tickets`}
                      className="duration-150 text-text-secondary hover:text-link hover:underline">
                        Try creating a new one...
                      </Link>
                    </div>
                }
              </DashCard>

            </section>
          </main>
        </div>
      ) : (
        <ProjectOverviewSkeleton />
      )
  )
}
