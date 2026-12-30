"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  IconReceipt2,
  IconSettings,
  IconUserCircle,
} from "@tabler/icons-react";

import type { UserData } from "@/types/user.types";

interface SidebarProfileProps {
  user: UserData;
  showExpanded: boolean;
  isDesktop: boolean;
  onExpandSidebar: () => void;
}

export default function SidebarProfile({
  user,
  showExpanded,
  isDesktop,
  onExpandSidebar,
}: SidebarProfileProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const expandsSidebar = isDesktop && !showExpanded;
  const menuVisible = menuOpen && !expandsSidebar;

  useEffect(() => {
    if (!menuVisible) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuVisible]);

  const activate = () => {
    if (expandsSidebar) {
      onExpandSidebar();
      return;
    }
    setMenuOpen((open) => !open);
  };

  return (
    <div
      ref={rootRef}
      className="relative w-full">
      <button
        type="button"
        onClick={activate}
        aria-expanded={expandsSidebar ? false : menuVisible}
        aria-haspopup={expandsSidebar ? undefined : "menu"}
        aria-label={expandsSidebar ? "Expand sidebar" : "Account menu"}
        className={
          "flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-md border p-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " +
          (menuVisible
            ? "border-border bg-white/10 text-text"
            : "border-transparent text-text-secondary hover:bg-sidebar-hover hover:text-text") +
          (showExpanded ? " justify-start" : " justify-center")
        }>
        {user.avatar_url ? (
          <Image
            src={user.avatar_url}
            alt=""
            width={50}
            height={50}
            className="aspect-square w-6 rounded-full"
            preload
            loading="eager"
          />
        ) : (
          <IconUserCircle size={23} stroke={2} aria-hidden />
        )}

        {showExpanded && (
          <span className="flex min-w-0 flex-1 flex-col items-start">
            <span className="w-full truncate text-sm text-text">{user.name}</span>
            <span className="w-full truncate text-xs text-text-secondary">{user.email}</span>
          </span>
        )}
      </button>

      {menuVisible && (
        <section
          role="menu"
          aria-label="Account"
          className={
            "absolute z-50 flex min-w-44 flex-col rounded-md border border-border bg-surface py-2 shadow-[0_8px_24px_rgb(0_0_0_/_0.4)] " +
            (isDesktop ? "bottom-full left-0 mb-1 w-full" : "top-full right-0 mt-1 w-44")
          }>
          <Link
            role="menuitem"
            href="/settings"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
            <IconSettings size={18} aria-hidden />
            Settings
          </Link>
          <Link
            role="menuitem"
            href="/settings?section=billing"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
            <IconReceipt2 size={18} aria-hidden />
            Billing
          </Link>
          <Link
            role="menuitem"
            href="/users/me"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center justify-start gap-1 px-2 py-2 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
            <IconUserCircle size={18} aria-hidden />
            My profile
          </Link>
        </section>
      )}
    </div>
  );
}
