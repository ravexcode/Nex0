"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconLogout,
  IconReceipt2,
  IconSettings,
  IconUserCircle,
} from "@tabler/icons-react";

import { logOut } from "@/services/session.service";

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
  const router = useRouter();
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
          "flex h-10 w-full cursor-pointer items-center gap-2 rounded-md px-1.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus " +
          (menuVisible
            ? "bg-sidebar-active text-text"
            : "text-text-secondary hover:bg-sidebar-hover hover:text-text") +
          (showExpanded ? " justify-start" : " justify-center")
        }>
        {user.avatar_url ? (
          <Image
            src={user.avatar_url}
            alt=""
            width={50}
            height={50}
            className="aspect-square w-6 shrink-0 rounded-full ring-1 ring-border"
            preload
            loading="eager"
          />
        ) : (
          <IconUserCircle size={23} stroke={2} aria-hidden />
        )}

        {showExpanded && (
          <span className="flex min-w-0 flex-1 flex-col items-start">
            <span className="w-full truncate text-sm font-medium text-text">{user.name}</span>
            <span className="w-full truncate text-xs text-text-tertiary">{user.email}</span>
          </span>
        )}
      </button>

      {menuVisible && (
        <section
          role="menu"
          aria-label="Account"
          className={
            "absolute z-50 flex min-w-52 flex-col rounded-lg bg-surface p-1 text-sm shadow-pop animate-fade-in animate-duration-150 " +
            (isDesktop ? "bottom-full left-0 mb-2 w-full" : "top-full right-0 mt-2 w-52")
          }>
          <Link
            role="menuitem"
            href="/settings"
            onClick={() => setMenuOpen(false)}
            className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&_svg]:size-4">
            <IconSettings size={18} aria-hidden />
            Settings
          </Link>
          <Link
            role="menuitem"
            href="/settings?section=billing"
            onClick={() => setMenuOpen(false)}
            className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&_svg]:size-4">
            <IconReceipt2 size={18} aria-hidden />
            Billing
          </Link>
          <Link
            role="menuitem"
            href="/users/me"
            onClick={() => setMenuOpen(false)}
            className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&_svg]:size-4">
            <IconUserCircle size={18} aria-hidden />
            My profile
          </Link>
          <span className="my-1 h-px bg-border" aria-hidden />
          <button
            type="button"
            role="menuitem"
            onClick={() => { setMenuOpen(false); logOut(router); }}
            className="flex h-8 cursor-pointer text-left w-full items-center gap-2 rounded-md px-2 text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [&_svg]:size-4">
            <IconLogout size={18} aria-hidden />
            Sign out
          </button>
        </section>
      )}
    </div>
  );
}
