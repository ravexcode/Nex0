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
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react";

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

/** Small monochrome provider badge: its initial in a rounded square. */
export function ProviderMark({ name }: { name?: string }) {
  return (
    <span
      aria-hidden
      className="flex size-5 shrink-0 items-center justify-center rounded-md border border-border-hover bg-surface-active text-[10px] font-semibold uppercase text-text">
      {name ? name.trim().charAt(0) : "?"}
    </span>
  );
}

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
    if (!open) return;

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
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const options = Array.from(
        listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [],
      );
      if (options.length === 0) return;
      event.preventDefault();
      const index = options.indexOf(document.activeElement as HTMLButtonElement);
      const next =
        event.key === "ArrowDown"
          ? options[index + 1] ?? options[0]
          : index <= 0
            ? options[options.length - 1]
            : options[index - 1];
      next.focus();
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
    <div ref={rootRef} className="relative min-w-0">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!open) setQuery("");
          setOpen((value) => !value);
        }}
        aria-label={selected ? `Model: ${selected.displayName} (${selected.providerName})` : "Select model"}
        title={selected ? `${selected.providerName} / ${selected.displayName}` : undefined}
        className="inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full px-2 text-sm text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-expanded:bg-surface-hover aria-expanded:text-text sm:max-w-64">
        <ProviderMark name={selected?.providerName} />
        <span className="truncate">
          {selected ? selected.displayName : "Select model"}
        </span>
        <ChevronDownIcon
          size={14}
          aria-hidden
          className={"shrink-0 text-text-tertiary transition-transform duration-150 motion-reduce:transition-none " + (open ? "rotate-180" : "")}
        />
      </button>

      {open &&
        placement &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className="fixed z-50 flex flex-col overflow-hidden rounded-xl border border-border-hover bg-surface shadow-pop motion-safe:animate-fade-in motion-safe:animate-duration-150">
            <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5">
              <SearchIcon size={14} className="shrink-0 text-text-tertiary" aria-hidden />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search models"
                aria-label="Search models"
                className="w-full bg-transparent text-sm text-text outline-none placeholder:text-text-tertiary [&::-webkit-search-cancel-button]:hidden"
              />
            </div>

            <div
              ref={listRef}
              role="listbox"
              aria-label="Models"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
              {groups.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-text-tertiary">
                  No models match &ldquo;{query}&rdquo;
                </p>
              ) : (
                groups.map(({ group, models: groupModels }) => (
                  <div key={group} className="px-1.5 py-1">
                    <p className="px-2 pt-1 pb-1 text-[11px] font-medium tracking-wide text-text-tertiary uppercase">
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
                            "flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors duration-150 outline-none focus-visible:bg-surface-active " +
                            (isSelected
                              ? "bg-surface-active font-medium text-text"
                              : "text-text-secondary hover:bg-surface-hover hover:text-text")
                          }>
                          <ProviderMark name={model.providerName} />
                          <span className="min-w-0 flex-1 truncate">{model.displayName}</span>
                          {isSelected && (
                            <CheckIcon size={14} strokeWidth={2.25} className="shrink-0 text-text" aria-hidden />
                          )}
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
