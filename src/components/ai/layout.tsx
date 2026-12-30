"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { SquarePenIcon, XIcon } from "lucide-react";

import type { UserData } from "@/types/user.types";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import AiSidebar from "./sidebar";
import SessionList from "./session-list";
import SnackBar from "@/components/ui/snackbar";
import { deleteSession, renameSession } from "@/modules/ai.session.module";
import { getUser } from "@/modules/user.module";

interface Props {
  user: UserData;
  children?: ReactNode;
  router: AppRouterInstance;
  onNewChat?: () => void;
  /** Called after a chat is renamed, so the open chat can update its title. */
  onSessionRenamed?: (id: string, title: string) => void;
}

type AiShell = { openHistory: () => void; sessionCount: number };

const AiShellContext = createContext<AiShell>({ openHistory: () => {}, sessionCount: 0 });

/** Lets the chat header open the mobile chat history drawer. */
export function useAiShell() {
  return useContext(AiShellContext);
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus";

export default function AiLayout(props: Props) {
  const { router, onNewChat } = props;
  const pathname = usePathname();
  const snackbarRef = useRef(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Sessions removed this visit, hidden right away instead of waiting for a reload.
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  // Titles renamed this visit, shown right away.
  const [renamed, setRenamed] = useState<Record<string, string>>({});

  const sessions = useMemo(
    () =>
      (props.user.ai_sessions ?? [])
        .filter((s) => !deletedIds.includes(s.id))
        .map((s) => (renamed[s.id] ? { ...s, title: renamed[s.id] } : s)),
    [props.user.ai_sessions, deletedIds, renamed],
  );

  const { onSessionRenamed } = props;
  const handleRenameSession = useCallback(
    async (sessionId: string, title: string) => {
      const result = await renameSession(router, sessionId, title, snackbarRef);
      if (!result.success) return false;
      setRenamed((current) => ({ ...current, [sessionId]: title }));
      onSessionRenamed?.(sessionId, title);
      return true;
    },
    [router, onSessionRenamed],
  );

  const activeId = pathname.startsWith("/ai/") ? pathname.slice(4) : null;

  const handleNewChat = useCallback(() => {
    dialogRef.current?.close();
    if (onNewChat) onNewChat();
    else router.push("/ai");
  }, [onNewChat, router]);

  const handleDeleteSession = useCallback(
    async (sessionId: string) => {
      const success = await deleteSession(router, sessionId, snackbarRef);
      if (!success) return;
      setDeletedIds((ids) => [...ids, sessionId]);
      const refreshed = await getUser(router);
      if (refreshed && pathname === `/ai/${sessionId}`) {
        if (onNewChat) onNewChat();
        else router.push("/ai");
      }
    },
    [router, pathname, onNewChat],
  );

  const openHistory = useCallback(() => dialogRef.current?.showModal(), []);
  const closeHistory = useCallback(() => dialogRef.current?.close(), []);

  // Close the drawer if the viewport grows to desktop, where the sidebar shows the list.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onChange = () => media.matches && dialogRef.current?.close();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const shell = useMemo(
    () => ({ openHistory, sessionCount: sessions.length }),
    [openHistory, sessions.length],
  );

  return (
    <AiShellContext.Provider value={shell}>
      <SnackBar ref={snackbarRef} />
      <div className="app-shell min-h-screen overflow-hidden">
        <AiSidebar
          user={props.user}
          sessions={sessions}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
          onRenameSession={handleRenameSession}
        />

        {props.children}
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Chat history"
        // Light dismiss where supported; the backdrop click handler covers the rest.
        {...({ closedby: "any" } as Record<string, string>)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeHistory();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none border-r border-border bg-sidebar p-0 text-text shadow-pop backdrop:bg-black/60 open:flex open:flex-col motion-safe:open:animate-fade-in-right motion-safe:open:animate-duration-200 md:hidden">
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-3">
          <h2 className="text-sm font-medium text-text">Chats</h2>
          <button
            type="button"
            onClick={closeHistory}
            aria-label="Close chat history"
            className={"flex size-10 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-colors duration-150 hover:bg-sidebar-hover hover:text-text " + focusRing}>
            <XIcon size={18} aria-hidden />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3">
          <button
            type="button"
            onClick={handleNewChat}
            className={"flex h-10 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-md border border-border bg-surface px-3 text-sm font-medium text-text shadow-card transition-colors duration-150 hover:border-border-hover " + focusRing}>
            <SquarePenIcon size={16} strokeWidth={2} aria-hidden className="text-text-tertiary" />
            New chat
          </button>
          <SessionList
            sessions={sessions}
            activeId={activeId}
            expanded
            onDelete={handleDeleteSession}
            onRename={handleRenameSession}
            onNavigate={closeHistory}
          />
        </div>
      </dialog>
    </AiShellContext.Provider>
  );
}
