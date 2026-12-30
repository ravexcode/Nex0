//React imports
import { memo, useEffect } from "react";

//Prebuilt UI imports
import Icon from "./icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";
import { rememberSidebarTeam } from "@/components/layouts/sidebar-cache";

//Types imports
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

//Icons imports
import { AppWindowIcon, BoxesIcon, CalendarIcon, DatabaseIcon, FolderIcon, LayoutDashboardIcon, ListChecksIcon, MousePointer2Icon, NetworkIcon, SettingsIcon, SquareKanbanIcon, UsersIcon } from "lucide-react";
import { GithubIcon } from "@/components/ui/brand-icons";

interface Props {
  user: UserData;
  team: Team;
}

function TeamSideBar({ user, team }: Props) {
  useEffect(() => {
    rememberSidebarTeam(team);
  }, [team]);

  return (
    <SidebarLayout user={user}>
      {(expanded) => (
        <>
          <Icon
          action="/dashboard"
          name="Dashboard"
          isDisplayed={expanded}>
            <LayoutDashboardIcon
            size={18}
            strokeWidth={2}
            aria-hidden />
          </Icon>

          <Icon
          action="/projects"
          name="Projects"
          isDisplayed={expanded}>
            <BoxesIcon
            size={18}
            strokeWidth={2}
            aria-hidden />
          </Icon>

          <SidebarSection label="Personal" expanded={expanded} />

          <Icon
          action="/todo"
          name="To Do lists"
          isDisplayed={expanded} >
            <ListChecksIcon
            size={18}
            strokeWidth={2}
            aria-hidden />
          </Icon>

          <Icon
          action="/ai"
          name="Ravexzero AI"
          isDisplayed={expanded} >
            <MousePointer2Icon
            size={18}
            strokeWidth={2}
            aria-hidden />
          </Icon>

          <SidebarSection label="Project" expanded={expanded} />

          <Icon
          action={`/projects/${team.project_id}`}
          name="Project dashboard"
          isDisplayed={expanded}>
            <AppWindowIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/integrants`}
          name="Integrants"
          isDisplayed={expanded}>
            <UsersIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/tickets`}
          name="Issue Tracking"
          isDisplayed={expanded}>
            <FolderIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/erd`}
          name="Database diagram"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <DatabaseIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/kanban-board`}
          name="Kanban board"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <SquareKanbanIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/calendar`}
          name="Calendar"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <CalendarIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/flowchart`}
          name="Flowchart builder"
          isDisplayed={expanded}>
            <NetworkIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/github`}
          name="GitHub repository"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <GithubIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.project_id}/settings`}
          name="Project settings"
          isDisplayed={expanded}>
            <SettingsIcon
            size={18}
            strokeWidth={2}
            aria-hidden/>
          </Icon>
        </>
      )}
    </SidebarLayout>
  )
}

//Optimization
export default memo(TeamSideBar)
