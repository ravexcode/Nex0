"use client";

import Link from "next/link";
import Image from "next/image";
import { memo, useState, useEffect } from "react";

import SidebarProfile from "@/components/layouts/sidebar-profile";
import { rememberSidebarUser } from "@/components/layouts/sidebar-cache";
import type { UserData } from "@/types/user.types";
import { PLANS, nextPlan } from "@/utils/plans";

import { PanelLeftCloseIcon, PanelLeftOpenIcon, ZapIcon } from "lucide-react";

interface SidebarLayoutProps {
  user: UserData;
  children: (expanded: boolean) => React.ReactNode;
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

/** Section label in the expanded sidebar; a thin divider when collapsed. */
export function SidebarSection({ label, expanded }: { label: string; expanded: boolean }) {
  if (!expanded) {
    return <span className="hidden h-px w-6 shrink-0 bg-border md:my-2 md:block" aria-hidden />;
  }
  return (
    <span className="mt-4 mb-1 w-full px-2 text-xs font-medium text-text-tertiary">
      {label}
    </span>
  );
}

function SidebarLayout({ user, children }: SidebarLayoutProps) {
  const [expanded, setExpanded] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!window.localStorage.getItem("expanded");
  });
  // Read the breakpoint up front so an expanded sidebar doesn't render collapsed for a frame
  // (that frame showed as a width jump after the expanded loading skeleton).
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 768px)").matches;
  });

  useEffect(() => {
    rememberSidebarUser(user);
  }, [user]);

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

  const upgrade = nextPlan(user.plan);
  const showUpgrade = upgrade !== null;
  // One line on what the next plan adds
  const upgradeHint = upgrade === "plus"
    ? "Kanban, calendar, GitHub, MCP and included AI models."
    : upgrade === "pro"
      ? "Unlimited projects and members, Slack and higher AI limits."
      : "Frontier AI models, the highest limits and early access.";

  return (
    <aside
      className={
        "relative z-40 scrollbar-hide flex min-h-14 w-full flex-row items-center border-b border-border bg-sidebar text-sm text-text " +
        "md:h-dvh md:flex-col md:items-stretch md:overflow-y-auto md:border-b-0 md:px-2 md:py-3 " +
        "transition-[width] duration-200 ease-out " +
        (showExpanded ? "md:w-68" : "md:w-14")
      }>

      {/* Workspace header */}
      <div
        className={
          "flex shrink-0 items-center gap-1 px-2 md:mb-2 md:px-0 " +
          (showExpanded ? "md:justify-between" : "md:flex-col")
        }>
        <Link
          href="/dashboard"
          aria-label="Ravexzero dashboard"
          className={"flex min-h-9 items-center gap-2 rounded-md px-2 transition-colors duration-150 hover:bg-sidebar-hover " + focusRing}>
          <Image
            src="/logos/logo.svg"
            alt=""
            width={20}
            height={20}
            preload
            loading="eager"
            className="h-5 w-5 shrink-0"/>
          {showExpanded && (
            <span className="truncate text-sm font-semibold tracking-tight text-text">Ravexzero</span>
          )}
        </Link>

        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={showExpanded}
          aria-label={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          title={showExpanded ? "Collapse sidebar" : "Expand sidebar"}
          className={"hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-colors duration-150 hover:bg-sidebar-hover hover:text-text md:flex " + focusRing}>
          {showExpanded
            ? <PanelLeftCloseIcon size={18} strokeWidth={1.75} aria-hidden />
            : <PanelLeftOpenIcon size={18} strokeWidth={1.75} aria-hidden />}
        </button>
      </div>

      <nav
        className="flex min-w-0 flex-1 flex-row items-center gap-0.5 overflow-x-auto px-1 scrollbar-hide md:flex-col md:items-stretch md:overflow-x-visible md:px-0"
        aria-label="Workspace">
        {children(showExpanded)}
      </nav>

      {/* Footer: upgrade + account */}
      <div className="flex shrink-0 flex-row items-center gap-1 px-2 md:mt-3 md:flex-col md:items-stretch md:px-0">
        {showUpgrade && (
          showExpanded ? (
            <Link
              href="/pricing"
              className={"group mb-2 flex flex-col gap-1 rounded-lg border border-border bg-surface p-3 shadow-card transition-colors duration-150 hover:border-border-hover " + focusRing}>
              <span className="flex items-center gap-1.5 text-sm font-medium text-text">
                <ZapIcon size={16} strokeWidth={2} className="text-main" aria-hidden />
                Upgrade to {upgrade ? PLANS[upgrade].name : ""}
              </span>
              <span className="text-xs leading-relaxed text-text-tertiary">
                {upgradeHint}
              </span>
            </Link>
          ) : (
            <Link
              href="/pricing"
              aria-label="Upgrade your plan"
              title="Upgrade your plan"
              className={"hidden h-9 w-full items-center justify-center rounded-md text-text-tertiary transition-colors duration-150 hover:bg-sidebar-hover hover:text-main md:flex " + focusRing}>
              <ZapIcon size={18} strokeWidth={1.75} aria-hidden />
            </Link>
          )
        )}

        <SidebarProfile
          key={showExpanded ? "expanded" : "collapsed"}
          user={user}
          showExpanded={showExpanded}
          isDesktop={isDesktop}
          onExpandSidebar={toggleExpanded}
        />
      </div>
    </aside>
  )
}

export default memo(SidebarLayout)
