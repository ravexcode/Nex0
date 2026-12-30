"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import { useRouter } from "next/navigation";

import { getUser } from "@/modules/user.module";
import {
  createSession,
  addMessage,
} from "@/modules/ai.session.module";
import {
  buildChatRequest,
  parseChatResponse,
} from "@/utils/ai-chat";
import { sendChatRequest, openRouterChatRequest, userProviderChatRequest } from "@/client/ai";
import { OPENROUTER_MODEL_OPTIONS } from "@/utils/openrouter-models";
import { getSessionStr } from "@/services/session.service";
import {
  generateProjectSpec,
  commitProjectSpec,
} from "@/modules/ai.build-project.module";

import LoadingScreen from "@/components/screens/loading-screen";
import AiLayout from "@/components/ai/layout";
import ModelSelector, {
  type SelectorModel,
} from "@/components/ai/model-selector";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import ProjectBuildCard from "@/components/ai/project-build-card";

import { rng } from "@/utils/rng";
import { providers } from "@/utils/getURL";

import {
  IconArrowUp,
  IconMessage,
  IconBuildingSkyscraper,
} from "@tabler/icons-react";

import type { UserData } from "@/types/user.types";
import type { AiChatSession, AiChatMessage } from "@/types/ai.types";
import type { AiProjectSpec } from "@/types/ai-project.types";

type FlatModel = SelectorModel;

function ModeToggle({
  buildMode,
  onChange,
}: {
  buildMode: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex rounded-md border border-border overflow-hidden text-sm">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={
          "px-2 py-1.5 cursor-pointer duration-200 flex items-center gap-1 " +
          (!buildMode ? "bg-main text-white" : "hover:bg-surface-hover")
        }>
        <IconMessage size={14} />
        Chat
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        className={
          "px-2 py-1.5 cursor-pointer duration-200 flex items-center gap-1 " +
          (buildMode ? "bg-main text-white" : "hover:bg-surface-hover")
        }>
        <IconBuildingSkyscraper size={14} />
        Build
      </button>
    </div>
  );
}

function AutoBuildCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="accent-main w-3.5 h-3.5 cursor-pointer"
      />
      Auto-build
    </label>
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

interface Props {
  initialSession?: AiChatSession;
}

