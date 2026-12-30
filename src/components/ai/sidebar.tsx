"use client";

import { usePathname } from "next/navigation";

import { UserData } from "@/types/user.types";
import type { AiChatSession } from "@/types/ai.types";
import { BoxesIcon, LayoutDashboardIcon, SquarePenIcon } from "lucide-react";
import Icon from "../dashboard/icon";
import SidebarLayout, { SidebarSection } from "@/components/layouts/sidebar";
import SessionList from "./session-list";

interface Props {
  user: UserData;
  sessions: AiChatSession[];
  onNewChat: () => void;
  onDeleteSession: (id: string) => Promise<void>;
  onRenameSession: (id: string, title: string) => Promise<boolean>;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

export default function AiSidebar(props: Props) {
  const pathname = usePathname();
  const newChatActive = pathname === "/ai";
  const activeId = pathname.startsWith("/ai/") ? pathname.slice(4) : null;

  return (
    <SidebarLayout user={props.user}>
      {(expanded) => (
        <>
          <Icon action="/dashboard" name="Dashboard" isDisplayed={expanded}>
            <LayoutDashboardIcon size={18} strokeWidth={2} aria-hidden />
          </Icon>

          <Icon action="/projects" name="Projects" isDisplayed={expanded}>
            <BoxesIcon size={18} strokeWidth={2} aria-hidden />
          </Icon>

          <SidebarSection label="Chats" expanded={expanded} />

          <button
            type="button"
            onClick={props.onNewChat}
            aria-current={newChatActive ? "page" : undefined}
            aria-label="New chat"
            title="New chat"
            className={
              "group flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150 md:h-8 " +
              focusRing +
              " " +
              (expanded
                ? "mb-3 w-full justify-start border border-border bg-surface shadow-card hover:border-border-hover "
                : "w-9 justify-center md:w-full ") +
              (newChatActive
                ? "text-text " + (expanded ? "" : "bg-sidebar-active")
                : "text-text-secondary hover:bg-sidebar-hover hover:text-text")
            }>
            <SquarePenIcon
              size={16}
              strokeWidth={2}
              aria-hidden
              className={newChatActive ? "text-text" : "text-text-tertiary group-hover:text-text-secondary"}
            />
            {expanded && <span className="font-medium">New chat</span>}
          </button>

          {/* On mobile the top bar is too small for the list; the chat header opens a drawer instead. */}
          <div className="hidden md:block">
            <SessionList
              sessions={props.sessions}
              activeId={activeId}
              expanded={expanded}
              onDelete={props.onDeleteSession}
              onRename={props.onRenameSession}
            />
          </div>
        </>
      )}
    </SidebarLayout>
  );
}
