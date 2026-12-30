//Client side
"use client";

//Next imports
import { useRouter, useParams } from "next/navigation";

//React imports
import { useEffect, useState, useRef } from "react";

//Types imports
import type { UserData } from "@/types/user.types";

//Prebuild ui imports
import TeamSideBar from "@/components/dashboard/team-sidebar";
import SnackBar from "@/components/ui/snackbar";
import { KanbanSkeleton } from "@/components/screens/skeletons";

//Board components imports
import Card from "@components/projects/kanban/card";
import List from "@/components/projects/kanban/list";

//Client imports
import {
  loadKanbanPage,
  moveCard,
  addCard,
  updateCardTitle,
  saveKanban,
  type KanbanList,
} from "@/client/projects/kanban";

//Types imports
import type Team from "@/types/team.types";

export default function KanBanBoard() {
  //Next Setup
  const params = useParams();
  const router = useRouter();

  //States handler
  //User data
  const [ user, setUser ] = useState<UserData>();
  //Team data
  const [ team, setTeam ] = useState<Team>();
  //Saver button status
  const [ isLoading, setIsLoading ] = useState(false);

  //Snackbar container
  const snackbar = useRef(null);

  //Sets the data
  useEffect(() => {
    async function get() {
      const data = await loadKanbanPage(Number(params.id), router, snackbar);

      if(!data) return;

      setUser(data.user);
      setTeam(data.team);

      return;
    }

    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async() => {
    if(!team) return;

    setIsLoading(true);
    await saveKanban(team, router, snackbar);
    setIsLoading(false);
  }

  const renderCards = (list: KanbanList) => {
    if(!team) return null;

    const cards = team.kanban_board[list] || [];

    return [...cards].reverse().map((card, reversedIndex) => {
      const index = cards.length - 1 - reversedIndex;

      return (
        <Card
        content={card}
        sourceList={list}
        onChange={(e) => {
          setTeam(
            prev => prev ? updateCardTitle(prev, list, index, e.target.value) : team
          )
        }}
        key={card.id} />
      )
    });
  }

  return (
    team && user ? (
      <div
      className="h-screen app-shell bg-background overflow-hidden">
        <SnackBar
        ref={snackbar} />

        <TeamSideBar
        user={user}
        team={team} />

        <main
        id="content"
        className="flex h-dvh min-w-0 flex-col overflow-hidden">
          <header
          className="flex items-center justify-between gap-4 border-b border-border p-4">
            <h1
            className="min-w-0 truncate text-2xl font-medium tracking-wide md:text-3xl">
              { team.name } Kanban board
            </h1>

            <button
            type="button"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-md bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover disabled:cursor-wait disabled:opacity-60"
            disabled={isLoading}
            onClick={handleSave}>
              {isLoading ? "Saving…" : "Update"}
            </button>
          </header>

          <section
          className="flex min-h-0 flex-1 overflow-auto 2xl:grid 2xl:grid-cols-4">
            <List type="todo"
            onDrop={(sourceList, id) => {
              setTeam(prev => prev ? moveCard(prev, sourceList, id, "todo") : prev);
            }}>
              <button
              type="button"
              onClick={() => {
                setTeam(
                  prev => prev ? addCard(prev, "todo", user.name) : team
                )
              }}
              className="border border-dashed opacity-80 border-border bg-surface rounded-md w-full p-2">
                + Add a new task
              </button>

              { renderCards("todo") }
            </List>

            <List type="inprogress"
            onDrop={(sourceList, id) => {
              setTeam(prev => prev ? moveCard(prev, sourceList, id, "inprogress") : prev);
            }}>
              { renderCards("inprogress") }
            </List>

            <List type="done"
            onDrop={(sourceList, id) => {
              setTeam(prev => prev ? moveCard(prev, sourceList, id, "done") : prev);
            }}>
              { renderCards("done") }
            </List>

            <List type="verified"
            onDrop={(sourceList, id) => {
              setTeam(prev => prev ? moveCard(prev, sourceList, id, "verified") : prev);
            }}>
              { renderCards("verified") }
            </List>
          </section>
        </main>
      </div>
    ) : (
      <KanbanSkeleton />
    )
  )
}
