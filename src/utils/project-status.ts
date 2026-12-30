// One color per project status, shared by cards, pickers and profiles.
export const PROJECT_STATUS_DOT: Record<string, string> = {
  "Backlog": "bg-text-tertiary",
  "Planning": "bg-sky-400",
  "In progress": "bg-amber-400",
  "On Hold": "bg-red-400",
  "Done": "bg-main text-on-main",
};

export function statusDot(status: string | undefined) {
  return PROJECT_STATUS_DOT[status ?? ""] ?? "bg-text-tertiary";
}
