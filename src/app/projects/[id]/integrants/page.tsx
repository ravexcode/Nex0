//Client side
"use client";

//Next imports
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

//React imports
import { useEffect, useState, useRef } from "react";

//Client imports
import {
  loadIntegrantsPage,
  saveIntegrants,
  applyRoleChange,
  removeTeamMember,
  findUsers,
  canManageTeam,
  toggleRole,
  applyRoleChangeToTeam,
  removeMemberFromTeam,
  type SearchedUser,
} from "@/client/projects/members";
import { toggleOverlay } from "@/client/projects/shared";

//Prebuilt ui imports
import TeamSideBar from "@/components/dashboard/team-sidebar";
import LoadingDashboard from "@/components/screens/loading-screen";
import SnackBar from "@/components/ui/snackbar";
import ConfirmationCard from "@/components/ui/confirmation-card";
import CreatorForm from "@/components/forms/creator-form";
import MainButton from "@/components/ui/buttons/main";

//Icons imports
import { CircleUserIcon, ShieldCheckIcon, ShieldIcon, Trash2Icon, UserPlusIcon, UsersIcon } from "lucide-react";

//Types imports
import type Team from "@/types/team.types";
import type { UserData } from "@/types/user.types";
import type { IntegrantData } from "@/types/team.types";

