import Link from "next/link";

import type { WidgetSize } from "@/types/dashboard.types";

/** Rows a list widget shows. A full-width one has two columns. */
export const rowLimit = (size: WidgetSize) => (size === "full" ? 8 : 5);

export const metaClass = "max-w-[40%] shrink-0 truncate text-xs text-text-tertiary";
export const inlineLinkClass = "text-link underline underline-offset-2 hover:no-underline";

export function WidgetList({ children }: { children: React.ReactNode }) {
  return <ul className="grid grid-cols-1 gap-x-6 @xl:grid-cols-2">{children}</ul>;
}

export function WidgetRow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="flex min-h-10 items-center gap-3 rounded-md px-2 transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus">
        {children}
      </Link>
    </li>
  );
}

export function RowTitle({ children }: { children: React.ReactNode }) {
  return <span className="min-w-0 flex-1 truncate text-sm text-text">{children}</span>;
}

export function WidgetEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-2 py-6 text-center text-sm text-text-tertiary">{children}</p>;
}
