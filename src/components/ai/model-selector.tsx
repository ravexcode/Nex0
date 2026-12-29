"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";

export type SelectorModel = {
  providerKey: string;
  providerName: string;
  model: string;
  displayName: string;
  group: string;
};

type Props = {
  models: SelectorModel[];
  selected: SelectorModel | null;
  onSelect: (model: SelectorModel) => void;
};

function modelKey(model: SelectorModel) {
  return `${model.providerKey}:${model.model}`;
}

export default function ModelSelector({ models, selected, onSelect }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return models;
    return models.filter((model) => {
      const haystack = [
        model.displayName,
        model.model,
        model.group,
        model.providerName,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [models, query]);

  const groups = useMemo(() => {
    const order: string[] = [];
    const byGroup = new Map<string, SelectorModel[]>();
    for (const model of filtered) {
      if (!byGroup.has(model.group)) {
        order.push(model.group);
        byGroup.set(model.group, []);
      }
      byGroup.get(model.group)!.push(model);
    }
    return order.map((group) => ({ group, models: byGroup.get(group)! }));
  }, [filtered]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    searchRef.current?.focus();

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex max-w-72 items-center gap-1.5 rounded-full border border-border bg-surface-hover px-3 py-1 text-sm text-text cursor-pointer hover:border-border-hover">
        <span className="truncate">
          {selected ? selected.displayName : "Select model"}
        </span>
        <IconChevronDown size={14} className="shrink-0 text-text-secondary" />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-20 mb-2 flex w-80 max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[0_12px_32px_rgb(0_0_0_/_0.45)]">
          <div className="border-b border-border px-3 py-2">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search models"
              aria-label="Search models"
              className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-secondary"
            />
          </div>

          <div
            role="listbox"
            aria-label="Models"
            className="max-h-72 overflow-y-auto py-1">
            {groups.length === 0 ? (
              <p className="px-3 py-3 text-sm text-text-secondary">
                No models match
              </p>
            ) : (
              groups.map(({ group, models: groupModels }) => (
                <div key={group} className="px-1.5 py-1">
                  <p className="px-2 pb-1 text-xs text-text-secondary">{group}</p>
                  {groupModels.map((model) => {
                    const isSelected =
                      selected !== null && modelKey(selected) === modelKey(model);
                    return (
                      <button
                        key={modelKey(model)}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSelect(model);
                          setOpen(false);
                        }}
                        className={
                          "flex w-full items-center rounded-lg px-2 py-1.5 text-left text-sm duration-150 cursor-pointer " +
                          (isSelected
                            ? "bg-surface-active text-text"
                            : "text-text hover:bg-surface-hover")
                        }>
                        <span className="truncate">{model.displayName}</span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
