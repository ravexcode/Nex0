"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpIcon, HammerIcon, MessageSquareIcon } from "lucide-react";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function ModeToggle({
  buildMode,
  onChange,
}: {
  buildMode: boolean;
  onChange: (value: boolean) => void;
}) {
  const option = (active: boolean) =>
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-xs font-medium transition-colors duration-150 " +
    focusRing +
    " " +
    (active
      ? "bg-surface-active text-text shadow-card"
      : "text-text-tertiary hover:text-text");

  return (
    <div
      role="radiogroup"
      aria-label="Mode"
      className="inline-flex items-center gap-0.5 rounded-md border border-border bg-background p-0.5">
      <button
        type="button"
        role="radio"
        aria-checked={!buildMode}
        onClick={() => onChange(false)}
        className={option(!buildMode)}>
        <MessageSquareIcon size={13} strokeWidth={2} aria-hidden />
        Chat
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={buildMode}
        onClick={() => onChange(true)}
        className={option(buildMode)}>
        <HammerIcon size={13} strokeWidth={2} aria-hidden />
        Build
      </button>
    </div>
  );
}

export function AutoBuildSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="group inline-flex min-h-7 cursor-pointer items-center gap-2 text-xs text-text-secondary select-none">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border border-border-hover bg-surface-active transition-colors duration-150 peer-checked:border-main peer-checked:bg-main peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus after:ml-0.5 after:size-2.5 after:rounded-full after:bg-text-secondary after:transition-transform after:duration-150 peer-checked:after:translate-x-3 peer-checked:after:bg-on-main"
      />
      Auto-build
    </label>
  );
}

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  busy: boolean;
  disabled?: boolean;
  placeholder: string;
  /** Controls above the text field (mode toggle, auto-build). */
  toolbar?: ReactNode;
  /** Controls beside the send button (model selector or model label). */
  footer?: ReactNode;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

const MAX_HEIGHT = 240;

export default function Composer({
  value,
  onChange,
  onSubmit,
  busy,
  disabled,
  placeholder,
  toolbar,
  footer,
  textareaRef,
}: ComposerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const localRef = useRef<HTMLTextAreaElement>(null);
  const ref = textareaRef ?? localRef;

  const canSend = !busy && !disabled && value.trim().length > 0;

  // field-sizing: content handles growth natively; fall back to measuring.
  useEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value, ref]);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    // Enter confirms IME composition; do not send half-composed text.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (canSend) formRef.current?.requestSubmit();
  };

  const handleSubmit = (event: FormEvent) => {
    if (!canSend) {
      event.preventDefault();
      return;
    }
    onSubmit(event);
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-busy={busy || undefined}
      className="group/composer flex w-full flex-col gap-2 rounded-2xl border border-border-hover bg-surface p-2 shadow-raised transition-[border-color,box-shadow] duration-150 focus-within:border-text-tertiary">
      {toolbar && <div className="flex flex-wrap items-center gap-3 px-1 pt-0.5">{toolbar}</div>}

      <label htmlFor="ai-composer" className="sr-only">
        Message
      </label>
      <textarea
        id="ai-composer"
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        readOnly={disabled}
        aria-describedby="ai-composer-hint"
        enterKeyHint="send"
        className="field-sizing-content block max-h-60 min-h-11 w-full resize-none overflow-y-auto bg-transparent px-2 py-2 text-[15px] leading-6 text-text outline-none placeholder:text-text-tertiary read-only:cursor-not-allowed"
      />

      <div className="flex items-center justify-between gap-2 pl-1">
        <div className="flex min-w-0 items-center gap-2 text-sm">{footer}</div>

        <div className="flex shrink-0 items-center gap-2">
          <span id="ai-composer-hint" className="hidden text-xs text-text-tertiary sm:inline">
            <kbd className="font-sans">Enter</kbd> to send, <kbd className="font-sans">Shift</kbd> + <kbd className="font-sans">Enter</kbd> for a new line
          </span>
          <button
            type="submit"
            disabled={!canSend}
            aria-label={busy ? "Waiting for response" : "Send message"}
            className={
              "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-main text-on-main transition-[background-color,opacity,transform] duration-150 hover:bg-main-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 " +
              focusRing +
              (busy ? " disabled:cursor-wait disabled:opacity-100" : "")
            }>
            {busy ? (
              <span
                className="size-4 rounded-full border-2 border-on-main/25 border-t-on-main motion-safe:animate-spin"
                aria-hidden
              />
            ) : (
              <ArrowUpIcon size={18} strokeWidth={2.25} aria-hidden />
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
