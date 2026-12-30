interface Props {
  title: string;
  /** The number the chart breaks down, already formatted. */
  summary?: string;
  /** Replaces the chart when there is nothing to plot. */
  empty?: React.ReactNode;
  children: React.ReactNode;
}

export default function ChartCard({ title, summary, empty, children }: Props) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-card">
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium text-text">{title}</h3>
        {!empty && summary && <p className="shrink-0 text-xs text-text-tertiary tabular-nums">{summary}</p>}
      </header>
      {empty
        ? <p className="flex flex-1 items-center justify-center py-6 text-center text-sm text-text-tertiary">{empty}</p>
        : children}
    </article>
  );
}
