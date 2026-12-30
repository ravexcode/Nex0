"use client";

import { useRef } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserData } from "@/types/user.types";
import { BotMessageSquareIcon, LayoutDashboardIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import Icon from "../dashboard/icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";
import { deleteSession } from "@/modules/ai.session.module";
import { getUser } from "@/modules/user.module";
import SnackBar from "@/components/ui/snackbar";

interface Props {
  user: UserData;
  router: AppRouterInstance;
  onNewChat?: () => void;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

export default function AiSidebar(props: Props) {
  const router = props.router;
  const pathname = usePathname();
  const snackbarRef = useRef(null);

  const handleDeleteSession = async (sessionId: string) => {
    const success = await deleteSession(router, sessionId, snackbarRef);
    if (success) {
      const refreshed = await getUser(router);
      if (refreshed && pathname === `/ai/${sessionId}`) {
        if (props.onNewChat) {
          props.onNewChat();
        } else {
          router.push("/ai");
        }
      }
    }
  };

  const handleNewChat = () => {
    if (props.onNewChat) {
      props.onNewChat();
    } else {
      router.push("/ai");
    }
  };

  const newChatActive = pathname === "/ai";
  const sessions = props.user.ai_sessions ?? [];

  return (
    <>
      <SnackBar ref={snackbarRef} />
      <SidebarLayout user={props.user}>
        {(expanded) => (
          <>
            <Icon action="/dashboard" name="Dashboard" isDisplayed={expanded}>
              <LayoutDashboardIcon size={18} strokeWidth={2} aria-hidden />
            </Icon>

            <SidebarSection label="Chats" expanded={expanded} />

            <button
              type="button"
              onClick={handleNewChat}
              aria-current={newChatActive ? "page" : undefined}
              aria-label="New chat"
              title="New chat"
              className={
                "group flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150 md:h-8 " + focusRing + " " +
                (expanded ? "w-full justify-start " : "w-9 justify-center md:w-full ") +
                (newChatActive
                  ? "bg-sidebar-active text-text"
                  : "text-text-secondary hover:bg-sidebar-hover hover:text-text")
              }>
              <PlusIcon size={16} strokeWidth={2} aria-hidden className={newChatActive ? "text-text" : "text-text-tertiary group-hover:text-text-secondary"} />
              {expanded && <span>New chat</span>}
            </button>

            {sessions.map((session) => {
              const isActive = pathname === `/ai/${session.id}`;

              return (
                <div
                  key={session.id}
                  className={
                    "group relative flex shrink-0 items-center rounded-md transition-colors duration-150 " +
                    (expanded ? "w-full " : "w-9 md:w-full ") +
                    (isActive ? "bg-sidebar-active text-text" : "text-text-secondary hover:bg-sidebar-hover hover:text-text")
                  }>
                  <Link
                    href={`/ai/${session.id}`}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={session.title}
                    title={session.title}
                    className={
                      "flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-sm md:h-8 " + focusRing + " " +
                      (expanded ? "justify-start pr-8" : "justify-center")
                    }>
                    <BotMessageSquareIcon size={16} strokeWidth={1.75} aria-hidden className={"shrink-0 " + (isActive ? "text-text" : "text-text-tertiary")} />
                    {expanded && <span className="truncate">{session.title}</span>}
                  </Link>

                  {expanded && (
                    <button
                      type="button"
                      aria-label={`Delete session ${session.title}`}
                      onClick={() => handleDeleteSession(session.id)}
                      className={"absolute right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-text-tertiary opacity-0 transition-[opacity,color,background-color] duration-150 hover:bg-surface-active hover:text-danger group-hover:opacity-100 focus-visible:opacity-100 " + focusRing}>
                      <Trash2Icon size={14} aria-hidden />
                    </button>
                  )}
                </div>
              );
            })}
          </>
        )}
      </SidebarLayout>
    </>
  );
}
