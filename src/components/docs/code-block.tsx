"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

/** Monospace snippet with an optional file label and a copy button. */
export default function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="group relative mt-4 overflow-hidden rounded-md border border-border bg-surface">
      {label && <div className="border-b border-border px-4 py-2 font-mono text-xs text-text-tertiary">{label}</div>}
      <button
      type="button"
      onClick={() => void copy()}
      aria-label={copied ? "Copied" : "Copy code"}
      className={"absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded text-text-tertiary opacity-70 transition hover:bg-surface-hover hover:text-text group-hover:opacity-100 " + (label ? "top-1" : "top-1.5")}>
        {copied ? <CheckIcon size={14} aria-hidden /> : <CopyIcon size={14} aria-hidden />}
      </button>
      <pre className="overflow-x-auto px-4 py-4 pr-12 font-mono text-[13px] leading-[1.65] text-text"><code>{code}</code></pre>
    </div>
  );
}
