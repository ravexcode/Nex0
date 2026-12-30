import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDownIcon, ArrowUpIcon, Columns2Icon, GripVerticalIcon, RectangleHorizontalIcon, XIcon } from "lucide-react";

import { WIDGETS } from "@/components/dashboard/widgets/widget-contents";
import type { DashboardWidget } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";

interface Props {
  widget: DashboardWidget;
  user: UserData;
  editing: boolean;
  isFirst: boolean;
  isLast: boolean;
  onMove: (offset: -1 | 1) => void;
  onResize: () => void;
  onRemove: () => void;
}

export const widgetHandleId = (type: string) => `widget-handle-${type}`;

const toolClass =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-colors duration-150 hover:bg-surface-active hover:text-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:hover:text-text-tertiary";

export default function WidgetCard({ widget, user, editing, isFirst, isLast, onMove, onResize, onRemove }: Props) {
  const { title, action, Content } = WIDGETS[widget.type];
  const isFull = widget.size === "full";
  const titleId = `widget-title-${widget.type}`;

  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    isOver,
    index,
    activeIndex,
  } = useSortable({ id: widget.type, disabled: !editing });

  const isDropTarget = isOver && activeIndex !== -1 && activeIndex !== index;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`relative min-w-0 ${isFull ? "@2xl:col-span-2" : ""} ${isDragging ? "z-10" : ""}`}>
      {isDropTarget && <DropMarker isFull={isFull} isAfter={activeIndex < index} />}

      <article
        aria-labelledby={titleId}
        className={
          "flex h-full flex-col rounded-xl border bg-surface " +
          (isDragging ? "border-main shadow-pop" : editing ? "border-dashed border-border-hover shadow-card" : "border-border shadow-card")
        }>
        <header className="flex min-h-11 items-center justify-between gap-2 border-b border-border px-4">
          <div className="flex min-w-0 items-center gap-1">
            {editing && (
              <button
                type="button"
                id={widgetHandleId(widget.type)}
                ref={setActivatorNodeRef}
                {...attributes}
                {...listeners}
                aria-label={`Drag to move ${title}`}
                // globals.css sets touch-action on every button outside a layer, so this needs !.
                className={`${toolClass} -ml-2 touch-none! select-none ${isDragging ? "cursor-grabbing!" : "cursor-grab!"}`}>
                <GripVerticalIcon size={16} aria-hidden />
              </button>
            )}
            <h3 id={titleId} className="truncate text-sm font-medium text-text">{title}</h3>
          </div>

          {editing ? (
            <div role="group" aria-label={`Edit ${title}`} className="-mr-2 flex shrink-0 items-center">
              {/* aria-disabled, not disabled: focus stays here when the widget reaches an end. */}
              <button
                type="button"
                aria-label={`Move ${title} earlier`}
                aria-disabled={isFirst}
                onClick={() => { if (!isFirst) onMove(-1); }}
                className={toolClass}>
                <ArrowUpIcon size={16} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={`Move ${title} later`}
                aria-disabled={isLast}
                onClick={() => { if (!isLast) onMove(1); }}
                className={toolClass}>
                <ArrowDownIcon size={16} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={isFull ? `Make ${title} half width` : `Make ${title} full width`}
                title={isFull ? "Half width" : "Full width"}
                onClick={onResize}
                // One column on narrow screens: both sizes look the same there.
                className={`${toolClass} hidden! @2xl:inline-flex!`}>
                {isFull ? <Columns2Icon size={16} aria-hidden /> : <RectangleHorizontalIcon size={16} aria-hidden />}
              </button>
              <button
                type="button"
                aria-label={`Remove ${title}`}
                title="Remove"
                onClick={onRemove}
                className={`${toolClass} hover:text-danger!`}>
                <XIcon size={16} aria-hidden />
              </button>
            </div>
          ) : action && (
            <Link
              href={action.href}
              className="shrink-0 text-xs text-text-tertiary transition-colors duration-150 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              {action.label}<span className="sr-only">: {title}</span>
            </Link>
          )}
        </header>

        {/* inert: nothing inside can be clicked or focused while arranging. */}
        <div inert={editing} className={`@container p-2 ${editing ? "opacity-60" : ""}`}>
          <Content user={user} size={widget.size} />
        </div>
      </article>
    </li>
  );
}

/** Line in the gap where the dragged widget will land. */
function DropMarker({ isFull, isAfter }: { isFull: boolean; isAfter: boolean }) {
  const row = `inset-x-0 h-0.5 ${isAfter ? "-bottom-[7px]" : "-top-[7px]"}`;
  const column = `@2xl:inset-y-0 @2xl:h-auto @2xl:w-0.5 ${isAfter ? "@2xl:left-auto @2xl:-right-[7px]" : "@2xl:right-auto @2xl:-left-[7px]"}`;
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute rounded-full bg-main forced-colors:bg-[Highlight] ${row} ${isFull ? "" : column}`}
    />
  );
}
