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
