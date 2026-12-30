"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpIcon, HammerIcon, MessageSquareIcon, MicIcon, SquareIcon, ZapIcon } from "lucide-react";

import { useSpeechToText } from "@/components/ai/use-speech-to-text";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Chat / Build segmented control, sized for the composer toolbar row. */
export function ModeToggle({
  buildMode,
  onChange,
}: {
  buildMode: boolean;
  onChange: (value: boolean) => void;
}) {
  const option = (active: boolean) =>
    "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium transition-colors duration-150 sm:px-2.5 " +
    focusRing +
    " " +
    (active
      ? "bg-surface-active text-text"
      : "text-text-tertiary hover:text-text");

  return (
    <div
      role="radiogroup"
      aria-label="Mode"
      className="inline-flex h-8 items-center gap-0.5 rounded-full border border-border-hover p-0.5">
      <button
        type="button"
        role="radio"
        aria-checked={!buildMode}
        onClick={() => onChange(false)}
        title="Chat"
        className={option(!buildMode)}>
        <MessageSquareIcon size={14} strokeWidth={2} aria-hidden />
        <span className="sr-only sm:not-sr-only">Chat</span>
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={buildMode}
        onClick={() => onChange(true)}
        title="Build"
        className={option(buildMode)}>
        <HammerIcon size={14} strokeWidth={2} aria-hidden />
        <span className="sr-only sm:not-sr-only">Build</span>
      </button>
    </div>
  );
}

/** Auto-build as a compact pill switch: lit (accent) when on. */
export function AutoBuildSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      title="Create the project right away, without a review step"
      className="inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-hover px-2 sm:px-2.5 text-xs font-medium text-text-tertiary transition-colors duration-150 select-none hover:text-text has-checked:border-main/40 has-checked:bg-main/10 has-checked:text-text has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <ZapIcon size={13} strokeWidth={2} aria-hidden />
      <span className="sr-only sm:not-sr-only">Auto-build</span>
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
  /** Left side of the bottom row (mode toggle, auto-build). */
  toolbar?: ReactNode;
  /** Right side of the bottom row, before the send button (model selector or label). */
  footer?: ReactNode;
  /** "hero": the taller empty-state card. "docked": compact, pinned under a conversation. */
  variant?: "hero" | "docked";
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  /** Shows a dictation problem (no permission, no microphone...) to the user. */
  onDictationError?: (message: string) => void;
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
  variant = "docked",
  textareaRef,
  onDictationError,
}: ComposerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const localRef = useRef<HTMLTextAreaElement>(null);
  const ref = textareaRef ?? localRef;

  const canSend = !busy && !disabled && value.trim().length > 0;
  const hero = variant === "hero";

  const dictation = useSpeechToText({
    value,
    onChange,
    onError: onDictationError,
    enabled: !busy && !disabled,
  });
  const listening = dictation.status === "listening";

  // field-sizing: content handles growth natively; fall back to measuring.
  useEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value, ref]);

  // Keep the newest dictated words in view once the field scrolls.
  useEffect(() => {
    const el = ref.current;
    if (el && listening) el.scrollTop = el.scrollHeight;
  }, [value, listening, ref]);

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
    dictation.cancel();
    onSubmit(event);
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-busy={busy || undefined}
      className={
        "flex w-full cursor-text flex-col rounded-3xl border border-border-hover bg-surface shadow-raised transition-[border-color,box-shadow] duration-150 focus-within:border-main " +
        (hero ? "gap-3 p-3 sm:p-4" : "gap-2 p-2.5 sm:p-3")
      }
      onClick={(event) => {
        // Clicking the card's empty space focuses the field, like a big input.
        if (event.target === event.currentTarget) ref.current?.focus();
      }}>
      <label htmlFor="ai-composer" className="sr-only">
        Message
      </label>
      <textarea
        id="ai-composer"
        ref={ref}
        rows={hero ? 3 : 1}
        value={value}
        onChange={(e) => {
          // A manual edit wins over dictation.
          dictation.cancel();
          onChange(e.target.value);
        }}
        onKeyDown={onKeyDown}
        placeholder={listening ? "Listening..." : placeholder}
        readOnly={disabled}
        aria-describedby="ai-composer-hint"
        enterKeyHint="send"
        className={
          "field-sizing-content block max-h-60 w-full resize-none overflow-y-auto bg-transparent px-1.5 text-base leading-6 text-text outline-none placeholder:text-text-tertiary read-only:cursor-not-allowed sm:text-[15px] " +
          (hero ? "min-h-[4.5rem] pt-1" : "min-h-10 py-1.5")
        }
      />
      <p id="ai-composer-hint" className="sr-only">
        Enter to send, Shift + Enter for a new line.
      </p>

      <div className="flex items-center justify-between gap-2">
        <div className="flex shrink-0 items-center gap-1.5">{toolbar}</div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
          <div className="flex min-w-0 items-center text-sm">{footer}</div>
          {dictation.supported && (
            <>
              <button
                type="button"
                onClick={dictation.active ? dictation.stop : dictation.start}
                disabled={busy || disabled}
                data-active={dictation.active || undefined}
                aria-label={dictation.active ? "Stop dictation" : "Start dictation"}
                title={dictation.active ? "Stop dictation" : "Start dictation"}
                className={
                  "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-tertiary transition-colors duration-150 hover:bg-surface-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-30 data-active:bg-surface-active data-active:text-text " +
                  focusRing
                }>
                {listening && (
                  <span
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-text motion-safe:animate-pulse"
                    aria-hidden
                  />
                )}
                {dictation.active ? (
                  <SquareIcon size={12} strokeWidth={2} fill="currentColor" aria-hidden />
                ) : (
                  <MicIcon size={18} strokeWidth={2} aria-hidden />
                )}
              </button>
              <span role="status" className="sr-only">
                {listening ? "Listening" : dictation.status === "stopped" ? "Dictation stopped" : ""}
              </span>
            </>
          )}
          <button
            type="submit"
            disabled={!canSend}
            aria-label={busy ? "Waiting for response" : "Send message"}
            className={
              "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-main text-on-main transition-[background-color,opacity,transform] duration-150 hover:bg-main-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:active:scale-100 motion-reduce:active:scale-100 " +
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
