"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  title: string;
  depth?: 2 | 3;
}

/** "On this page" list. Highlights the section that is on screen. */
export default function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const targets = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-64px 0px -70% 0px" }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [items]);

  if (!items.length) return null;

  return (
    <nav aria-labelledby="toc-title" className="text-[13.5px]">
      <p id="toc-title" className="mb-2 font-medium text-text">On this page</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "true" : undefined}
            className={
              "block border-l border-border py-1 leading-snug text-text-tertiary transition-colors duration-150 hover:text-text aria-[current=true]:border-text aria-[current=true]:font-medium aria-[current=true]:text-text " +
              (item.depth === 3 ? "pl-6" : "pl-3")
            }>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
