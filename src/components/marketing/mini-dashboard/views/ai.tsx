"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpIcon, SparklesIcon } from "lucide-react";

export type ChatMessage = { role: "user" | "assistant"; text: string };

const SUGGESTIONS = [
  "What is in progress?",
  "Summarize this project",
  "Draft a Slack update",
];

export default function AiView({
  messages,
  projectTitle,
  answer,
  onSend,
}: {
  messages: ChatMessage[];
  projectTitle: string;
  answer: (question: string) => string;
  onSend: (message: ChatMessage) => void;
}) {
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, thinking]);

  function send(text: string) {
    const question = text.trim();
    if (!question || thinking) return;
    onSend({ role: "user", text: question });
    setDraft("");
    setThinking(true);
    timer.current = setTimeout(() => {
      onSend({ role: "assistant", text: answer(question) });
      setThinking(false);
    }, 700);
  }

  return (
    <section className="flex h-full min-h-80 flex-col">
      <div ref={list} className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-4 py-5">
        {messages.length === 0 && (
          <div className="m-auto flex max-w-sm flex-col items-center text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface shadow-card">
              <SparklesIcon size={18} className="text-text" aria-hidden />
            </span>
            <p className="mt-3 text-base font-medium text-text">Ask about {projectTitle}</p>
            <p className="mt-1 text-sm text-text-tertiary">Tickets, boards and the flowchart, answered from your workspace.</p>
          </div>
        )}

        {messages.map((message, index) => message.role === "user" ? (
          <p key={index} className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-white px-3.5 py-2 text-sm text-black">
            {message.text}
          </p>
        ) : (
          <div key={index} className="flex max-w-[85%] gap-2.5">
            <Image src="/logos/logo.svg" alt="" width={24} height={24} className="mt-0.5 h-6 w-6 shrink-0 rounded-md border border-border bg-surface p-1" />
            <p className="text-sm leading-relaxed text-text-secondary">{message.text}</p>
          </div>
        ))}

        {thinking && (
          <div className="flex items-center gap-2.5" role="status" aria-label="Ravexzero is answering">
            <Image src="/logos/logo.svg" alt="" width={24} height={24} className="h-6 w-6 rounded-md border border-border bg-surface p-1" />
            <span className="flex gap-1">
              {[0, 1, 2].map((dot) => (
                <span key={dot} className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-tertiary" style={{ animationDelay: `${dot * 120}ms` }} />
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => send(suggestion)}
              className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-text-secondary transition-colors duration-150 hover:border-border-hover hover:text-text">
              {suggestion}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2 rounded-xl border border-border bg-surface p-1.5 pl-3 focus-within:border-border-hover"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}>
          <label className="sr-only" htmlFor="landing-ai">Ask Ravexzero</label>
          <input
            id="landing-ai"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-8 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-tertiary"
            placeholder="Ask about this workspace" />
          <span className="hidden text-xs text-text-tertiary sm:block">Ravexzero AI</span>
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || thinking}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black transition-opacity duration-150 disabled:opacity-30">
            <ArrowUpIcon size={16} strokeWidth={2.25} aria-hidden />
          </button>
        </form>
      </div>
    </section>
  );
}
