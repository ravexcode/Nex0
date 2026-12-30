"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, GripVerticalIcon } from "lucide-react";

type State = "Backlog" | "In progress" | "Done";

type Card = {
  id: string;
  title: string;
  state: State;
  priority: "Low" | "Medium" | "High";
};

const COLUMNS: Array<{ id: State; dot: string }> = [
  { id: "Backlog", dot: "bg-white/30" },
  { id: "In progress", dot: "bg-amber-400" },
  { id: "Done", dot: "bg-emerald-400" },
];

const PRIORITY: Record<Card["priority"], string> = {
  High: "border-red-400/30 bg-red-400/10 text-red-300",
  Medium: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  Low: "border-white/10 bg-white/5 text-text-secondary",
};

const PEOPLE = ["RM", "AL", "JS"];

export default function KanbanView({
  cards,
  onMove,
  onOpen,
}: {
  cards: Card[];
  onMove: (id: string, state: State) => void;
  onOpen: (id: string) => void;
}) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<State | null>(null);

  function shift(card: Card, direction: 1 | -1) {
    const index = COLUMNS.findIndex((column) => column.id === card.state);
    const next = COLUMNS[index + direction];
    if (next) onMove(card.id, next.id);
  }

  return (
    <section className="grid h-full min-h-0 gap-3 p-4 md:grid-cols-3">
      {COLUMNS.map((column, columnIndex) => {
        const items = cards.filter((card) => card.state === column.id);
        return (
          <div
            key={column.id}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(column.id);
            }}
            onDragLeave={() => setOver((current) => current === column.id ? null : current)}
            onDrop={() => {
              if (dragging) onMove(dragging, column.id);
              setDragging(null);
              setOver(null);
            }}
            className={"flex min-h-40 flex-col rounded-xl border p-2 transition-colors duration-150 " + (over === column.id ? "border-white/25 bg-white/[0.04]" : "border-border bg-background-secondary")}>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <span className={"h-2 w-2 rounded-full " + column.dot} aria-hidden />
              <h2 className="text-sm font-medium text-text">{column.id}</h2>
              <span className="ml-auto rounded-md bg-white/5 px-1.5 text-xs tabular-nums text-text-tertiary">{items.length}</span>
            </div>

            <ul className="mt-1 flex flex-1 flex-col gap-2">
              {items.map((card, index) => (
                <li
                  key={card.id}
                  draggable
                  onDragStart={() => setDragging(card.id)}
                  onDragEnd={() => {
                    setDragging(null);
                    setOver(null);
                  }}
                  className={"group rounded-lg border border-border bg-surface p-3 shadow-card transition-[opacity,border-color] duration-150 hover:border-border-hover " + (dragging === card.id ? "opacity-40" : "")}>
                  <div className="flex items-center gap-2 text-xs text-text-tertiary">
                    <GripVerticalIcon size={14} className="-ml-1 cursor-grab text-text-tertiary/60" aria-hidden />
                    {card.id}
                    <span className={"ml-auto rounded-full border px-1.5 py-px text-[11px] " + PRIORITY[card.priority]}>{card.priority}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpen(card.id)}
                    className="mt-2 block w-full text-left text-sm leading-snug text-text hover:underline">
                    {card.title}
                  </button>
                  <div className="mt-3 flex items-center">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-text">
                      {PEOPLE[index % PEOPLE.length]}
                    </span>
                    <div className="ml-auto flex gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                      <button
                        type="button"
                        aria-label={`Move ${card.id} back`}
                        disabled={columnIndex === 0}
                        onClick={() => shift(card, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-text-secondary hover:text-text disabled:opacity-30">
                        <ChevronLeftIcon size={14} aria-hidden />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${card.id} forward`}
                        disabled={columnIndex === COLUMNS.length - 1}
                        onClick={() => shift(card, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-text-secondary hover:text-text disabled:opacity-30">
                        <ChevronRightIcon size={14} aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
              {items.length === 0 && (
                <li className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-3 py-6 text-xs text-text-tertiary">
                  Drop a card here
                </li>
              )}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
