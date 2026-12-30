"use client";

import { CircleStopIcon, DiamondIcon, PlayIcon, PlusIcon, SquareIcon } from "lucide-react";

export type FlowStep = {
  id: string;
  label: string;
  kind: "start" | "process" | "decision" | "end";
};

const KIND: Record<FlowStep["kind"], { icon: typeof PlayIcon; name: string; node: string; accent: string }> = {
  start: { icon: PlayIcon, name: "Start", node: "rounded-full", accent: "text-emerald-300 bg-emerald-400/10 border-emerald-400/30" },
  process: { icon: SquareIcon, name: "Process", node: "rounded-lg", accent: "text-sky-300 bg-sky-400/10 border-sky-400/30" },
  decision: { icon: DiamondIcon, name: "Decision", node: "rounded-lg", accent: "text-amber-200 bg-amber-400/10 border-amber-400/30" },
  end: { icon: CircleStopIcon, name: "End", node: "rounded-full", accent: "text-rose-300 bg-rose-400/10 border-rose-400/30" },
};

export default function FlowchartView({
  steps,
  selected,
  onSelect,
  onRename,
  onAdd,
}: {
  steps: FlowStep[];
  selected: string;
  onSelect: (id: string) => void;
  onRename: (id: string, label: string) => void;
  onAdd: (kind: "process" | "decision") => void;
}) {
  const current = steps.find((step) => step.id === selected) ?? steps[0];

  return (
    <section className="grid h-full min-h-0 lg:grid-cols-[minmax(0,1fr)_16rem]">
      {/* Canvas */}
      <div
        className="relative min-h-80 overflow-auto"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}>
        <div className="absolute left-3 top-3 z-10 flex gap-1 rounded-lg border border-border bg-background-secondary/90 p-1 shadow-card backdrop-blur">
          <button type="button" onClick={() => onAdd("process")} className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-text-secondary hover:bg-surface-hover hover:text-text">
            <PlusIcon size={13} aria-hidden /> Process
          </button>
          <button type="button" onClick={() => onAdd("decision")} className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-text-secondary hover:bg-surface-hover hover:text-text">
            <PlusIcon size={13} aria-hidden /> Decision
          </button>
        </div>

        <ol className="flex min-h-full flex-col items-center justify-center px-6 pb-8 pt-16">
          {steps.map((step, index) => {
            const kind = KIND[step.kind];
            const active = step.id === current.id;
            return (
              <li key={step.id} className="flex flex-col items-center">
                {index > 0 && (
                  <svg width="12" height="32" viewBox="0 0 12 32" className="text-white/25" aria-hidden>
                    <line x1="6" y1="0" x2="6" y2="26" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                    <path d="M1 24 L6 31 L11 24" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                )}
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(step.id)}
                  className={"flex min-h-11 min-w-44 items-center gap-2.5 border bg-surface px-4 text-sm shadow-card transition-[border-color,box-shadow] duration-150 " + kind.node + " " + (active ? "border-white/40 shadow-[0_0_0_3px_rgb(255_255_255_/_0.08)]" : "border-border hover:border-border-hover")}>
                  <span className={"flex h-6 w-6 shrink-0 items-center justify-center rounded-md border " + kind.accent}>
                    <kind.icon size={12} strokeWidth={2.25} aria-hidden />
                  </span>
                  <span className="truncate text-text">{step.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Inspector */}
      <aside className="flex flex-col gap-4 border-t border-border bg-background-secondary p-4 lg:border-l lg:border-t-0">
        <div>
          <p className="text-xs text-text-tertiary">Selected node</p>
          <p className={"mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs " + KIND[current.kind].accent}>
            {KIND[current.kind].name}
          </p>
        </div>
        <label className="flex flex-col gap-1.5 text-xs text-text-tertiary">
          Label
          <input
            value={current.label}
            onChange={(event) => onRename(current.id, event.target.value)}
            className="min-h-9 rounded-md border border-border bg-surface px-3 text-sm text-text" />
        </label>
        <p className="text-xs leading-relaxed text-text-tertiary">
          Step {steps.findIndex((step) => step.id === current.id) + 1} of {steps.length}. New steps go before the end node.
        </p>
      </aside>
    </section>
  );
}
