//React imports
import { memo } from "react";

//Prebuilt UI imports
import Icon from "./icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";

//Types imports
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

//Icons imports
import {
  IconAppWindow,
  IconCalendar,
  IconChecklist,
  IconDatabase,
  IconFolder,
  IconLayoutDashboard,
  IconBrandGithub,
  IconSitemap,
  IconLayoutKanban,
  IconPointer,
  IconSettings,
  IconUsers
} from "@tabler/icons-react";

interface Props {
  user: UserData;
  team: Team;
}

function TeamSideBar({ user, team }: Props) {
  return (
    <SidebarLayout user={user}>
      {(expanded) => (
        <>
          <Icon
          action="/dashboard"
          name="Dashboard"
          isDisplayed={expanded}>
            <IconLayoutDashboard
            size={18}
            stroke={2}
            aria-hidden />
          </Icon>

          <SidebarSection label="Personal" expanded={expanded} />

          <Icon
          action="/todo"
          name="To Do lists"
          isDisplayed={expanded} >
            <IconChecklist
            size={18}
            stroke={2}
            aria-hidden />
          </Icon>

          <Icon
          action="/ai"
          name="NexZero AI"
          isDisplayed={expanded} >
            <IconPointer
            size={18}
            stroke={2}
            aria-hidden />
          </Icon>

          <SidebarSection label="Project" expanded={expanded} />

          <Icon
          action={`/projects/${team.team_id}`}
          name="Project dashboard"
          isDisplayed={expanded}>
            <IconAppWindow
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/integrants`}
          name="Integrants"
          isDisplayed={expanded}>
            <IconUsers
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/tickets`}
          name="Issue Tracking"
          isDisplayed={expanded}>
            <IconFolder
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/erd`}
          name="Database diagram"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <IconDatabase
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/kanban-board`}
          name="Kanban board"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <IconLayoutKanban
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/calendar`}
          name="Calendar"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <IconCalendar
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/flowchart`}
          name="Flowchart builder"
          isDisplayed={expanded}>
            <IconSitemap
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/github`}
          name="GitHub repository"
          isDisplayed={expanded}
          disabled={ user.plan === "Free" }>
            <IconBrandGithub
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>

          <Icon
          action={`/projects/${team.team_id}/settings`}
          name="Project settings"
          isDisplayed={expanded}>
            <IconSettings
            size={18}
            stroke={2}
            aria-hidden/>
          </Icon>
        </>
      )}
    </SidebarLayout>
  )
}

//Optimization
export default memo(TeamSideBar)
