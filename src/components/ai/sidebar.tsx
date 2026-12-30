"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserData } from "@/types/user.types";
import {
  IconLayoutDashboard,
  IconLayoutSidebar,
  IconMessageChatbot,
  IconTrash,
} from "@tabler/icons-react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import Icon from "../dashboard/icon";
import SidebarProfile from "@/components/layouts/sidebar-profile";
import { deleteSession } from "@/modules/ai.session.module";
import { getUser } from "@/modules/user.module";
import SnackBar from "@/components/ui/snackbar";

interface Props {
  user: UserData;
  router: AppRouterInstance;
  onNewChat?: () => void;
}

function subscribeExpanded(callback: () => void) {
  window.addEventListener("expanded-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("expanded-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getExpandedSnapshot() {
  return window.localStorage.getItem("expanded") === "expanded";
}

function setExpandedPreference(next: boolean) {
  if (next) window.localStorage.setItem("expanded", "expanded");
  else window.localStorage.removeItem("expanded");
  window.dispatchEvent(new Event("expanded-change"));
}

export default function AiSidebar(props: Props) {
  const router = props.router;
  const pathname = usePathname();
  const snackbarRef = useRef(null);

  const expanded = useSyncExternalStore(
    subscribeExpanded,
    getExpandedSnapshot,
    () => false
  );
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const showExpanded = expanded && isDesktop;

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

  return (
    <aside
      className={`relative z-40 scrollbar-hide flex min-h-14 w-full flex-row flex-wrap items-start justify-start border-b border-border bg-sidebar text-xs text-text md:h-full md:flex-nowrap md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:text-sm
        ${showExpanded ? "md:w-64" : "md:w-16"}
      `}>
      <SnackBar ref={snackbarRef} />

      <div className="flex shrink-0 flex-row items-center justify-start md:mt-1 md:mb-3 md:w-full md:flex-col md:justify-center">
        <Link
          href="/"
          className="rounded-md p-3 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
          {showExpanded ? (
            <Image
              src="/logos/large.svg"
              alt="Logo made by RavexCode"
              width={200}
              height={200}
              preload
              loading="eager"
              className="animate-fade-in h-5 min-w-max w-auto"
            />
          ) : (
            <Image
              src="/logos/logo.svg"
              alt="Logo made by RavexCode"
              width={200}
              height={200}
              preload
              loading="eager"
              className="animate-fade-in h-5 min-w-max w-auto"
            />
          )}
        </Link>
      </div>

      <div className="hidden w-full px-3 md:flex">
        <button
          type="button"
          aria-expanded={showExpanded}
          aria-label={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          onClick={() => setExpandedPreference(!expanded)}
          className={
            "flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md border border-transparent p-2 text-text-secondary transition-colors duration-150 hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " +
            (showExpanded ? "justify-start" : "justify-center")
          }>
          <IconLayoutSidebar size={18} stroke={2} aria-hidden />
          {showExpanded && (
            <span className="text-sm">Collapse</span>
          )}
        </button>
      </div>

      <nav className="flex min-w-0 flex-1 flex-row flex-wrap items-center justify-start gap-1 px-1 py-2 md:h-full md:w-full md:flex-col md:flex-nowrap md:justify-center md:overflow-x-visible md:px-3 md:py-0" aria-label="AI workspace">
        <Icon action="/dashboard" name="Dashboard" isDisplayed={showExpanded}>
          <IconLayoutDashboard size={18} stroke={2} aria-hidden />
        </Icon>

        {showExpanded && (
          <span className="w-full px-2 text-text-secondary">Sessions</span>
        )}

        <button
          type="button"
          onClick={handleNewChat}
          aria-current={newChatActive ? "page" : undefined}
          className={
            "flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " +
            (showExpanded ? "justify-start" : "justify-center") +
            (newChatActive
              ? " border-border bg-white/10 text-text"
              : " border-transparent text-text-secondary hover:bg-sidebar-hover hover:text-text")
          }>
          <IconMessageChatbot size={18} stroke={2} aria-hidden />
          {showExpanded && (
            <span className="text-sm">New chat</span>
          )}
        </button>

        {props.user.ai_sessions && props.user.ai_sessions.length > 0 &&
          props.user.ai_sessions.map((session) => {
            const isActive = pathname === `/ai/${session.id}`;

            return (
              <div
                key={session.id}
                className={
                  "flex w-full items-center gap-2 rounded-md border transition duration-200 " +
                  (showExpanded ? "px-2 py-1.5" : "justify-center p-1.5") +
                  (isActive
                    ? " border-border bg-white/10 text-text"
                    : " border-transparent hover:bg-sidebar-hover")
                }>
                <Link
                  href={`/ai/${session.id}`}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    "flex items-center gap-1.5 rounded-md cursor-pointer transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " +
                    (showExpanded
                      ? "flex-1 justify-start gap-2"
                      : "justify-center")
                  }>
                  <IconMessageChatbot size={18} stroke={2} aria-hidden />
                  {showExpanded && (
                    <span className="truncate text-sm">
                      {session.title}
                    </span>
                  )}
                </Link>

                {showExpanded && (
                  <button
                    type="button"
                    aria-label={`Delete session ${session.title}`}
                    onClick={() => handleDeleteSession(session.id)}
                    className="shrink-0 cursor-pointer rounded-sm p-1 transition duration-200 hover:bg-red-900/50 hover:text-red-400 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
                    <IconTrash size={14} />
                  </button>
                )}
              </div>
            );
          })}

        <div className="ml-auto flex flex-row items-center justify-center gap-1 md:ml-0 md:mt-auto md:flex-col md:justify-end md:pb-3">
          <SidebarProfile
            key={showExpanded ? "expanded" : "collapsed"}
            user={props.user}
            showExpanded={showExpanded}
            isDesktop={isDesktop}
            onExpandSidebar={() => setExpandedPreference(true)}
          />
        </div>
      </nav>
    </aside>
  );
}
