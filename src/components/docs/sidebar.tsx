import Link from "next/link";

import { DOCS_NAV, linkLabel } from "./nav";

/** Grouped links to every informational page. */
export default function DocsSidebar({ current }: { current: string }) {
  return (
    <nav aria-label="Sections" className="grid gap-8 text-[14.5px]">
      {DOCS_NAV.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-text-tertiary">{group.label}</p>
          <ul className="grid gap-px">
            {group.links.map((link, index) => (
              <li key={link.href}>
                <Link
                href={link.href}
                aria-current={current === link.href ? "page" : undefined}
                className="block rounded px-2.5 py-1.5 leading-snug text-text-tertiary transition-colors duration-150 hover:bg-surface hover:text-text aria-[current=page]:bg-surface aria-[current=page]:font-medium aria-[current=page]:text-text">
                  {linkLabel(group, index)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
