"use client";

import type { ReactNode } from "react";

export type SettingsSection = {
  id: string;
  label: string;
};

export function SettingsShell({
  title,
  description,
  sections,
  active,
  onSelect,
  children,
}: {
  title: string;
  description: string;
  sections: SettingsSection[];
  active: string;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 pb-20 md:flex-row md:items-start md:gap-10 md:px-8 md:py-8 md:pb-8">
      <nav aria-label="Settings sections" className="md:sticky md:top-8 md:w-52 md:shrink-0">
        <h1 className="text-xl font-semibold tracking-tight text-text">{title}</h1>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
        <div className="mt-4 flex gap-1 overflow-x-auto pb-1 md:mt-6 md:flex-col md:overflow-visible md:pb-0">
          {sections.map((section) => {
            const selected = section.id === active;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={selected ? "page" : undefined}
                onClick={() => onSelect(section.id)}
                className={
                  "min-h-10 shrink-0 rounded-md px-3 text-left text-sm transition-colors duration-150 " +
                  (selected
                    ? "bg-surface-active text-text"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text")
                }>
                {section.label}
              </button>
            );
          })}
        </div>
      </nav>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}

export function SettingsPanel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface">
      <header className="border-b border-border px-4 py-4 md:px-6">
        <h2 className="text-base font-medium text-text">{title}</h2>
        <p className="mt-1 text-sm text-text-secondary">{description}</p>
      </header>
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
}

export function SettingsRow({
  title,
  description,
  htmlFor,
  children,
  danger,
  icon,
}: {
  title: string;
  description: string;
  htmlFor?: string;
  children: ReactNode;
  danger?: boolean;
  /** Optional mark shown before the title, such as a provider logo. */
  icon?: ReactNode;
}) {
  const labelClass = danger ? "text-danger" : "text-text";
  return (
    <div className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-start md:justify-between md:gap-8 md:px-6">
      <div className={"min-w-0 md:max-w-sm" + (icon ? " flex items-start gap-3" : "")}>
        {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
        <div className="min-w-0">
          {htmlFor ? (
            <label htmlFor={htmlFor} className={`block text-sm font-medium ${labelClass}`}>
              {title}
            </label>
          ) : (
            <p className={`text-sm font-medium ${labelClass}`}>{title}</p>
          )}
          <p className="mt-1 text-sm text-text-secondary">{description}</p>
        </div>
      </div>
      <div className="flex w-full min-w-0 flex-col items-stretch gap-2 md:w-72 md:items-end">{children}</div>
    </div>
  );
}

export function SettingsActions({
  dirty,
  saving,
  onCancel,
  saveLabel = "Save",
}: {
  dirty: boolean;
  saving?: boolean;
  onCancel: () => void;
  saveLabel?: string;
}) {
  return (
    <div className="flex justify-end gap-2 px-4 py-4 md:px-6">
      <button
        type="button"
        onClick={onCancel}
        disabled={!dirty || saving}
        className="min-h-10 rounded-md border border-border px-4 text-sm text-text hover:bg-surface-hover disabled:opacity-50">
        Cancel
      </button>
      <button
        type="submit"
        disabled={!dirty || saving}
        className="min-h-10 rounded-md bg-main px-4 text-sm font-medium text-on-main disabled:opacity-50">
        {saving ? "Saving…" : saveLabel}
      </button>
    </div>
  );
}

export const settingsControlClass =
  "min-h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-text placeholder:text-text-secondary";
