"use client";

import { memo, useState } from "react";
import Image from "next/image";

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

/** Action rows stay visible on touch screens and reveal on hover/focus elsewhere. */
const revealOnHover =
  "transition-opacity duration-150 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100";

/** Hosts listed in next.config.ts images.remotePatterns; others load unoptimized. */
const OPTIMIZED_AVATAR_HOSTS = new Set([
  "avatars.githubusercontent.com",
  "gitlab.com",
  "lh3.googleusercontent.com",
]);

function isOptimizable(url: string) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && OPTIMIZED_AVATAR_HOSTS.has(hostname);
  } catch {
    return false;
  }
}

/** The signed-in user's profile picture, or their initial when there is none. */
export function UserAvatar({ name, avatarUrl }: { name?: string; avatarUrl?: string }) {
  const [failed, setFailed] = useState(false);
  const initial = name?.trim().charAt(0).toUpperCase() || "?";

  if (avatarUrl && !failed) {
    return (
      <Image
        src={avatarUrl}
        alt=""
        width={32}
        height={32}
        unoptimized={!isOptimizable(avatarUrl)}
        onError={() => setFailed(true)}
        className="mt-0.5 size-8 shrink-0 rounded-full border border-border-hover object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden
      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-border-hover bg-surface-active text-xs font-semibold text-text">
      {initial}
    </span>
  );
}

interface Props {
  message: AiChatMessage;
  userName?: string;
  avatarUrl?: string;
}

function ChatMessage({ message, userName, avatarUrl }: Props) {
  const time = formatTime(message.created_at);

  if (message.sent_by === "user") {
    return (
      <article aria-label="You" className="group flex w-full justify-end gap-3 animate-fade-in-up animate-duration-200 motion-reduce:animate-none">
        <div className="flex max-w-[85%] min-w-0 flex-col items-end gap-1 sm:max-w-[75%]">
          <div
            title={time}
            className="rounded-2xl border border-border-hover bg-surface px-4 py-2.5 text-[15px] leading-6 whitespace-pre-wrap break-words text-text">
            {message.content}
          </div>
          <div className={"flex h-7 items-center " + revealOnHover}>
            <CopyButton label="Copy message" getText={() => message.content} />
          </div>
        </div>
        <UserAvatar name={userName} avatarUrl={avatarUrl} />
      </article>
    );
  }

  return (
    <article aria-label="Assistant" className="group flex w-full min-w-0 flex-col gap-1.5 animate-fade-in-up animate-duration-200 motion-reduce:animate-none">
      <ChatMarkdown content={message.content} />
      <div className={"-ml-1.5 flex h-7 items-center gap-2 " + revealOnHover}>
        <CopyButton label="Copy response" getText={() => message.content} />
        {time && (
          <time dateTime={message.created_at} className="text-xs text-text-tertiary">
            {time}
          </time>
        )}
      </div>
    </article>
  );
}

export default memo(ChatMessage);

export function TypingIndicator({ label }: { label: string }) {
  return (
    <div role="status" className="flex h-7 w-full items-center gap-2 text-sm text-text-tertiary animate-fade-in animate-duration-200 motion-reduce:animate-none">
      <span className="flex items-center gap-1" aria-hidden>
        <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce" />
        <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce [animation-delay:150ms]" />
        <span className="size-1.5 rounded-full bg-text-secondary motion-safe:animate-bounce [animation-delay:300ms]" />
      </span>
      <span>{label}</span>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div role="status" aria-label="Loading conversation" className="flex w-full flex-col gap-8">
      {[0, 1].map((i) => (
        <div key={i} className="flex flex-col gap-8">
          <div className="flex items-start justify-end gap-3">
            <div className="h-11 w-2/5 rounded-2xl bg-surface-hover motion-safe:animate-pulse" />
            <span className="size-8 shrink-0 rounded-full bg-surface-hover motion-safe:animate-pulse" />
          </div>
          <div className="flex flex-col gap-2.5">
            <div className="h-3.5 w-11/12 rounded bg-surface-hover motion-safe:animate-pulse" />
            <div className="h-3.5 w-4/5 rounded bg-surface-hover motion-safe:animate-pulse" />
            <div className="h-3.5 w-3/5 rounded bg-surface-hover motion-safe:animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
