//React imports
import { memo } from "react";

//Prebuilt UI imports
import Icon from "./icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";

//Types imports
import type { UserData } from "@/types/user.types";

//Icons imports
import {
  IconChecklist,
  IconLayoutDashboard,
  IconPointer,
} from "@tabler/icons-react";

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
        </>
      )}
    </SidebarLayout>
  )
}

//Optimization
export default memo(SideBar)
