import {
  WIDGET_TYPES,
  type DashboardLayout,
  type DashboardWidget,
  type WidgetSize,
  type WidgetType,
} from "@/types/dashboard.types";

/** Shown until the user arranges their own widgets. */
export const DEFAULT_LAYOUT: DashboardLayout = [
  { type: "issues", size: "half" },
  { type: "tasks", size: "half" },
  { type: "projects", size: "full" },
  { type: "chats", size: "half" },
  { type: "shortcuts", size: "half" },
];

function isWidgetType(value: unknown): value is WidgetType {
  return (WIDGET_TYPES as readonly unknown[]).includes(value);
}

function isWidgetSize(value: unknown): value is WidgetSize {
  return value === "half" || value === "full";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Strict check for a layout sent to the API: known types and sizes, no
 * duplicates, no extra fields. An empty layout is valid.
 */
export function isDashboardLayout(value: unknown): value is DashboardLayout {
  if (!Array.isArray(value) || value.length > WIDGET_TYPES.length) return false;

  const seen = new Set<WidgetType>();
  return value.every((item: unknown) => {
    if (!isRecord(item) || Object.keys(item).length !== 2) return false;
    if (!isWidgetType(item.type) || !isWidgetSize(item.size) || seen.has(item.type)) return false;
    seen.add(item.type);
    return true;
  });
}

/**
 * Tolerant read of a stored layout. Unknown and repeated widgets are dropped.
 * Returns null (use the default) when nothing usable is stored.
 */
export function sanitizeLayout(value: unknown): DashboardLayout | null {
  if (!Array.isArray(value)) return null;

  const widgets = new Map<WidgetType, DashboardWidget>();
  for (const item of value as unknown[]) {
    if (!isRecord(item) || !isWidgetType(item.type) || widgets.has(item.type)) continue;
    widgets.set(item.type, { type: item.type, size: isWidgetSize(item.size) ? item.size : "half" });
  }

  // The user can choose an empty dashboard; one with only unknown widgets is not that.
  if (value.length > 0 && widgets.size === 0) return null;
  return [...widgets.values()];
}

export function isSameLayout(a: DashboardLayout | null, b: DashboardLayout | null) {
  if (a === null || b === null) return a === b;
  return a.length === b.length
    && a.every((widget, index) => widget.type === b[index].type && widget.size === b[index].size);
}
