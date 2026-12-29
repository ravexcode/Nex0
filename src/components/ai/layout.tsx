import type { UserData } from "@/types/user.types";
import type { ReactNode } from "react";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import AiSidebar from "./sidebar";

interface Props {
  user: UserData;
  children?: ReactNode
  router: AppRouterInstance;
  onNewChat?: () => void;
}

export default function AiLayout(props: Props) {
  return (
    <div
    className="app-shell min-h-screen">
      <AiSidebar
      user={props.user}
      router={props.router}
      onNewChat={props.onNewChat} />

      {props.children}

    </div>
  )
}