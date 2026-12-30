import Link from "next/link";

import { linkLabel, type DocsGroup } from "./nav";
import type { TocItem } from "./toc";

const item =
  "block rounded px-2.5 py-1.5 leading-snug text-text-tertiary transition-colors duration-150 hover:bg-surface hover:text-text aria-[current=page]:bg-surface aria-[current=page]:font-medium aria-[current=page]:text-text";

/**
 * Sidebar for one page: the pages of its group, or the page's own sections
 * when the group has a single page.
 */
export default function DocsSidebar({
  group,
  current,
  sections,
}: {
  group: DocsGroup;
  current: string;
  sections: TocItem[];
}) {
  const single = group.links.length === 1;

  return (
    <nav aria-label={single ? "Sections" : group.label} className="text-[14.5px]">
      <p className="mb-2 px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-text-tertiary">{group.label}</p>
      <ul className="grid gap-px">
        {single
          ? sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className={item + (section.depth === 3 ? " pl-6" : "")}>{section.title}</a>
              </li>
            ))
          : group.links.map((link, index) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={current === link.href ? "page" : undefined} className={item}>
                  {linkLabel(group, index)}
                </Link>
              </li>
            ))}
      </ul>
    </nav>
  );
}
