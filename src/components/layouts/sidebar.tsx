"use client";

//Next imports
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

//React imports
import { memo, useState, useRef, useEffect } from "react";

//Hooks imports
import animationClose from "@/utils/animation-close";

//Types imports
import type { UserData } from "@/types/user.types";

//Icons imports
import {
  IconArrowsMoveVertical,
  IconBolt,
  IconLayoutSidebar,
  IconReceipt2,
  IconSettings,
  IconUserCircle
} from "@tabler/icons-react";

interface SidebarLayoutProps {
  user: UserData;
  children: (expanded: boolean) => React.ReactNode;
}

function SidebarLayout({ user, children }: SidebarLayoutProps) {
  const router = useRouter();

  const [expanded, setExpanded] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!window.localStorage.getItem("expanded");
  });
  const [ settingsVisible, changeSettingsVisibility ] = useState(false);
  const [ isDesktop, setIsDesktop ] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const showExpanded = expanded && isDesktop;

  const userSettings = useRef(null);

  const toggleExpanded = () => {
    setExpanded(prev => {
      const next = !prev;

      if(next) window.localStorage.setItem("expanded", "expanded");
      else window.localStorage.removeItem("expanded");

      return next;
    });
  };

  const toggleSettings = () => {
    if(!userSettings.current) return;
    if(!showExpanded) return;

    changeSettingsVisibility(prev => prev ? false : true);

    const current : HTMLElement = userSettings.current;
    const classlist = current.classList;

    if(classlist.contains("hidden")){
      classlist.remove("animate-fade-out-down");
      classlist.replace("hidden", "flex");

      return;
    };

    classlist.add("animate-fade-out-down");
    animationClose(current, "fade-out-down", "hidden", "flex");
    return;
  }

  return (
    <aside
      className={`scrollbar-hide flex min-h-14 w-full flex-row flex-wrap items-start justify-start border-b border-border bg-sidebar text-xs text-text md:h-full md:flex-nowrap md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:text-sm
        ${showExpanded ? "md:w-64" : "md:w-16"}
      `}>

      <div
      className="flex shrink-0 flex-row items-center justify-start md:mt-1 md:mb-3 md:w-full md:flex-col md:justify-center">
        <Link
        href="/"
        aria-label="NexZero home"
        className="rounded-md p-3 transition-opacity duration-150 hover:opacity-80">
          {
            showExpanded ?
              <Image
              src="/logos/large.svg"
              alt="Logo made by RavexCode"
              width={200}
              height={200}
              preload
              loading="eager"
              className="animate-fade-in h-5 min-w-max w-auto"/>
            :
              <Image
              src="/logos/logo.svg"
              alt="Logo made by RavexCode"
              width={200}
              height={200}
              preload
              loading="eager"
              className="animate-fade-in h-5 min-w-max w-auto"/>
          }
        </Link>
      </div>

      {/* Toggler */}
      <div className="hidden w-full px-3 md:flex">

        <button
        type="button"
          onClick={toggleExpanded}
          aria-expanded={showExpanded}
          aria-label={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          className={"flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md p-2 text-stone-300 transition-colors duration-150 hover:bg-sidebar-hover hover:text-text " + (showExpanded ? "justify-start" : "justify-center")}>
          <IconLayoutSidebar
          size={18}
          stroke={2}
          aria-hidden />

          {showExpanded && <span className="text-sm">Collapse</span>}

        </button>

      </div>

      {/* Items */}
      <nav className="flex min-w-0 flex-1 flex-row flex-wrap items-center justify-start gap-1 px-1 py-2 md:h-full md:w-full md:flex-col md:flex-nowrap md:justify-center md:overflow-x-visible md:px-3 md:py-0" aria-label="Workspace">
        {
          children(showExpanded)
        }

        <div
        className="ml-auto flex flex-row items-center justify-center gap-1 md:ml-0 md:mt-auto md:flex-col md:justify-end md:pb-3">
          {
            (user.plan === "Free" || user.plan === "Pro") ?
              showExpanded ? (
                <Link
                href="/pricing"
                className="mt-4 w-full rounded-lg border border-border bg-surface p-3">
                  <div className="flex w-full items-center gap-1">
                    <IconBolt
                    size={18}
                    stroke={2}
                    className="text-main"
                    aria-hidden />
                    <p className="text-sm font-medium text-text">Upgrade your plan</p>
                  </div>
                  <p className="px-1 pb-2 text-sm text-text-secondary">
                    Upgrade your projects workflow with a monthly subscription
                  </p>
                  <span
                  className="flex min-h-9 w-full items-center justify-center rounded-md bg-stone-100 px-2 py-1 text-center text-sm font-medium text-background">
                    Look pricing
                  </span>
                </Link>
              ) : (
                <Link
                href="/pricing"
                aria-label="Upgrade your plan"
                className="flex items-center justify-center gap-2 rounded-md p-2 text-stone-300 transition-colors duration-150 hover:bg-sidebar-hover hover:text-text">
                  <IconBolt
                  size={18}
                  stroke={2}
                  aria-hidden />
                </Link>
              )
            : null
          }

          <div
          className={"relative flex min-h-10 cursor-pointer items-center justify-start gap-2 rounded-md p-2 transition-colors duration-150 " + (showExpanded ? "w-46 md:w-60" : "w-full") + (settingsVisible  ? "" : " hover:bg-sidebar-hover")}
          role="button"
          tabIndex={0}
          aria-expanded={showExpanded ? settingsVisible : undefined}
          aria-label="Account menu"
          onClick={() => {
            if(showExpanded) {
              return toggleSettings();
            } else {
              return router.push("/users/me")
            }
          }}
          onKeyDown={(event) => {
            if(event.target !== event.currentTarget) return;
            if(event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if(showExpanded) return toggleSettings();
              return router.push("/users/me");
            }
          }}>
            {
              user.avatar_url ? (
                <Image
                src={user.avatar_url}
                alt={`${user.name} avatar`}
                width={50}
                height={50}
                className="rounded-full w-6 aspect-square"
                preload
                loading="eager" />
              ) : (
                <IconUserCircle
                size={23}
                stroke={2}
                aria-hidden />
              )
            }
            {showExpanded && (
              <div
              className="w-full flex gap-2 h-full items-center justify-center">
                <div
                className="w-full flex flex-col items-start">
                  <p className="text-sm text-text"> {user.name} </p>
                  <p className="text-xs text-stone-300"> {user.email} </p>
                </div>

                <IconArrowsMoveVertical
                size={15}
                stroke={2}
                className="aspect-square w-6"
                aria-hidden />
              </div>
            )}

            <section
            className="absolute bottom-full left-0 z-10 hidden w-full flex-col rounded-md border border-border bg-surface py-2 shadow-[0_8px_24px_rgb(0_0_0_/_0.4)]"
            ref={userSettings}>
              <Link
              href="/settings"
              className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconSettings
                size={18}
                aria-hidden />
                Settings
              </Link>
              <Link
              href="/user/billing"
              className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconReceipt2
                size={18}
                aria-hidden />
                Billing
              </Link>
              <Link
              href="/users/me"
              className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8">
                <IconUserCircle
                size={18} />
                My profile
              </Link>
            </section>
          </div>
        </div>
      </nav>
    </aside>
  )
}

//Optimization
export default memo(SidebarLayout)
