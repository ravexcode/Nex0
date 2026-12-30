"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";

type Status = "idle" | "copied" | "failed";

interface Props {
  /** Returns the text to copy at click time. */
  getText: () => string;
  /** Names what is copied, e.g. "Copy code". */
  label: string;
  /** Show the label text next to the icon. */
  showLabel?: boolean;
  className?: string;
}

export default function CopyButton({ getText, label, showLabel, className }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    const text = getText().trim();
    if (!text) return;

    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  const Icon = status === "copied" ? CheckIcon : status === "failed" ? XIcon : CopyIcon;
  const message = status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "";

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={copy}
        aria-label={showLabel ? undefined : label}
        title={label}
        data-state={status}
        className={
          "inline-flex min-h-7 min-w-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-1.5 text-xs text-text-tertiary transition-colors duration-150 hover:bg-surface-active hover:text-text focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus data-[state=copied]:text-success data-[state=failed]:text-danger " +
          (className ?? "")
        }>
        <Icon size={14} strokeWidth={2} aria-hidden />
        {showLabel && <span>{status === "idle" ? label : message}</span>}
      </button>
      {/* Live region outside the button so screen readers announce the result. */}
      <span role="status" className="sr-only">
        {message}
      </span>
    </span>
  );
}