export default function Page(){
  //NextJS Setup
  const params = useParams();
  const router = useRouter();

  //States handler
  //User data
  const [ user, setUser ] = useState<UserData>();
  //Team data
  const [ team, setTeam ] = useState<Team | null>(null);
  //Form toggler
  const [ formDisabled, setFormDisabled ] = useState<boolean>(false);
  //Searcher value
  const [ searched, setSearched ] = useState<string>("");
  //Found
  const [ found, setFound ] = useState<SearchedUser[]>();
  //Found
  const [ added, setAdded ] = useState<SearchedUser[]>();
  //Searcher status
  const [ searchStatus, setSearchStatus ] = useState<"not-searched" | "not-found" | "searching">("not-searched");

  //Confirmation dialog states
  const [ confirmationOpen, setConfirmationOpen ] = useState<boolean>(false);
  const [ confirmationAction, setConfirmationAction ] = useState<"delete" | "role-change">("delete");
  const [ confirmationMemberId, setConfirmationMemberId ] = useState<string>("");
  const [ confirmationNewRole, setConfirmationNewRole ] = useState<string>("");
  const [ isProcessing, setIsProcessing ] = useState<boolean>(false);

  //Snackbar component
  const snackbar = useRef(null);
  //Form component
  const addIntgForm = useRef(null);

  useEffect(() => {
    async function get() {
      const data = await loadIntegrantsPage(Number(params.id), router, snackbar);

      if(!data) return;

      setUser(data.user);
      setTeam(data.team);

      return;
    }

    get();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save_integrant = async(e: React.FormEvent) => {
    if(!added) return;

    e.preventDefault();
    setFormDisabled(true);

    await saveIntegrants(Number(params.id), added, router, snackbar);

    toggleOverlay(addIntgForm);
    setFound(undefined);
    setAdded(undefined);
    setFormDisabled(false);
  }

  //Change member role
  const changeMemberRole = (memberId: string, currentRole: string) => {
    if(!canManageTeam(team, user?.id)) return;

    // Open confirmation dialog
    setConfirmationMemberId(memberId);
    setConfirmationAction("role-change");
    setConfirmationNewRole(toggleRole(currentRole));
    setConfirmationOpen(true);
  }

  //Confirm role change
  const confirmRoleChange = async() => {
    if(!team) return;

    setIsProcessing(true);

    const success = await applyRoleChange(
      Number(params.id),
      confirmationMemberId,
      confirmationNewRole,
      router,
      snackbar
    );

    if(success) {
      setTeam(applyRoleChangeToTeam(team, confirmationMemberId, confirmationNewRole));
    }

    setConfirmationOpen(false);
    setIsProcessing(false);
  }

  //Delete member from team
  const deleteMember = (memberId: string) => {
    if(!canManageTeam(team, user?.id)) return;

    // Open confirmation dialog
    setConfirmationMemberId(memberId);
    setConfirmationAction("delete");
    setConfirmationOpen(true);
  }

  //Confirm member deletion
  const confirmMemberDeletion = async() => {
    if(!team) return;

    setIsProcessing(true);

    const success = await removeTeamMember(
      Number(params.id),
      confirmationMemberId,
      router,
      snackbar
    );

    if(success) {
      setTeam(removeMemberFromTeam(team, confirmationMemberId));
    }

    setConfirmationOpen(false);
    setIsProcessing(false);
  }

  //User searcher
  const searchUsersHandler = async() => {
    if(!searched || searched.length < 1) return;

    setSearchStatus("searching");

    const users = await findUsers(searched, snackbar);

    if(users.length > 0) {
      setFound(users);
      setSearchStatus("not-searched");
      return;
    }

    setFound(undefined);
    setSearchStatus("not-found");
    return;
  }

  return (
    team && user ? (
      <div
      className="app-shell w-screen h-screen overflow-hidden bg-background text-text">
        <SnackBar
        ref={snackbar} />

        <ConfirmationCard
        isOpen={confirmationOpen}
        title={confirmationAction === "delete" ? "Remove Member" : "Change Member Role"}
        message={
          confirmationAction === "delete"
            ? "Are you sure you want to remove this member from the team?"
            : `Are you sure you want to change this member's role to ${confirmationNewRole}?`
        }
        actionType={confirmationAction}
        memberName={team.integrants.find(int => int.id === confirmationMemberId)?.username || "Unknown"}
        newRole={confirmationAction === "role-change" ? confirmationNewRole : undefined}
        onConfirm={confirmationAction === "delete" ? confirmMemberDeletion : confirmRoleChange}
        onCancel={() => setConfirmationOpen(false)}
        isLoading={isProcessing} />

        {/* Form component */}
        <section
        className="fixed backdrop-blur backdrop-brightness-60 top-0 left-0 w-screen h-screen overflow-x-hidden overflow-y-auto justify-center py-10 z-20 hidden animate-fade-in-up animate-duration-200"
        ref={addIntgForm}
        onClick={() => toggleOverlay(addIntgForm)}>

          <CreatorForm
          action={async(e) => { await save_integrant(e) }}
          title="Add a new teammate"
          actionIsDisabled={formDisabled || !added || added.length < 1}
          hideAction={() => toggleOverlay(addIntgForm)}
          confirmMessage="Request integrant">

            <label
            className="text-sm font-light w-full text-start">
              Search your teammate via email
            </label>
            <input
            type="text"
            onChange={(e) => {
              setSearched(e.target.value);
            }}
            value={searched}
            onKeyDown={(e) => {
              if(e.key === "Enter" && e.ctrlKey && searched) {
                searchUsersHandler();
              }
            }}
            className="w-full text-sm rounded-md bg-surface-hover p-2 mt-1 border border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main duration-150 focus:border-main hover:bg-surface-hover/50 focus:hover:bg-surface-hover"
            placeholder="Crtl + Enter" />

            <label
            className="text-sm font-light w-full text-start mt-3">
              Users found
            </label>
            <section
            className="w-full rounded-md bg-surface-hover/50 py-2 mb-3">
              {
                found && found.length > 0 ? found.map((user, index) =>
                  <button
                  type="button"
                  key={index}
                  className="w-full text-sm p-2 hover:bg-background/20 cursor-pointer text-start"
                  onClick={() => {
                    setAdded(prev => prev ? [
                      ...prev,
                      user
                    ] : [
                      user
                    ]);

                    if(found.length === 1) {
                      setSearchStatus("not-searched");
                    }

                    setFound(prev => prev?.filter((_, found_index) => found_index !== index));
                  }}>
                    <p> { user.display_name } </p>
                    <p
                    className="text-xs font-light opacity-80"> { user.email } </p>
                  </button>
                ) : (
                  <p
                  className="text-sm font-light cursor-default opacity-80 px-2">
                    {
                      searchStatus === "not-searched" ? (
                        "Search a user..."
                      ) : searchStatus === "not-found" ? (
                        "Not found..."
                      ) : (
                        "Searching..."
                      )
                    }
                  </p>
                )
              }
            </section>



            <label
            className="text-sm font-light w-full text-start">
              Integrants to request
            </label>
            <section
            className="w-full rounded-md bg-surface-hover/50 py-2 mb-4">
              {
                added && added.length > 0 ? added.map((user, index) =>
                  <button
                  type="button"
                  key={index}
                  className="w-full text-sm p-2 hover:bg-background/20 cursor-pointer text-start"
                  onClick={() => {
                    setAdded(prev => prev?.filter((_, int_index) => int_index !== index));
                  }}>
                    <p> { user.display_name } </p>
                    <p
                    className="text-xs font-light opacity-80"> { user.email } </p>
                  </button>
                ) : (
                  <p
                  className="text-sm font-light cursor-default opacity-80 px-2">
                    Add a user...
                  </p>
                )
              }
            </section>

          </CreatorForm>

        </section>

        <TeamSideBar
        user={user}
        team={team} />

        <main
        className="w-full h-screen overflow-hidden overflow-y-auto py-5 px-4 md:px-10 bg-background relative flex flex-col justify-start items-start">
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div className="absolute left-1/2 top-1/2 aspect-square block w-200 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.02] blur-3xl" />
          </div>

          {/* Team header section */}
          <section
          className="flex flex-col py-2 w-full justify-center items-start mb-8 relative z-10">
            <h2
            className="text-5xl font-semibold mb-2">
              { team.name } Integrants
            </h2>

            <p
            className="opacity-90">
              Manage project members and their permissions for <span className="font-semibold text-blue-500">{team?.name}</span>
            </p>

            <div
            className="flex gap-3 flex-wrap w-full justify-start items-center mt-5">
              <MainButton
              size="w-50"
              className="flex flex-row justify-center items-center gap-2"
              isDisabled={!canManageTeam(team, user.id)}
              action={() => toggleOverlay(addIntgForm)}>
                <UserPlusIcon
                size={20}
                strokeWidth={2} />
                Add a new integrant
              </MainButton>
            </div>
          </section>

          {/* Integrants section */}
          <section
          className="w-full border border-border bg-surface backdrop-blur-sm rounded-md overflow-hidden shadow-xl relative z-10">
            <header
            className="px-6 py-4 border-b border-border bg-surface flex justify-between items-center">
              <h3
              className="text-xl font-semibold text-white">
                Project integrants: {team.integrants?.length || 0}
              </h3>
            </header>

            <div className="p-6">
              {team.integrants && team.integrants.length > 0 ? (
                <ul className="space-y-1 cursor-default">
                  { team.integrants.map((member: IntegrantData) => (
                    <li
                    key={member.id}
                    className="flex items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-surface-hover">
                      {
                        member.avatar_url ? (
                        <Image
                        src={member.avatar_url}
                        alt={member.username + " profile picture"}
                        width={50}
                        height={50}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                        loading="eager" />
                        ) : (
                          <CircleUserIcon
                          size={30}
                          strokeWidth={1.5}
                          className="shrink-0" />
                        )
                      }
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-text">{member.username}</p>
                        <p className="truncate text-sm text-text-secondary">{member.email}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {member.type === "owner" || member.type === "admin" ? (
                          <>
                            <ShieldCheckIcon
                            size={16}
                            strokeWidth={2}
                            className="text-success" />
                            <span className="text-xs font-semibold uppercase text-success">{member.type === "owner" ? "Owner" : "Admin"}</span>
                          </>
                        ) : (
                          <>
                            <ShieldIcon
                            size={16}
                            strokeWidth={2}
                            className="text-text-secondary" />
                            <span className="text-xs font-semibold uppercase text-text-secondary">Member</span>
                          </>
                        )}
                      </div>

                      {/* Member actions */}
                      {
                        member.id !== user.id ? (
                          <div className="flex justify-end gap-2">
                            <button
                            type="button"
                            onClick={() => changeMemberRole(member.id, member.type || "member")}
                            disabled={!canManageTeam(team, user.id)}
                            className="p-1 rounded-md bg-surface-hover text-text transition-colors duration-200 hover:bg-surface-active hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            title={canManageTeam(team, user.id) ? `Change role to ${member.type === "admin" ? "member" : "admin"}` : "Only admins can change roles"}>
                              <UsersIcon
                              size={16}
                              strokeWidth={2} />
                            </button>

                            <button
                            type="button"
                            onClick={() => deleteMember(member.id)}
                            disabled={!canManageTeam(team, user.id)}
                            className="p-1 rounded-md bg-surface-hover text-text transition-colors duration-200 hover:bg-surface-active hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            title={canManageTeam(team, user.id) ? "Remove member" : "Only admins can remove members"}>
                              <Trash2Icon
                              size={16}
                              strokeWidth={2} />
                            </button>
                          </div>
                        ) : (
                          <span
                          className="shrink-0 pr-2 text-sm text-text-secondary">
                            You
                          </span>
                        )
                      }
                    </li>
                  ))}
                </ul>
              ) : (
                <div
                className="flex flex-col text-text-secondary justify-center items-center py-16">
                  <UsersIcon
                  size={48}
                  strokeWidth={1}
                  className="mb-4 opacity-50" />
                  <p className="text-center text-lg font-medium mb-4">No team members yet</p>
                  <p className="text-center text-sm opacity-70 mb-6 max-w-xs">
                    Invite your first team member to start collaborating on this project
                  </p>
                  <MainButton
                  size="w-auto"
                  className="flex items-center gap-2"
                  action={() => toggleOverlay(addIntgForm)}>
                    <UserPlusIcon
                    size={18}
                    strokeWidth={2} />
                    Invite Member
                  </MainButton>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    ) : (
      <LoadingDashboard />
    )
  )
};
