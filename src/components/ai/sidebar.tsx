"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserData } from "@/types/user.types";
import {
  IconArrowsMoveVertical,
  IconCloudCog,
  IconLayoutDashboard,
  IconLayoutSidebar,
  IconMessageChatbot,
  IconReceipt2,
  IconSettings,
  IconTrash,
  IconUserCircle,
} from "@tabler/icons-react";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import animationClose from "@/utils/animation-close";
import Icon from "../dashboard/icon";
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

  const [settingsVisible, changeSettingsVisibility] = useState(false);
  const userSettings = useRef(null);

  const toggleSettings = () => {
    if (!userSettings.current) return;
    if (!showExpanded) return;

    changeSettingsVisibility((prev) => !prev);

    const current: HTMLElement = userSettings.current;
    const classlist = current.classList;

    if (classlist.contains("hidden")) {
      classlist.remove("animate-fade-out-down");
      classlist.replace("hidden", "flex");
      return;
    }

    classlist.add("animate-fade-out-down");
    animationClose(current, "fade-out-down", "hidden", "flex");
  };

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

  return (
    <aside
      className={`scrollbar-hide flex min-h-14 w-full flex-row flex-wrap items-start justify-start border-b border-border bg-sidebar text-xs text-text md:h-full md:flex-nowrap md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:text-sm
        ${showExpanded ? "md:w-64" : "md:w-16"}
      `}>
      <SnackBar ref={snackbarRef} />

      <div className="flex shrink-0 flex-row items-center justify-start md:mt-1 md:mb-3 md:w-full md:flex-col md:justify-center">
        <Link
          href="/"
          className="duration-300 hover:scale-105 hover:brightness-120 p-3">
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

      {/* Toggler */}
      <div className="hidden w-full px-3 md:flex">
        <button
          type="button"
          aria-expanded={showExpanded}
          aria-label={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          onClick={() => {
            if (expanded) {
              window.localStorage.removeItem("expanded");
            } else {
              window.localStorage.setItem("expanded", "expanded");
            }
            window.dispatchEvent(new Event("expanded-change"));
          }}
          className={
            "flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md p-2 text-stone-300 transition-colors duration-150 hover:bg-sidebar-hover hover:text-text " +
            (showExpanded ? "justify-start" : "justify-center")
          }>
          <IconLayoutSidebar size={18} stroke={2} aria-hidden />
          {showExpanded && (
            <span className="text-sm">Collapse</span>
          )}
        </button>
      </div>

      {/* Items */}
      <nav className="flex min-w-0 flex-1 flex-row flex-wrap items-center justify-start gap-1 px-1 py-2 md:h-full md:w-full md:flex-col md:flex-nowrap md:justify-center md:overflow-x-visible md:px-3 md:py-0" aria-label="AI workspace">
        <Icon action="/dashboard" name="Dashboard" isDisplayed={showExpanded}>
          <IconLayoutDashboard size={18} stroke={2} aria-hidden />
        </Icon>

        <Icon action="/ai/providers" name="Providers" isDisplayed={showExpanded}>
          <IconCloudCog size={18} stroke={2} aria-hidden />
        </Icon>

        {showExpanded && (
          <span className="w-full px-2 text-stone-300">Sessions</span>
        )}

        <button
          type="button"
          onClick={handleNewChat}
          className={
            "flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md p-2 text-stone-300 transition-colors duration-150 hover:bg-sidebar-hover hover:text-text " +
            (showExpanded ? "justify-start" : "justify-center")
          }>
          <IconMessageChatbot size={18} stroke={2} aria-hidden />
          {showExpanded && (
            <span className="text-sm">New chat</span>
          )}
        </button>

        {props.user.ai_sessions && props.user.ai_sessions.length > 0 &&
          props.user.ai_sessions.map((session) => {
            const isActive = pathname === `/ai/${session.id}` || pathname === `/ai`;

            return (
              <div
                key={session.id}
                className={
                  "w-full flex items-center gap-2 rounded-sm transition duration-200 " +
                  (showExpanded ? "px-2 py-1.5" : "justify-center p-1.5") +
                  (isActive ? " bg-white/10" : " hover:bg-white/8")
                }>
                <Link
                  href={`/ai/${session.id}`}
                  className={
                    "flex items-center gap-1.5 rounded-sm cursor-pointer transition duration-200 " +
                    (showExpanded
                      ? "flex-1 justify-start gap-2"
                      : "justify-center")
                  }>
                  <IconMessageChatbot size={18} stroke={2} aria-hidden />
                  {showExpanded && (
                    <span className="text-sm truncate animate-fade-in-right">
                      {session.title}
                    </span>
                  )}
                </Link>

                {showExpanded && (
                  <button
                    type="button"
                    aria-label={`Delete session ${session.title}`}
                    onClick={() => handleDeleteSession(session.id)}
                    className="p-1 rounded-sm hover:bg-red-900/50 hover:text-red-400 transition duration-200 cursor-pointer shrink-0">
                    <IconTrash size={14} />
                  </button>
                )}
              </div>
            );
          })}

        <div className="ml-auto flex flex-row items-center justify-center gap-1 md:ml-0 md:mt-auto md:flex-col md:justify-end md:pb-3">
          <div
            className={
              "relative flex min-h-10 cursor-pointer items-center justify-start gap-2 rounded-md p-2 transition-colors duration-150 " +
              (showExpanded ? "w-46 md:w-60" : "w-full") +
              (settingsVisible ? "" : " hover:bg-white/8")
            }
            role="button"
            tabIndex={0}
            aria-label="Account menu"
            onClick={() => {
              if (showExpanded) {
                return toggleSettings();
              } else {
                return router.push("/users/me");
              }
            }}>
            {props.user.avatar_url ? (
              <Image
                src={props.user.avatar_url}
                alt={props.user.name + "avatar"}
                width={50}
                height={50}
                className="rounded-full w-6 aspect-square"
                preload
                loading="eager"
              />
            ) : (
              <IconUserCircle size={23} stroke={2} aria-hidden />
            )}

            {showExpanded && (
              <div className="w-full flex gap-2 h-full items-center justify-center">
                <div className="w-full flex flex-col items-start">
                  <p className="text-sm animate-fade-in-right">
                    {" "}
                    {props.user.name}{" "}
                  </p>
                  <p className="text-xs text-stone-300 animate-fade-in-right">
                    {" "}
                    {props.user.email}{" "}
                  </p>
                </div>

                <IconArrowsMoveVertical
                  size={15}
                  stroke={2}
                  className="aspect-square w-6"
                  aria-hidden
                />
              </div>
            )}

            <section
              className="absolute bottom-full left-0 z-5 hidden w-full flex-col rounded-md border border-border bg-surface py-2"
              ref={userSettings}>
              <Link
                href="/settings"
                className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconSettings size={18} aria-hidden />
                Settings
              </Link>
              <Link
                href="/user/billing"
                className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconReceipt2 size={18} aria-hidden />
                Billing
              </Link>
              <Link
                href="/users/me"
                className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconUserCircle size={18} aria-hidden />
                My profile
              </Link>
            </section>
          </div>
        </div>
      </nav>
    </aside>
  );
}
