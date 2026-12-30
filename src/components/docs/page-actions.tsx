"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { GithubIcon } from "@/components/ui/brand-icons";

const REPO = "https://github.com/ravexcode/nexzero/blob/master/";

/** "Copy page" copies the article as plain text; "Edit" opens the source on GitHub. */
export default function PageActions({ source }: { source?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const article = document.getElementById("docs-article");
    if (!article) return;
    try {
      await navigator.clipboard.writeText(`${article.innerText.trim()}\n\n${window.location.href}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  const button = "inline-flex h-8 items-center gap-2 rounded border border-border px-3 text-[13px] font-medium text-text transition-colors duration-150 hover:border-text-tertiary hover:bg-surface";

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border pb-5">
      <button type="button" onClick={() => void copy()} className={button}>
        {copied ? <CheckIcon size={14} aria-hidden /> : <CopyIcon size={14} aria-hidden />}
        {copied ? "Copied" : "Copy page"}
      </button>
      {source && (
        <a href={REPO + source} target="_blank" rel="noopener noreferrer" className={button}>
          <GithubIcon size={14} aria-hidden />
          Edit on GitHub
        </a>
      )}
    </div>
  );
}
