"use client";

import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { CheckIcon, PlusIcon, RotateCcwIcon, SlidersHorizontalIcon } from "lucide-react";

import { useDashboardLayout } from "@/components/dashboard/widgets/use-dashboard-layout";
import WidgetCard, { widgetHandleId } from "@/components/dashboard/widgets/widget-card";
import { WIDGETS } from "@/components/dashboard/widgets/widget-contents";
import { WIDGET_TYPES, type WidgetType } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";

const buttonClass =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-text-secondary transition-colors duration-150 hover:border-border-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";

const addButtonId = (type: WidgetType) => `add-widget-${type}`;
const titleOf = (id: UniqueIdentifier) => WIDGETS[id as WidgetType].title;

// Widgets differ in width, so shifting them live would show a layout that is not
// the result. They stay still and WidgetCard draws a line where the drop lands.
const keepInPlace = () => null;

// Widgets differ in size: use the one under the pointer, then the closest
// (between widgets, or moving with the keyboard).
const detectCollision: CollisionDetection = (args) => {
  const under = pointerWithin(args);
  return under.length > 0 ? under : closestCenter(args);
};

/** After React has updated the list, so elements that just appeared exist. */
function focusAfterUpdate(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

interface Props {
  user: UserData;
  snackbar: React.RefObject<null>;
}

export default function WidgetsSection({ user, snackbar }: Props) {
  const { widgets, isDefault, change, save } = useDashboardLayout(user, snackbar);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  const sensors = useSensors(
    // Covers touch too: the handle has touch-action none, so dragging it never scrolls.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const missing = WIDGET_TYPES.filter((type) => !widgets.some((widget) => widget.type === type));
  const positionOf = (id: UniqueIdentifier) => widgets.findIndex((widget) => widget.type === id);
  const place = (index: number) => `position ${index + 1} of ${widgets.length}`;

  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= widgets.length) return;
    change(arrayMove(widgets, from, to));
  }

  function moveWithButton(from: number, offset: -1 | 1) {
    const { type } = widgets[from];
    move(from, from + offset);
    setMessage(`${titleOf(type)} moved to ${place(from + offset)}.`);
    requestAnimationFrame(() => {
      document.getElementById(widgetHandleId(type))?.closest("li")?.scrollIntoView({ block: "nearest" });
    });
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over) move(positionOf(active.id), positionOf(over.id));
  }

  function resize(type: WidgetType) {
    change(widgets.map((widget) =>
      widget.type === type ? { ...widget, size: widget.size === "full" ? "half" : "full" } : widget
    ));
  }

  function remove(type: WidgetType) {
    change(widgets.filter((widget) => widget.type !== type));
    setMessage(`${titleOf(type)} removed.`);
    focusAfterUpdate(addButtonId(type));
  }

  function add(type: WidgetType) {
    change([...widgets, { type, size: "half" }]);
    setMessage(`${titleOf(type)} added.`);
    focusAfterUpdate(widgetHandleId(type));
  }

  function reset() {
    change(null);
    setMessage("Widgets are back to the default.");
  }

  function toggleEditing() {
    if (editing) save();
    setEditing(!editing);
    setMessage("");
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${titleOf(active.id)}, ${place(positionOf(active.id))}.`,
    onDragOver: ({ active, over }) =>
      over ? `${titleOf(active.id)} will move to ${place(positionOf(over.id))}.` : undefined,
    onDragEnd: ({ active, over }) =>
      `${titleOf(active.id)} dropped at ${place(positionOf(over?.id ?? active.id))}.`,
    onDragCancel: ({ active }) => `Move cancelled. ${titleOf(active.id)} is back in its place.`,
  };

  return (
    <section aria-labelledby="widgets-title" className="@container flex flex-col gap-4">
      <p role="status" className="sr-only">{message}</p>

      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <h2 id="widgets-title" className="text-sm font-medium text-text">Widgets</h2>
        <div className="flex items-center gap-2">
          {editing && (
            <button type="button" onClick={reset} aria-disabled={isDefault} className={`${buttonClass} aria-disabled:opacity-50`}>
              <RotateCcwIcon size={14} aria-hidden />
              Reset to default
            </button>
          )}
          {/* One button for both states, so focus stays on it. */}
          <button type="button" onClick={toggleEditing} className={buttonClass}>
            {editing ? <CheckIcon size={14} aria-hidden /> : <SlidersHorizontalIcon size={14} aria-hidden />}
            {editing ? "Done" : "Customize"}
          </button>
        </div>
      </div>

      {editing && missing.length > 0 && (
        <div role="group" aria-label="Add a widget" className="flex flex-wrap items-center gap-2">
          {missing.map((type) => (
            <button key={type} type="button" id={addButtonId(type)} onClick={() => add(type)} className={buttonClass}>
              <PlusIcon size={14} aria-hidden />
              <span className="sr-only">Add </span>{titleOf(type)}
            </button>
          ))}
        </div>
      )}

      {widgets.length > 0 ? (
        <DndContext
          id="dashboard-widgets"
          sensors={sensors}
          collisionDetection={detectCollision}
          onDragEnd={handleDragEnd}
          accessibility={{
            announcements,
            screenReaderInstructions: {
              draggable: "Press Space to pick up the widget, the arrow keys to move it, Space to drop it, or Escape to cancel.",
            },
          }}>
          <SortableContext items={widgets.map((widget) => widget.type)} strategy={keepInPlace}>
            <ul className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
              {widgets.map((widget, index) => (
                <WidgetCard
                  key={widget.type}
                  widget={widget}
                  user={user}
                  editing={editing}
                  isFirst={index === 0}
                  isLast={index === widgets.length - 1}
                  onMove={(offset) => moveWithButton(index, offset)}
                  onResize={() => resize(widget.type)}
                  onRemove={() => remove(widget.type)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-text-tertiary">
          {editing ? "No widgets. Add one above." : "No widgets. Choose Customize to add some."}
        </p>
      )}
    </section>
  );
}
