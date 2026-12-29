"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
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

type MenuPlacement = {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
};

function modelKey(model: SelectorModel) {
  return `${model.providerKey}:${model.model}`;
}

export default function ModelSelector({ models, selected, onSelect }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [placement, setPlacement] = useState<MenuPlacement | null>(null);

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

  useLayoutEffect(() => {
    if (!open) {
      setPlacement(null);
      return;
    }

    const place = () => {
      const button = buttonRef.current;
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const gap = 8;
      const margin = 12;
      const spaceAbove = rect.top - margin - gap;
      const spaceBelow = window.innerHeight - rect.bottom - margin - gap;
      const openUp = spaceAbove >= 220 || spaceAbove >= spaceBelow;
      const available = Math.max(160, openUp ? spaceAbove : spaceBelow);
      const width = Math.min(320, window.innerWidth - margin * 2);
      const left = Math.min(
        Math.max(margin, rect.left),
        window.innerWidth - width - margin,
      );

      setPlacement({
        left,
        width,
        maxHeight: available,
        ...(openUp
          ? { bottom: window.innerHeight - rect.top + gap }
          : { top: rect.bottom + gap }),
      });
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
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

  useEffect(() => {
    if (!open || !placement) return;
    const list = listRef.current;
    const row = selectedRef.current;
    if (!list || !row) return;
    const listBox = list.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    if (rowBox.top < listBox.top) {
      list.scrollTop -= listBox.top - rowBox.top;
    } else if (rowBox.bottom > listBox.bottom) {
      list.scrollTop += rowBox.bottom - listBox.bottom;
    }
  }, [open, placement, query]);

  const menuStyle: CSSProperties | undefined = placement
    ? {
        left: placement.left,
        width: placement.width,
        maxHeight: placement.maxHeight,
        top: placement.top,
        bottom: placement.bottom,
      }
    : undefined;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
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

      {open &&
        placement &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="fixed z-50 flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[0_12px_32px_rgb(0_0_0_/_0.45)]">
            <div className="shrink-0 border-b border-border px-3 py-2">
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
              ref={listRef}
              role="listbox"
              aria-label="Models"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
              {groups.length === 0 ? (
                <p className="px-3 py-3 text-sm text-text-secondary">
                  No models match
                </p>
              ) : (
                groups.map(({ group, models: groupModels }) => (
                  <div key={group} className="px-1.5 py-1">
                    <p className="px-2 pb-1 text-xs text-text-secondary">
                      {group}
                    </p>
                    {groupModels.map((model) => {
                      const isSelected =
                        selected !== null &&
                        modelKey(selected) === modelKey(model);
                      return (
                        <button
                          key={modelKey(model)}
                          ref={isSelected ? selectedRef : undefined}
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
                              ? "bg-white/12 font-medium text-text"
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
          </div>,
          document.body,
        )}
    </div>
  );
}
