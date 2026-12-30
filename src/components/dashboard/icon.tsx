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
        "flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md border px-2 py-1.5 transition-[background-color,color,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus " +
        (props.disabled ? "pointer-events-none opacity-40 " : "") +
        (props.isDisplayed ? "w-full justify-start " : "w-10 justify-center md:w-full ") +
        (active
          ? "border-border bg-white/10 text-text"
          : "border-transparent text-text-secondary hover:bg-sidebar-hover hover:text-text")
      }>
      {props.children}
      {props.isDisplayed && <span className="text-sm">{props.name}</span>}
    </Link>
  );
}
