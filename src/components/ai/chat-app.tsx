"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { getUser } from "@/modules/user.module";
import {
  createSession,
  addMessage,
  getSession,
} from "@/modules/ai.session.module";
import {
  buildChatRequest,
  parseChatResponse,
} from "@/utils/ai-chat";
import { sendChatRequest, openRouterChatRequest, userProviderChatRequest } from "@/client/ai";
import { openRouterModelsFor } from "@/utils/openrouter-models";
import { getSessionStr } from "@/services/session.service";
import {
  generateProjectSpec,
  commitProjectSpec,
} from "@/modules/ai.build-project.module";

import { AppShellSkeleton } from "@/components/screens/skeletons";
import AiLayout, { useAiShell } from "@/components/ai/layout";
import Composer, { AutoBuildSwitch, ModeToggle } from "@/components/ai/composer";
import ChatMessage, { MessagesSkeleton, TypingIndicator } from "@/components/ai/chat-message";
import ModelSelector, {
  ProviderMark,
  type SelectorModel,
} from "@/components/ai/model-selector";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import ProjectBuildCard from "@/components/ai/project-build-card";

import { rng } from "@/utils/rng";
import { buildChatSystemPrompt } from "@/utils/ai-system-prompt";
import { providers } from "@/utils/getURL";

import {
  BookOpenIcon,
  BugIcon,
  CalendarRangeIcon,
  LayoutTemplateIcon,
  PanelLeftIcon,
  RocketIcon,
  ShoppingBagIcon,
  SparklesIcon,
  SquarePenIcon,
  type LucideIcon,
} from "lucide-react";

import type { UserData } from "@/types/user.types";
import type { AiChatSession, AiChatMessage } from "@/types/ai.types";
import type { AiProjectSpec } from "@/types/ai-project.types";

type FlatModel = SelectorModel;

type Suggestion = { title: string; subtitle: string; prompt: string; Icon: LucideIcon };

const chatSuggestions: Suggestion[] = [
  {
    title: "Plan",
    subtitle: "A two-week sprint",
    prompt: "Help me plan a two-week sprint for a small team. Ask me about our goals first.",
    Icon: CalendarRangeIcon,
  },
  {
    title: "Debug",
    subtitle: "Find an error's cause",
    prompt: "I'm getting an error in my code. I'll paste it below, help me find the cause:\n\n",
    Icon: BugIcon,
  },
  {
    title: "Write",
    subtitle: "Specs & task breakdowns",
    prompt: "Write a short product spec for a feature that lets users export their data as CSV.",
    Icon: BookOpenIcon,
  },
];

const buildSuggestions: Suggestion[] = [
  {
    title: "Website",
    subtitle: "SaaS landing & pricing",
    prompt: "Build a project for a SaaS marketing website with a landing page, pricing and a blog.",
    Icon: LayoutTemplateIcon,
  },
  {
    title: "Mobile app",
    subtitle: "MVP with auth & streaks",
    prompt: "Create a project for a habit tracking mobile app MVP with auth, streaks and reminders.",
    Icon: RocketIcon,
  },
  {
    title: "Store",
    subtitle: "Catalog, cart & admin",
    prompt: "Build a project for an e-commerce store with a catalog, cart, checkout and admin panel.",
    Icon: ShoppingBagIcon,
  },
];

