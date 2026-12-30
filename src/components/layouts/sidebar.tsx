"use client";

import Link from "next/link";
import Image from "next/image";
import { memo, useState, useEffect } from "react";

import SidebarProfile from "@/components/layouts/sidebar-profile";
import type { UserData } from "@/types/user.types";

import {
  IconBolt,
  IconLayoutSidebar,
} from "@tabler/icons-react";

interface SidebarLayoutProps {
  user: UserData;
  children: (expanded: boolean) => React.ReactNode;
}

function SidebarLayout({ user, children }: SidebarLayoutProps) {
  const [expanded, setExpanded] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!window.localStorage.getItem("expanded");
  });
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const showExpanded = expanded && isDesktop;

  const toggleExpanded = () => {
    setExpanded(prev => {
      const next = !prev;

      if (next) window.localStorage.setItem("expanded", "expanded");
      else window.localStorage.removeItem("expanded");

      return next;
    });
  };

  return (
    <aside
      className={`relative z-40 scrollbar-hide flex min-h-14 w-full flex-row flex-wrap items-start justify-start border-b border-border bg-sidebar text-xs text-text md:h-full md:flex-nowrap md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:text-sm
        ${showExpanded ? "md:w-64" : "md:w-16"}
      `}>

      <div
      className="flex shrink-0 flex-row items-center justify-start md:mt-1 md:mb-3 md:w-full md:flex-col md:justify-center">
        <Link
        href="/"
        aria-label="NexZero home"
        className="rounded-md p-3 transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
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

      <div className="hidden w-full px-3 md:flex">
        <button
        type="button"
          onClick={toggleExpanded}
          aria-expanded={showExpanded}
          aria-label={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          className={"flex min-h-10 w-full cursor-pointer items-center gap-1.5 rounded-md border border-transparent p-2 text-text-secondary transition-colors duration-150 hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " + (showExpanded ? "justify-start" : "justify-center")}>
          <IconLayoutSidebar
          size={18}
          stroke={2}
          aria-hidden />

          {showExpanded && <span className="text-sm">Collapse</span>}
        </button>
      </div>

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
                className="mt-4 w-full rounded-lg border border-border bg-surface p-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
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
                  className="flex min-h-9 w-full items-center justify-center rounded-md bg-text px-2 py-1 text-center text-sm font-medium text-background">
                    Look pricing
                  </span>
                </Link>
              ) : (
                <Link
                href="/pricing"
                aria-label="Upgrade your plan"
                className="flex items-center justify-center gap-2 rounded-md p-2 text-text-secondary transition-colors duration-150 hover:bg-sidebar-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
                  <IconBolt
                  size={18}
                  stroke={2}
                  aria-hidden />
                </Link>
              )
            : null
          }

          <SidebarProfile
            key={showExpanded ? "expanded" : "collapsed"}
            user={user}
            showExpanded={showExpanded}
            isDesktop={isDesktop}
            onExpandSidebar={toggleExpanded}
          />
        </div>
      </nav>
    </aside>
  )
}

export default memo(SidebarLayout)
