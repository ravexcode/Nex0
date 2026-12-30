"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BotMessageSquareIcon, CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";

import type { AiChatSession } from "@/types/ai.types";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

type Group = { label: string; sessions: AiChatSession[] };

function groupSessions(sessions: AiChatSession[]): Group[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 86_400_000;
  const buckets: Group[] = [
    { label: "Today", sessions: [] },
    { label: "Yesterday", sessions: [] },
    { label: "Previous 7 days", sessions: [] },
    { label: "Older", sessions: [] },
  ];

  const sorted = [...sessions].sort(
    (a, b) =>
      new Date(b.updated_at ?? b.created_at).getTime() -
      new Date(a.updated_at ?? a.created_at).getTime(),
  );

  for (const session of sorted) {
    const time = new Date(session.updated_at ?? session.created_at).getTime();
    if (Number.isNaN(time)) buckets[3].sessions.push(session);
    else if (time >= startOfToday) buckets[0].sessions.push(session);
    else if (time >= startOfToday - day) buckets[1].sessions.push(session);
    else if (time >= startOfToday - 7 * day) buckets[2].sessions.push(session);
    else buckets[3].sessions.push(session);
  }

  return buckets.filter((group) => group.sessions.length > 0);
}

interface RowProps {
  session: AiChatSession;
  active: boolean;
  expanded: boolean;
  onDelete: (id: string) => Promise<void> | void;
  onRename?: (id: string, title: string) => Promise<boolean>;
  onNavigate?: () => void;
}

const iconButton =
  "flex size-7 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-[opacity,color,background-color] duration-150 hover:bg-surface-active md:size-6 ";
const revealOnHover =
  "focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100 ";

function SessionRow({ session, active, expanded, onDelete, onRename, onNavigate }: RowProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(session.title);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!renaming) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [renaming]);

  const startRename = () => {
    setDraft(session.title);
    setRenaming(true);
  };

  const commitRename = async () => {
    const title = draft.trim();
    if (!onRename || saving) return;
    if (!title || title === session.title) {
      setRenaming(false);
      return;
    }
    setSaving(true);
    const ok = await onRename(session.id, title);
    setSaving(false);
    if (ok) setRenaming(false);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    await onDelete(session.id);
    setDeleting(false);
    setConfirming(false);
  };

  return (
    <li
      className={
        "group relative flex w-full shrink-0 items-center rounded-md transition-colors duration-150 " +
        (active
          ? "bg-sidebar-active text-text "
          : "text-text-secondary hover:bg-sidebar-hover hover:text-text ") +
        (deleting ? "opacity-50" : "")
      }>
      {active && expanded && (
        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-main" aria-hidden />
      )}
      {renaming && expanded ? (
        <form
          className="flex h-9 min-w-0 flex-1 items-center gap-1 px-1 md:h-8"
          onSubmit={(event) => {
            event.preventDefault();
            void commitRename();
          }}>
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => void commitRename()}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setRenaming(false);
              }
            }}
            maxLength={100}
            disabled={saving}
            aria-label="Chat name"
            className="h-7 min-w-0 flex-1 rounded-md border border-border bg-surface px-2 text-sm text-text disabled:opacity-60 md:h-6"
          />
        </form>
      ) : (
      <Link
        href={`/ai/${session.id}`}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={expanded ? undefined : session.title}
        title={session.title}
        className={
          "flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-sm md:h-8 " +
          focusRing +
          " " +
          (expanded ? "justify-start pr-16" : "justify-center")
        }>
        <BotMessageSquareIcon
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className={"shrink-0 " + (active ? "text-text" : "text-text-tertiary")}
        />
        {expanded && <span className="truncate">{session.title}</span>}
      </Link>
      )}

      {expanded && !renaming &&
        (confirming ? (
          <div className="absolute right-1 flex items-center gap-0.5 rounded-md bg-sidebar-active pl-1">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleting}
              aria-label={`Confirm delete ${session.title}`}
              title="Delete"
              className={"flex size-7 cursor-pointer items-center justify-center rounded-md text-danger transition-colors duration-150 hover:bg-surface-active md:size-6 " + focusRing}>
              <CheckIcon size={14} strokeWidth={2.25} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={deleting}
              aria-label="Cancel delete"
              title="Cancel"
              className={"flex size-7 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-colors duration-150 hover:bg-surface-active hover:text-text md:size-6 " + focusRing}>
              <XIcon size={14} strokeWidth={2.25} aria-hidden />
            </button>
          </div>
        ) : (
          <div className="absolute right-1 flex items-center gap-0.5">
            {onRename && (
              <button
                type="button"
                aria-label={`Rename chat ${session.title}`}
                title="Rename chat"
                onClick={startRename}
                className={iconButton + revealOnHover + "hover:text-text " + focusRing}>
                <PencilIcon size={13} aria-hidden />
              </button>
            )}
            <button
              type="button"
              aria-label={`Delete chat ${session.title}`}
              title="Delete chat"
              onClick={() => setConfirming(true)}
              className={iconButton + revealOnHover + "hover:text-danger " + focusRing}>
              <Trash2Icon size={14} aria-hidden />
            </button>
          </div>
        ))}
    </li>
  );
}

interface Props {
  sessions: AiChatSession[];
  activeId: string | null;
  expanded: boolean;
  onDelete: (id: string) => Promise<void> | void;
  onRename?: (id: string, title: string) => Promise<boolean>;
  onNavigate?: () => void;
}

export default function SessionList({ sessions, activeId, expanded, onDelete, onRename, onNavigate }: Props) {
  if (sessions.length === 0) {
    return expanded ? (
      <p className="px-2 py-2 text-xs leading-relaxed text-text-tertiary">
        No chats yet. Your conversations will show up here.
      </p>
    ) : null;
  }

  if (!expanded) {
    return (
      <ul className="flex flex-col gap-0.5" aria-label="Chats">
        {sessions.map((session) => (
          <SessionRow
            key={session.id}
            session={session}
            active={session.id === activeId}
            expanded={false}
            onDelete={onDelete}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {groupSessions(sessions).map((group) => (
        <section key={group.label} aria-label={group.label} className="flex flex-col gap-0.5">
          <h3 className="px-2 pb-1 text-[11px] font-medium tracking-wide text-text-tertiary uppercase">
            {group.label}
          </h3>
          <ul className="flex flex-col gap-0.5">
            {group.sessions.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                active={session.id === activeId}
                expanded
                onDelete={onDelete}
                onRename={onRename}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