/** Suggestion cards under the empty-state composer. They fill the composer, they don't send. */
function SuggestionGrid({
  suggestions,
  onPick,
  disabled,
}: {
  suggestions: Suggestion[];
  onPick: (prompt: string) => void;
  disabled?: boolean;
}) {
  return (
    <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Suggested prompts">
      {suggestions.map(({ title, subtitle, prompt, Icon }) => (
        <li key={title}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(prompt)}
            title={prompt.trim()}
            className="group flex h-full w-full cursor-pointer items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-left transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 sm:flex-col sm:items-start sm:gap-6 sm:p-5">
            <Icon
              size={22}
              strokeWidth={1.5}
              aria-hidden
              className="shrink-0 text-text-tertiary transition-colors duration-150 group-hover:text-text"
            />
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-[15px] font-semibold text-text">{title}</span>
              <span className="truncate text-sm text-text-tertiary">{subtitle}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Thin top bar: history toggle (mobile), divider, chat title, new chat. */
function ChatHeader({
  title,
  meta,
  onNewChat,
}: {
  title: string;
  meta?: string;
  onNewChat: () => void;
}) {
  const { openHistory, sessionCount } = useAiShell();
  const iconButton =
    "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

  return (
    <header className="z-20 flex h-12 shrink-0 items-center gap-2 bg-background-secondary/80 px-2 backdrop-blur md:px-4">
      <button
        type="button"
        onClick={openHistory}
        aria-label={`Chat history (${sessionCount})`}
        title="Chat history"
        className={iconButton + " md:hidden"}>
        <PanelLeftIcon size={18} strokeWidth={1.75} aria-hidden />
      </button>
      <span className="h-5 w-px shrink-0 bg-border-hover md:hidden" aria-hidden />
      <div className="flex min-w-0 flex-1 items-baseline gap-2 px-1">
        <h1 className="truncate text-sm font-medium text-text">{title}</h1>
        {meta && (
          <span className="hidden truncate font-mono text-xs text-text-tertiary sm:inline">{meta}</span>
        )}
      </div>
      <button
        type="button"
        onClick={onNewChat}
        aria-label="New chat"
        title="New chat"
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border-hover bg-surface px-2.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        <SquarePenIcon size={14} strokeWidth={2} aria-hidden />
        <span className="hidden sm:inline">New chat</span>
      </button>
    </header>
  );
}

function flattenModels(user: UserData): FlatModel[] {
  if (!user.ai || user.ai.length === 0) return [];

  const models: FlatModel[] = [];

  user.ai.forEach((provider) => {
    const providerKey = provider.name;
    const providerName =
      providers[providerKey as keyof typeof providers]?.name ?? providerKey;

    provider.models.forEach((model) => {
      models.push({
        providerKey,
        providerName,
        model,
        displayName: model,
        group: providerName,
      });
    });
  });

  return models;
}

const greetings: string[] = [
  "Hello, User! What are we building today?",
  "Welcome back, User! Ready to create something amazing?",
  "Hi, User! What's the project for today?",
  "Good to see you, User. What are we working on?",
  "Hello, User! Let's build something incredible.",
  "Hey, User! What idea are we turning into reality today?",
  "Welcome, User. What's on the development roadmap?",
  "Hi there, User! Ready to start coding?",
  "Hello, User! What challenge are we solving today?",
  "Hey, User! What are we creating together?",
  "Good to have you back, User! What's today's mission?",
  "Welcome, User! Let's make some progress.",
  "Hello, User! What's the next big feature?",
  "Hi, User! What project deserves our attention today?",
  "Hey, User! Time to build something awesome.",
  "Welcome back, User! What's your plan for today?",
  "Hello, User! Ready to bring another idea to life?",
  "Hi, User! What innovation are we working on today?",
  "Good day, User! What would you like to build?",
  "Hello, User! Let's get started on your next masterpiece.",
];

/**
 * The whole AI chat. It lives in app/ai/layout.tsx, so moving between /ai and
 * /ai/[id] keeps it mounted: the chat id comes from the URL and the session
 * loads in place instead of the page reloading.
 */
export default function AiChatApp() {
  const router = useRouter();
  const pathname = usePathname();
  const routeId = pathname.startsWith("/ai/") ? pathname.slice(4).split("/")[0] || null : null;
  const snackbarRef = useRef(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [user, setUser] = useState<UserData>();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  // Remounts the composer on "New chat", which also ends a running dictation.
  const [composerKey, setComposerKey] = useState(0);

  // Build mode: AI creates projects instead of plain chat
  const [buildMode, setBuildMode] = useState(false);
  const [autoBuild, setAutoBuild] = useState(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem("ai_auto_build") === "1"
  );
  const [projectSpec, setProjectSpec] = useState<AiProjectSpec | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);

  const [selectedModel, setSelectedModel] = useState<FlatModel | null>(null);

  const [session, setSession] = useState<AiChatSession | undefined>();
  const [missingId, setMissingId] = useState<string | null>(null);

  // The URL picks the chat. Back to /ai (new chat button, browser back) clears it.
  const [prevRouteId, setPrevRouteId] = useState(routeId);
  if (prevRouteId !== routeId) {
    setPrevRouteId(routeId);
    if (!routeId) setSession(undefined);
    setProjectSpec(null);
    setIsSending(false);
  }

  const sessionMissing = !!routeId && missingId === routeId;
  const sessionLoading = !!routeId && session?.id !== routeId && !sessionMissing;

  // Loads the chat named in the URL, unless it is the one already on screen
  // (a new chat sets its session first, then the URL).
  useEffect(() => {
    if (!routeId || session?.id === routeId) return;
    let cancelled = false;
    getSession(router, routeId).then((result) => {
      if (cancelled) return;
      if (result.success && result.data) setSession(result.data);
      else setMissingId(routeId);
    });
    return () => {
      cancelled = true;
    };
  }, [routeId, router, session?.id]);

  const [gIndex] = useState(() => rng(greetings.length));

  const flatModels = user
    ? [
        ...flattenModels(user),
        // Built-in OpenRouter (app key): only the models the plan includes
        ...openRouterModelsFor(user.plan).map((option) => ({
          providerKey: "openrouter",
          providerName: providers.openrouter.name,
          model: option.id,
          displayName: option.name,
          group: option.group,
        })),
      ]
    : [];

  // Load user
  useEffect(() => {
    const get = async () => {
      const data = await getUser(router);
      if (!data) return;
      setUser(data);
    };
    get();
  }, [router]);

  // Reset default model when the available model list changes
  const [prevFlatModels, setPrevFlatModels] = useState(flatModels);

  if (prevFlatModels !== flatModels) {
    setPrevFlatModels(flatModels);
    setSelectedModel((current) =>
      current &&
      flatModels.some(
        (m) =>
          m.providerKey === current.providerKey && m.model === current.model
      )
        ? current
        : (flatModels[0] ?? null)
    );
  }

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "end",
    });
  }, [session?.messages, isSending, isBuilding, projectSpec]);

  const pickSuggestion = (prompt: string) => {
    setInput(prompt);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(prompt.length, prompt.length);
    });
  };

  const resetChat = useCallback(() => {
    setSession(undefined);
    setInput("");
    setComposerKey((key) => key + 1);
    setIsSending(false);
    setProjectSpec(null);
    router.push("/ai");
  }, [router]);

  const handleAutoBuildToggle = () => {
    setAutoBuild((prev) => {
      const next = !prev;
      window.localStorage.setItem("ai_auto_build", next ? "1" : "0");
      return next;
    });
  };

  const handleCommitSpec = async () => {
    if (!projectSpec || isCommitting) return;

    setIsCommitting(true);
    const team = await commitProjectSpec({
      router,
      snackbar: snackbarRef,
      spec: projectSpec,
    });
    setIsCommitting(false);

    if (!team) return;

    setProjectSpec(null);
    router.push(`/projects/${team.project_id}`);
  };

  const handleCancelSpec = () => {
    if (isCommitting) return;
    setProjectSpec(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending || !user) return;
    // An existing chat keeps its own provider and model; a new chat uses the picker.
    const activeModel: FlatModel | null = session
      ? {
          providerKey: session.provider,
          providerName:
            providers[session.provider as keyof typeof providers]?.name ?? session.provider,
          model: session.model,
          displayName: session.model,
          group: session.provider,
        }
      : selectedModel;

    if (!activeModel) {
      showSnackbar("Select a model first", "warn", snackbarRef);
      return;
    }

    const content = input.trim();
    setInput("");
    setIsSending(true);
    setProjectSpec(null);

    // 1. Create session (first message)
    let targetSessionId: string;
    let targetSession: AiChatSession;

    if (!session) {
      const title = content.length > 40 ? content.slice(0, 40) + "..." : content;

      const createResult = await createSession(
        router,
        title,
        activeModel.providerKey,
        activeModel.model,
        snackbarRef
      );

      if (!createResult.success || !createResult.data) {
        setIsSending(false);
        showSnackbar("Failed to create session", "critic", snackbarRef);
        return;
      }

      targetSessionId = createResult.data.id;
      targetSession = createResult.data;

      // Optimistic update: show session immediately. The URL changes through the
      // History API so this page stays mounted while the reply is on its way
      // (router.push would remount it and drop the reply until a reload).
      setSession(targetSession);
      window.history.pushState(null, "", `/ai/${targetSessionId}`);

      // Refresh the user so the new chat shows in the sidebar
      void getUser(router).then((data) => data && setUser(data));
    } else {
      targetSessionId = session.id;
      targetSession = session;

      // Optimistic update: show user message
      const userMessage: AiChatMessage = {
        id: crypto.randomUUID(),
        session_id: session.id,
        sent_by: "user",
        content,
        created_at: new Date().toISOString(),
      };
      setSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, userMessage] } : prev
      );
    }

    // 2. Save user message
    const userResult = await addMessage(
      router,
      targetSessionId,
      "user",
      content,
      snackbarRef
    );

    if (!userResult.success || !userResult.data) {
      setIsSending(false);
      return;
    }

    // Ignore the result if the user switched to another chat meanwhile
    setSession((prev) => (prev?.id === targetSessionId ? userResult.data : prev));

    // 3. Build AI request
    const chatMessages = userResult.data.messages.map((m) => ({
      role: m.sent_by as "user" | "assistant",
      content: m.content,
    }));

    // Build mode: AI generates a project spec. With auto-build the spec is
    // committed immediately, otherwise the user reviews it on a card first.
    const buildIntent =
      buildMode &&
      /(?:build|create|make|generate|start|scaffold)\b/i.test(content) &&
      /(?:project|app|application|website|product|system|tool|platform)\b/i.test(
        content
      );

    if (buildIntent) {
      setIsBuilding(true);
      const spec = await generateProjectSpec({
        router,
        snackbar: snackbarRef,
        provider: activeModel.providerKey,
        model: activeModel.model,
        messages: chatMessages,
      });
      setIsBuilding(false);

      if (!spec) {
        setIsSending(false);
        return;
      }

      if (autoBuild) {
        setIsCommitting(true);
        const team = await commitProjectSpec({
          router,
          snackbar: snackbarRef,
          spec,
        });
        setIsCommitting(false);

        if (team) {
          router.push(`/projects/${team.project_id}`);
        }

        setIsSending(false);
        return;
      }

      setProjectSpec(spec);
      setIsSending(false);
      return;
    }

    let aiContent: string | null = null;

    if (activeModel.providerKey === "openrouter") {
      // Built-in provider: app key lives server-side, paid plans only
      const token = getSessionStr();
      if (!token) {
        showSnackbar("Session expired", "critic", snackbarRef);
        setIsSending(false);
        return;
      }

      const res = await openRouterChatRequest(
        token,
        activeModel.model,
        chatMessages
      );

      // 403: model not in the plan. 429: AI usage limit reached this period.
      if (res.status === 403 || res.status === 429) {
        showSnackbar(res.data?.message ?? "Your plan does not include this model", "warn", snackbarRef);
        setIsSending(false);
        return;
      }

      if (res.status !== 200) {
        showSnackbar(
          res.data?.message ?? "OpenRouter request failed",
          "critic",
          snackbarRef
        );
        setIsSending(false);
        return;
      }

      aiContent = res.data?.content ?? null;
    } else {
      // User-connected provider
      const providerConfig = user.ai.find(
        (p) => p.name === activeModel.providerKey
      );

      if (!providerConfig) {
        showSnackbar("Provider not found", "critic", snackbarRef);
        setIsSending(false);
        return;
      }

      if (activeModel.providerKey === "ollama") {
        // Ollama needs no key and usually runs on the user's own machine,
        // so the browser calls it directly.
        const chatRequest = buildChatRequest({
          provider: activeModel.providerKey,
          model: activeModel.model,
          messages: chatMessages,
          url: providerConfig.url,
          // Same Ravexzero context the server adds for keyed providers
          system: buildChatSystemPrompt({
            userName: user.name,
            plan: user.plan,
            projects: (user.teams ?? []).map((team) => ({
              name: team.name,
              status: team.status,
              description: team.description,
              tickets: Array.isArray(team.tickets) ? team.tickets.length : undefined,
            })),
          }),
        });

        if (!chatRequest) {
          showSnackbar("Unsupported provider", "critic", snackbarRef);
          setIsSending(false);
          return;
        }

        const aiRes = await sendChatRequest(chatRequest.url, chatRequest.options);

        if (!aiRes.ok) {
          showSnackbar("AI request failed", "critic", snackbarRef);
          setIsSending(false);
          return;
        }

        const aiData = await aiRes.json();
        aiContent = parseChatResponse(activeModel.providerKey, aiData);
      } else {
        // Keyed providers go through the server, which holds the decrypted key.
        const token = getSessionStr();
        if (!token) {
          showSnackbar("Session expired", "critic", snackbarRef);
          setIsSending(false);
          return;
        }

        const res = await userProviderChatRequest(
          token,
          activeModel.providerKey,
          activeModel.model,
          chatMessages
        );

        if (res.status !== 200) {
          showSnackbar(res.data?.message ?? "AI request failed", "critic", snackbarRef);
          setIsSending(false);
          return;
        }

        aiContent = res.data?.content ?? null;
      }
    }

    if (!aiContent) {
      showSnackbar("Empty AI response", "warn", snackbarRef);
      setIsSending(false);
      return;
    }

    // 6. Save assistant message
    const assistantResult = await addMessage(
      router,
      targetSessionId,
      "assistant",
      aiContent,
      snackbarRef
    );

    if (!assistantResult.success || !assistantResult.data) {
      setIsSending(false);
      return;
    }

    setSession((prev) => (prev?.id === targetSessionId ? assistantResult.data : prev));
    setIsSending(false);
  };

  if (!user) {
    return (
      <AppShellSkeleton label="Loading chat">
        <div className="mx-auto w-full max-w-225 px-4 pt-20 md:px-6">
          <MessagesSkeleton />
        </div>
      </AppShellSkeleton>
    );
  }

  const hasModels = flatModels.length > 0;
  const busy = isSending || isBuilding || isCommitting;
  // While another chat loads, the previous one must not show in the header or footer.
  const visibleSession = sessionLoading || sessionMissing ? undefined : session;
  const showConversation = (!!visibleSession || sessionLoading) && !sessionMissing;

  const toolbar = (
    <>
      <ModeToggle buildMode={buildMode} onChange={setBuildMode} />
      {buildMode && (
        <AutoBuildSwitch checked={autoBuild} onChange={handleAutoBuildToggle} />
      )}
    </>
  );

  const placeholder = !hasModels
    ? "Connect a model provider in Settings to start chatting"
    : buildMode
      ? "Describe the project to build..."
      : showConversation
        ? "What's on your mind?"
        : "Ask anything...";

  // An existing chat keeps its own model, so it shows as a label instead of a picker.
  const modelControl = visibleSession ? (
    <span
      title={`${visibleSession.provider} / ${visibleSession.model}`}
      className="flex h-8 min-w-0 max-w-full items-center gap-1.5 px-2 text-sm text-text-tertiary sm:max-w-64">
      <ProviderMark
        name={providers[visibleSession.provider as keyof typeof providers]?.name ?? visibleSession.provider}
        providerKey={visibleSession.provider}
      />
      <span className="truncate">{visibleSession.model}</span>
    </span>
  ) : hasModels ? (
    <ModelSelector models={flatModels} selected={selectedModel} onSelect={setSelectedModel} />
  ) : (
    <span className="px-2 text-xs text-text-tertiary">No models</span>
  );

  const composer = (variant: "hero" | "docked") => (
    <Composer
      key={composerKey}
      variant={variant}
      value={input}
      onChange={setInput}
      onSubmit={handleSend}
      busy={busy}
      disabled={!hasModels || sessionLoading || sessionMissing}
      placeholder={placeholder}
      textareaRef={textareaRef}
      toolbar={toolbar}
      footer={modelControl}
      onDictationError={(message) => showSnackbar(message, "warn", snackbarRef)}
    />
  );

  return (
    <AiLayout
      user={user}
      router={router}
      onNewChat={resetChat}
      onSessionRenamed={(id, title) =>
        setSession((prev) => (prev?.id === id ? { ...prev, title } : prev))
      }>
      <SnackBar ref={snackbarRef} />

      <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] min-w-0 flex-col overflow-hidden md:h-dvh">
        <ChatHeader
          title={visibleSession?.title ?? (sessionLoading ? "Loading chat" : sessionMissing ? "Chat not found" : "New chat")}
          meta={visibleSession ? `${visibleSession.provider} / ${visibleSession.model}` : undefined}
          onNewChat={resetChat}
        />

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
          {showConversation ? (
            <div
              role="log"
              aria-label="Conversation"
              aria-busy={busy || sessionLoading || undefined}
              className="mx-auto flex w-full max-w-225 flex-col gap-6 px-4 pt-6 pb-6 md:px-6">
              {sessionLoading ? (
                <MessagesSkeleton />
              ) : (
                session?.messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    userName={user.name}
                    avatarUrl={user.avatar_url}
                  />
                ))
              )}

              {isBuilding ? (
                <TypingIndicator label="Drafting your project" />
              ) : isSending ? (
                <TypingIndicator label="Thinking" />
              ) : null}

              {projectSpec && (
                <ProjectBuildCard
                  spec={projectSpec}
                  isCommitting={isCommitting}
                  onCommit={handleCommitSpec}
                  onCancel={handleCancelSpec}
                />
              )}

              <div ref={messagesEndRef} className="h-px shrink-0" aria-hidden />
            </div>
          ) : sessionMissing ? (
            <div className="mx-auto flex min-h-full w-full max-w-180 flex-col items-center justify-center gap-3 px-4 py-10 text-center md:px-6">
              <h2 className="text-xl font-semibold tracking-tight text-text">Chat not found</h2>
              <p className="max-w-md text-sm text-text-secondary">This chat was deleted or you do not have access to it.</p>
              <button
                type="button"
                onClick={resetChat}
                className="mt-2 inline-flex min-h-10 cursor-pointer items-center rounded-full bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                Start a new chat
              </button>
            </div>
          ) : (
            <div className="mx-auto flex min-h-full w-full max-w-200 flex-col justify-center gap-6 px-4 py-10 md:px-6">
              <div className="flex flex-col items-center gap-2 text-center animate-fade-in-up animate-duration-300 motion-reduce:animate-none">
                <SparklesIcon size={26} strokeWidth={1.75} className="mb-1 text-text" aria-hidden />
                <h2 className="max-w-2xl text-2xl font-medium tracking-tight text-balance text-text md:text-3xl">
                  {greetings[gIndex].replace("User", user.name)}
                </h2>
                <p className="max-w-md text-sm text-pretty text-text-tertiary">
                  {buildMode
                    ? "Describe a product and the agent drafts a project with a board, tickets and a schedule."
                    : "Ask questions, plan work or debug code. Switch to Build to turn an idea into a project."}
                </p>
              </div>

              {composer("hero")}

              {hasModels ? (
                <SuggestionGrid
                  suggestions={buildMode ? buildSuggestions : chatSuggestions}
                  onPick={pickSuggestion}
                  disabled={busy}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-hover px-6 py-8 text-center">
                  <p className="text-sm font-medium text-text">No models available</p>
                  <p className="max-w-sm text-sm text-text-tertiary">
                    Add an API key for a provider, or upgrade to use the built-in models.
                  </p>
                  <Link
                    href="/settings?section=providers"
                    className="mt-1 inline-flex h-8 items-center rounded-full bg-main px-3.5 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                    Connect a provider
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {showConversation && (
          <div className="relative shrink-0 px-3 pb-3 md:px-6 md:pb-4">
            {/* Fade messages out under the composer. */}
            <div
              className="pointer-events-none absolute inset-x-0 -top-6 h-6 bg-linear-to-t from-background md:from-background-secondary"
              aria-hidden
            />
            <div className="mx-auto w-full max-w-180">
              {composer("docked")}
              <p className="mt-2 text-center text-[11px] text-text-tertiary">
                AI can make mistakes. Check important information.
              </p>
            </div>
          </div>
        )}
      </main>
    </AiLayout>
  );
}
