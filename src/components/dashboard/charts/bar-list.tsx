export interface BarItem {
  key: string;
  label: string;
  value: number;
  /** Full length of this row. */
  max: number;
  /** Text at the end of the row. Defaults to the value. */
  valueText?: string;
  /** Tailwind background class of a dot that repeats the app's color for this item. */
  dot?: string;
}

interface Props {
  items: BarItem[];
  /** Shows the unfilled part, for values that are a share of `max`. */
  showTrack?: boolean;
}

/**
 * Horizontal bars. Every row prints its name and value as text, so the bars are
 * decoration for assistive technology and one color is enough.
 */
export default function BarList({ items, showTrack = false }: Props) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-3 text-xs">
          <span className="flex min-w-0 items-center gap-2 text-text-secondary">
            {item.dot && <span className={`size-2 shrink-0 rounded-full ${item.dot}`} aria-hidden />}
            <span className="truncate" title={item.label}>{item.label}</span>
          </span>
          <span className={`h-2 overflow-hidden rounded-r ${showTrack ? "bg-surface-active" : ""}`} aria-hidden>
            {item.value > 0 && (
              <span
                className="block h-full min-w-1 rounded-r bg-text-secondary forced-colors:bg-[CanvasText]"
                style={{ width: `${(item.value / item.max) * 100}%` }}
              />
            )}
          </span>
          <span className="min-w-6 text-right font-medium text-text tabular-nums">{item.valueText ?? item.value}</span>
        </li>
      ))}
    </ul>
  );
}
