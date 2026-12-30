export const WIDGET_TYPES = [
  "issues",
  "projects",
  "tasks",
  "chats",
  "events",
  "shortcuts",
] as const;

export type WidgetType = (typeof WIDGET_TYPES)[number];

/** "half" takes one column on large screens, "full" takes the whole row. */
export type WidgetSize = "half" | "full";

export interface DashboardWidget {
  type: WidgetType;
  size: WidgetSize;
}

/** Widgets in display order. Each type appears at most once. */
export type DashboardLayout = DashboardWidget[];
