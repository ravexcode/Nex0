//React imports
import { memo } from "react";

//Prebuilt UI imports
import Icon from "./icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";

//Types imports
import type { UserData } from "@/types/user.types";

//Icons imports
import { BoxesIcon, LayoutDashboardIcon, ListChecksIcon, MousePointer2Icon } from "lucide-react";

interface Props {
  user: UserData;
}

function SideBar({ user }: Props) {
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
        </>
      )}
    </SidebarLayout>
  )
}

//Optimization
export default memo(SideBar)
