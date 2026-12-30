import Link from "next/link";

import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import SmoothProvider from "@/components/ui/smooth-provider";

import DocsSidebar from "./sidebar";
import Toc, { type TocItem } from "./toc";
import PageActions from "./page-actions";
import { findPage } from "./nav";

/**
 * Docs-style frame shared by product, pricing, insiders, support and legal:
 * sidebar, article with eyebrow, title and lead, "On this page", and
 * previous / next links. Lenis drives the page scroll; the side columns
 * scroll on their own (data-lenis-prevent).
 */
export default function DocsShell({
  current,
  title,
  lead,
  toc = [],
  source,
  wide = false,
  children,
}: {
  current: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  toc?: TocItem[];
  source?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const { group, prev, next } = findPage(current);
  // A one-page group lists the page's sections in the sidebar, so the
  // right-hand "On this page" column is not repeated.
  const single = !group || group.links.length === 1;
  const showToc = !single && toc.length > 0;
  const side = "sticky top-14 h-[calc(100dvh-3.5rem)] self-start overflow-y-auto overscroll-contain px-4 py-7";
  const sidebar = group ? <DocsSidebar group={group} current={current} sections={toc} /> : null;

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <SmoothProvider />

      <div className={"mx-auto grid w-full max-w-384 grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)] " + (showToc ? "xl:grid-cols-[16rem_minmax(0,1fr)_15rem]" : "")}>
        <aside data-lenis-prevent className={side + " hidden border-r border-border lg:block"}>
          {sidebar}
        </aside>

        <main id="content" tabIndex={-1} className={"mx-auto w-full px-5 pb-20 pt-10 md:px-8 md:pt-14 " + (wide || !showToc ? "max-w-4xl" : "max-w-184")}>
          {sidebar && (single ? toc.length > 0 : true) && (
          <details className="group mb-8 rounded border border-border lg:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center justify-between px-3 text-sm text-text [&::-webkit-details-marker]:hidden">
              {single ? "On this page" : group?.label}
              <span aria-hidden className="font-mono text-text-tertiary transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="border-t border-border p-2">
              {sidebar}
            </div>
          </details>
          )}

          <div id="docs-article">
            {group && <p className="mb-3 font-mono text-xs text-text-tertiary">{group.label}</p>}
            <h1 className="text-[clamp(2.25rem,6vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-balance text-text">{title}</h1>
            {lead && <p className="mb-6 mt-3 max-w-[60ch] text-[clamp(1.05rem,2vw,1.2rem)] text-pretty text-text-secondary">{lead}</p>}
            <PageActions source={source} />
            <div
            className={
              "mt-8 text-[15.5px] leading-7 text-text-secondary " +
              "[&_p]:mt-4 [&_p:first-child]:mt-0 " +
              "[&_a:not([data-plain])]:text-text [&_a:not([data-plain])]:underline [&_a:not([data-plain])]:decoration-border-hover [&_a:not([data-plain])]:underline-offset-4 hover:[&_a:not([data-plain])]:decoration-text " +
              "[&_:not(pre)>code]:rounded [&_:not(pre)>code]:border [&_:not(pre)>code]:border-border [&_:not(pre)>code]:bg-surface [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-px [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[0.85em] [&_:not(pre)>code]:text-text " +
              "[&_strong]:font-medium [&_strong]:text-text " +
              "[&_ul]:mt-4 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5 [&_ol]:mt-4 [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:pl-5 [&_li]:marker:text-text-tertiary " +
              "[&_table]:mt-5 [&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:border-border [&_th]:py-2.5 [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_th]:text-text [&_td]:border-b [&_td]:border-border [&_td]:py-2.5 [&_td]:pr-4 [&_td]:align-top"
            }>
              {children}
            </div>
          </div>

          {(prev || next) && (
            <nav aria-label="Pages" className="mt-16 grid grid-cols-2 gap-4 border-t border-border pt-5">
              {prev && (
                <Link href={prev.link.href} className="grid gap-1 font-medium leading-snug text-text hover:underline hover:underline-offset-4">
                  <small className="text-xs font-normal text-text-tertiary">← Previous</small>
                  {prev.label}
                </Link>
              )}
              {next && (
                <Link href={next.link.href} className="col-start-2 grid gap-1 text-right font-medium leading-snug text-text hover:underline hover:underline-offset-4">
                  <small className="text-xs font-normal text-text-tertiary">Next →</small>
                  {next.label}
                </Link>
              )}
            </nav>
          )}
        </main>

        {showToc && (
          <aside data-lenis-prevent className={side + " hidden xl:block"}>
            <Toc items={toc} />
          </aside>
        )}
      </div>

      <Footer />
    </div>
  );
}
