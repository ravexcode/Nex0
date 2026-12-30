/**
 * Skeleton primitives. Placeholders are decorative: the region that holds them
 * owns aria-busy + a status message (see components/screens/skeletons.tsx).
 * Shimmer lives in animations.css (.skeleton) and only runs without reduced motion.
 */

type SkeletonProps = {
  className?: string;
  style?: React.CSSProperties;
};

/** A filled block. Size it with Tailwind classes (h-*, w-*, rounded-*). */
export function Skeleton({ className = "", style }: SkeletonProps) {
  return <span aria-hidden className={"skeleton block rounded-md " + className} style={style} />;
}

/** One text line: a bar sized like a line of the given text size. */
export function SkeletonText({
  className = "",
  width = "100%",
}: SkeletonProps & { width?: string }) {
  return (
    <span aria-hidden className={"flex h-[1lh] items-center " + className}>
      <span className="skeleton block h-[0.7em] rounded-full" style={{ width }} />
    </span>
  );
}

/** A few text lines with a shorter last line, like a paragraph. */
export function SkeletonLines({
  lines = 3,
  className = "",
}: SkeletonProps & { lines?: number }) {
  const widths = ["100%", "92%", "84%", "96%", "68%"];
  return (
    <span aria-hidden className={"flex flex-col " + className}>
      {Array.from({ length: lines }, (_, index) => (
        <SkeletonText
          key={index}
          width={index === lines - 1 && lines > 1 ? "62%" : widths[index % widths.length]}
        />
      ))}
    </span>
  );
}

export function SkeletonCircle({ className = "size-8" }: SkeletonProps) {
  return <Skeleton className={"shrink-0 rounded-full " + className} />;
}

/** The app's card surface with skeleton content inside. */
export function SkeletonCard({ className = "", children }: SkeletonProps & { children?: React.ReactNode }) {
  return (
    <div className={"rounded-xl border border-border bg-surface shadow-card " + className}>
      {children}
    </div>
  );
}

/*
 * Sample components: the real control's chrome (border, surface, radius, height)
 * with ghost text inside, so a loading page reads as its UI instead of grey blocks.
 */

/** A button: primary is main-tinted, the rest outlined. Size with h-* / w-*. */
export function GhostButton({ className = "", primary = false, icon = false }: SkeletonProps & { primary?: boolean; icon?: boolean }) {
  return (
    <span
      aria-hidden
      className={
        "flex shrink-0 items-center justify-center gap-2 rounded-md px-3 " +
        (primary ? "bg-main/25 " : "border border-border bg-surface ") +
        className
      }>
      {icon && <span className="skeleton block size-3.5 rounded" />}
      <span className="skeleton block h-2 w-1/2 max-w-20 rounded-full" />
    </span>
  );
}

/** A text field or select. `area` for a textarea (lines at the top). */
export function GhostInput({ className = "", area = false }: SkeletonProps & { area?: boolean }) {
  return (
    <span
      aria-hidden
      className={
        "flex rounded-md border border-border bg-background-secondary px-3 " +
        (area ? "flex-col gap-2 py-3 " : "items-center ") +
        className
      }>
      <span className="skeleton block h-2 w-2/5 rounded-full" />
      {area && <span className="skeleton block h-2 w-3/5 rounded-full" />}
    </span>
  );
}

/** A tag/badge pill. */
export function GhostChip({ className = "w-14", tone = "neutral" }: SkeletonProps & { tone?: "neutral" | "main" }) {
  return (
    <span
      aria-hidden
      className={
        "flex h-6 shrink-0 items-center justify-center rounded-full border px-2.5 " +
        (tone === "main" ? "border-main/40 bg-main/15 " : "border-border bg-surface ") +
        className
      }>
      <span className="skeleton block h-1.5 w-full rounded-full" />
    </span>
  );
}

/** An avatar: ring + a dim initial-sized dot, not a solid disc. */
export function GhostAvatar({ className = "size-8" }: SkeletonProps) {
  return (
    <span aria-hidden className={"flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-hover " + className}>
      <span className="skeleton block size-2/5 rounded-full" />
    </span>
  );
}
