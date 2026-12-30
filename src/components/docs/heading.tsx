/** Section headings with a "#" link, like docs sites. */

export function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="group mt-13 scroll-mt-20 border-t border-border pt-5 text-[22px] font-semibold leading-snug tracking-[-0.02em] text-balance text-text">
      {children}
      <a href={`#${id}`} aria-label="Link to this section" className="ml-2 font-normal text-text-tertiary no-underline! opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100">#</a>
    </h2>
  );
}

export function H3({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h3 id={id} className="group mt-8 scroll-mt-20 text-[17px] font-semibold tracking-[-0.01em] text-text">
      {children}
      <a href={`#${id}`} aria-label="Link to this section" className="ml-2 font-normal text-text-tertiary no-underline! opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100">#</a>
    </h3>
  );
}
