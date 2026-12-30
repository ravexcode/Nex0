"use client";

import { memo } from "react";
import { SparklesIcon } from "lucide-react";

import ChatMarkdown from "./chat-markdown";
import CopyButton from "./copy-button";

import type { AiChatMessage } from "@/types/ai.types";

function formatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function AssistantAvatar() {
  return (
    <span
      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-secondary shadow-card"
      aria-hidden>
      <SparklesIcon size={14} strokeWidth={2} />
    </span>
  );
}

function ChatMessage({ message }: { message: AiChatMessage }) {
  const time = formatTime(message.created_at);

  if (message.sent_by === "user") {
    return (
      <article aria-label="You" className="group flex w-full justify-end animate-fade-in-up animate-duration-200">
        <div className="flex max-w-[85%] flex-col items-end gap-1 sm:max-w-[75%]">
          <div
            title={time}
            className="rounded-2xl rounded-br-md border border-border-hover bg-surface-active px-4 py-2.5 text-[15px] leading-7 whitespace-pre-wrap break-words text-text">
            {message.content}
          </div>
          <div className="flex h-7 items-center transition-opacity duration-150 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100">
            <CopyButton label="Copy message" getText={() => message.content} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article aria-label="Assistant" className="group flex w-full gap-3 animate-fade-in-up animate-duration-200">
      <AssistantAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <ChatMarkdown content={message.content} />
        <div className="-ml-1.5 flex h-7 items-center gap-2 transition-opacity duration-150 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100">
          <CopyButton label="Copy response" getText={() => message.content} />
          {time && (
            <time dateTime={message.created_at} className="text-xs text-text-tertiary">
              {time}
            </time>
          )}
        </div>
      </div>
    </article>
  );
}

export default memo(ChatMessage);

export function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex w-full gap-3 animate-fade-in animate-duration-200">
      <AssistantAvatar />
      <div role="status" className="flex h-7 items-center gap-2 text-sm text-text-tertiary">
        <span className="flex items-center gap-1" aria-hidden>
          <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce" />
          <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce [animation-delay:150ms]" />
          <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce [animation-delay:300ms]" />
        </span>
        <span>{label}</span>
      </div>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div role="status" aria-label="Loading conversation" className="flex w-full flex-col gap-8">
      {[0, 1].map((i) => (
        <div key={i} className="flex flex-col gap-8">
          <div className="flex justify-end">
            <div className="h-11 w-2/5 rounded-2xl bg-surface-hover motion-safe:animate-pulse" />
          </div>
          <div className="flex gap-3">
            <span className="size-7 shrink-0 rounded-full bg-surface-hover motion-safe:animate-pulse" />
            <div className="flex flex-1 flex-col gap-2.5 pt-1">
              <div className="h-3.5 w-11/12 rounded bg-surface-hover motion-safe:animate-pulse" />
              <div className="h-3.5 w-4/5 rounded bg-surface-hover motion-safe:animate-pulse" />
              <div className="h-3.5 w-3/5 rounded bg-surface-hover motion-safe:animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
