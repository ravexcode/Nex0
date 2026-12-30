//Client side
"use client";

//React imports
import { useEffect, useRef, useState } from "react";

//Next imports
import { useParams, useRouter } from "next/navigation";

//Prebuild UI imports
import SnackBar from "@/components/ui/snackbar";
import { TicketsSkeleton } from "@/components/screens/skeletons";
import { usePublishSidebar } from "@/components/layouts/app-frame";
import MainButton from "@/components/ui/buttons/main";
import BgGradient from "@/components/ui/bg-gradient";
import TicketCard from "@/components/projects/ticket-card";
import { SampleTicketCards } from "@/components/ui/sample-previews";

//Types imports
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

//Client imports
import { loadTicketsPage } from "@/client/projects/tickets";

export default function TicketsTeamPage(){
  //NextJS Setup
  const params = useParams();
  const router = useRouter();

  //States handler
  //User data
  const [ user, setUser ] = useState<UserData>();
  //Team data
  const [ team, setTeam ] = useState<Team>();
  usePublishSidebar(user, team);

  //Ref Objects
  //Snackbar data
  const snackbar = useRef(null);

  useEffect(() => {
    async function fetchData() {
      const data = await loadTicketsPage(Number(params.id), router, snackbar);

      if(!data) return;

      setUser(data.user);
      setTeam(data.team);

      return;
    }

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    team && user ? (
      <>
        <SnackBar
        ref={snackbar} />

        <div
        className="page-enter grid grid-rows-[auto_1fr] relative h-max md:h-auto overflow-auto">
          <BgGradient />

          <header
          className="text-2xl h-max py-4 px-8 flex justify-between items-center">
            <div
            className="flex gap-2 justify-center items-center">
              <p> { team.name } Tickets </p>
            </div>

            <MainButton
            action={() => router.push(`/projects/${params.id}/tickets/create`)}
            size="w-35">
              Create new +
            </MainButton>
          </header>

          <main
          className="flex flex-col items-center justify-center w-full">
            {/* Tickets cards */}
            {
              team.tickets && team.tickets.length > 0 ?
              (
                <section
                className="gap-5 grid grid-rows md:grid-cols-2 xl:grid-cols-3 h-full p-10 w-full">
                  {
                    team.tickets.map((ticket, index) =>
                      <TicketCard
                      content={ticket}
                      userId={user.id}
                      index={index}
                      projectId={params.id}
                      router={router}
                      key={index}/>
                    )
                  }
                </section>
              ) : (
                <div
                className="flex flex-col text-text justify-start items-center py-10 w-full z-2 h-full">
                  <div className="mt-10 w-full max-w-120">
                    <SampleTicketCards />
                  </div>

                  <p
                  className="font-medium tracking-wide mt-3 text-2xl">
                    Track the project issues
                  </p>
                  <p
                  className="opacity-80 w-130 text-center mt-1">
                    Start tracking project issues using Issue tracker provided by Ravexzero creating a new issue and setting it for your teammates
                  </p>
                </div>
              )
            }
          </main>
        </div>

      </>
    ) : (
      <TicketsSkeleton />
    )
  )
}
