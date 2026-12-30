"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface IconProps {
  action: string;
  name: string;
  isDisplayed: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  key?: number | string;
}

function isSidebarItemActive(pathname: string, action: string) {
  if (pathname === action) return true;

  // The projects list owns the builder, but not the pages of one project (/projects/:id/...).
  if (action === "/projects") return pathname === "/projects/build";

  // Project dashboard lives at /projects/:id and must not stay selected on nested routes.
  if (/^\/projects\/[^/]+$/.test(action)) return false;

  return pathname.startsWith(`${action}/`);
}

export default function Icon(props: IconProps) {
  const pathname = usePathname();
  const active = !props.disabled && isSidebarItemActive(pathname, props.action);

  return (
    <Link
      href={props.action}
      aria-label={props.name}
      title={props.name}
      aria-current={active ? "page" : undefined}
      aria-disabled={props.disabled || undefined}
      className={
        "group relative flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus md:h-8 " +
        (props.disabled ? "pointer-events-none opacity-40 " : "") +
        (props.isDisplayed ? "w-full justify-start " : "w-9 justify-center md:w-full ") +
        (active
          ? "bg-sidebar-active text-text"
          : "text-text-secondary hover:bg-sidebar-hover hover:text-text")
      }>
      <span className={"flex shrink-0 [&_svg]:size-4 " + (active ? "text-text" : "text-text-tertiary group-hover:text-text-secondary")}>
        {props.children}
      </span>
      {props.isDisplayed && <span className="truncate">{props.name}</span>}
    </Link>
  );
}