export default function AiPage({ initialSession }: Props) {
  const router = useRouter();
  const snackbarRef = useRef(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<UserData>();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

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

  const [session, setSession] = useState<AiChatSession | undefined>(initialSession);

  const [gIndex] = useState(() => rng(greetings.length));

  const flatModels = user
    ? [
        ...flattenModels(user),
        // Built-in OpenRouter (app key, paid plans only — missing plan counts as free)
        ...((user.plan || "free").toLowerCase() !== "free"
          ? OPENROUTER_MODEL_OPTIONS.map((option) => ({
              providerKey: "openrouter",
              providerName: providers.openrouter.name,
              model: option.id,
              displayName: option.name,
              group: option.group,
            }))
          : []),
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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  const resetChat = useCallback(() => {
    setSession(undefined);
    setInput("");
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
    router.push(`/projects/${team.team_id}`);
  };

  const handleCancelSpec = () => {
    if (isCommitting) return;
    setProjectSpec(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending || !user) return;
    if (!selectedModel) {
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
        selectedModel.providerKey,
        selectedModel.model,
        snackbarRef
      );

      if (!createResult.success || !createResult.data) {
        setIsSending(false);
        showSnackbar("Failed to create session", "critic", snackbarRef);
        return;
      }

      targetSessionId = createResult.data.id;
      targetSession = createResult.data;

      // Optimistic update: show session immediately
      setSession(targetSession);
      router.push(`/ai/${targetSessionId}`, { scroll: false });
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

    setSession(userResult.data);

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
        provider: selectedModel.providerKey,
        model: selectedModel.model,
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
          router.push(`/projects/${team.team_id}`);
        }

        setIsSending(false);
        return;
      }

      setProjectSpec(spec);
      setIsSending(false);
      return;
    }

    let aiContent: string | null = null;

    if (selectedModel.providerKey === "openrouter") {
      // Built-in provider: app key lives server-side, paid plans only
      const token = getSessionStr();
      if (!token) {
        showSnackbar("Session expired", "critic", snackbarRef);
        setIsSending(false);
        return;
      }

      const res = await openRouterChatRequest(
        token,
        selectedModel.model,
        chatMessages
      );

      if (res.status === 403) {
        showSnackbar("OpenRouter requires a paid plan", "warn", snackbarRef);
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
        (p) => p.name === selectedModel.providerKey
      );

      if (!providerConfig) {
        showSnackbar("Provider not found", "critic", snackbarRef);
        setIsSending(false);
        return;
      }

      if (selectedModel.providerKey === "ollama") {
        // Ollama needs no key and usually runs on the user's own machine,
        // so the browser calls it directly.
        const chatRequest = buildChatRequest({
          provider: selectedModel.providerKey,
          model: selectedModel.model,
          messages: chatMessages,
          url: providerConfig.url,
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
        aiContent = parseChatResponse(selectedModel.providerKey, aiData);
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
          selectedModel.providerKey,
          selectedModel.model,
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

    setSession(assistantResult.data);
    setIsSending(false);
  };

  if (!user) return <LoadingScreen />;

  return (
    <AiLayout user={user} router={router} onNewChat={resetChat}>
      <SnackBar ref={snackbarRef} />

      <main className="w-full flex flex-col items-center justify-center max-w-350 mx-auto p-5">
        {session ? (
          <>
            <section className="h-full w-full flex flex-col items-end overflow-y-auto max-h-[70vh] gap-3 py-4">
              {session.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    "w-full flex " +
                    (msg.sent_by === "user" ? "justify-end" : "justify-start")
                  }>
                  <div
                    className={
                      "w-max max-w-250 rounded-xl px-4 py-2 " +
                      (msg.sent_by === "user"
                        && "bg-main text-white px-6")
                    }>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="w-full flex justify-start">
                  <div className="bg-surface border border-border rounded-xl px-4 py-2 text-sm text-text-secondary">
                    Thinking...
                  </div>
                </div>
              )}

              {isBuilding && (
                <div className="w-full flex justify-start">
                  <div className="bg-surface border border-border rounded-xl px-4 py-2 text-sm text-text-secondary">
                    Building project...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </section>

            {projectSpec && (
              <div className="w-full mb-3">
                <ProjectBuildCard
                  spec={projectSpec}
                  isCommitting={isCommitting}
                  onCommit={handleCommitSpec}
                  onCancel={handleCancelSpec}
                />
              </div>
            )}

            <section className="w-full mt-auto p-3 px-5 rounded-xl border border-border bg-surface flex flex-col gap-2 animate-fade-in-up">
              <div className="w-full flex items-center gap-3">
                <ModeToggle buildMode={buildMode} onChange={setBuildMode} />
                {buildMode && (
                  <AutoBuildCheckbox
                    checked={autoBuild}
                    onChange={handleAutoBuildToggle}
                  />
                )}
              </div>

              <form onSubmit={handleSend} className="w-full flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    buildMode
                      ? "Describe the project to build"
                      : "Ask me anything"
                  }
                  aria-label="Message"
                  className="w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
                  disabled={isSending || isBuilding || isCommitting}
                />

                <button
                  type="submit"
                  disabled={
                    isSending ||
                    isBuilding ||
                    isCommitting ||
                    !input.trim()
                  }
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-text text-background transition-[background-color,opacity] duration-150 hover:bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Send message">
                  <IconArrowUp size={18} aria-hidden />
                </button>
              </form>

              <div className="w-full cursor-default text-sm font-light py-1">
                {session.provider} / {session.model}
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="h-full w-full flex flex-col items-center justify-center">
              <div className="flex h-full cursor-default select-none flex-col items-center justify-center px-4 text-center text-3xl font-medium tracking-tight text-text md:text-4xl">
                {greetings[gIndex].replace("User", user.name)}
              </div>
            </section>

            <section className="w-full p-3 px-5 rounded-xl border border-border bg-surface flex flex-col gap-2 animate-fade-in-up">
              <div className="w-full flex items-center gap-3">
                <ModeToggle buildMode={buildMode} onChange={setBuildMode} />
                {buildMode && (
                  <AutoBuildCheckbox
                    checked={autoBuild}
                    onChange={handleAutoBuildToggle}
                  />
                )}
              </div>

              <form onSubmit={handleSend} className="w-full flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    flatModels.length > 0
                      ? buildMode
                        ? "Describe the project to build"
                        : "Ask me anything"
                      : "No models available"
                  }
                  aria-label="Message"
                  className="w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
                  disabled={
                    isSending ||
                    isBuilding ||
                    isCommitting ||
                    flatModels.length === 0
                  }
                />

                <button
                  type="submit"
                  disabled={
                    isSending ||
                    isBuilding ||
                    isCommitting ||
                    !input.trim() ||
                    flatModels.length === 0
                  }
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-text text-background transition-[background-color,opacity] duration-150 hover:bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Send message">
                  <IconArrowUp size={18} aria-hidden />
                </button>
              </form>

              <div className="w-full flex items-center justify-between text-sm font-light py-1">
                {flatModels.length > 0 ? (
                  <ModelSelector
                    models={flatModels}
                    selected={selectedModel}
                    onSelect={setSelectedModel}
                  />
                ) : (
                  <span className="text-text-secondary">No models available</span>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </AiLayout>
  );
}
