"use client";

//React imports
import { useEffect, useRef, useState } from "react";

//Hooks imports
import { MousePointer2Icon, SendIcon } from "lucide-react";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
}

const seedMessages: Message[] = [
  { id: 1, role: "assistant", content: "Hello! What are we building today?" },
];

const cannedReplies = [
  "Got it. I can help you plan that project, break it into issues and generate the database schema.",
  "Good call. Want me to create the tasks and put them on the kanban board?",
  "I can also draft the ERD tables for that feature or write the markdown ticket.",
];

export default function AiShowcase() {
  const [ messages, setMessages ] = useState<Message[]>(seedMessages);
  const [ draft, setDraft ] = useState("");
  const [ thinking, setThinking ] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTop = thread.scrollHeight;
  }, [messages, thinking]);

  const send = () => {
    if(!draft.trim() || thinking) return;

    const userMessage: Message = {
      id: messages.length + 1,
      role: "user",
      content: draft.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setDraft("");
    setThinking(true);

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          role: "assistant",
          content: cannedReplies[prev.length % cannedReplies.length],
        },
      ]);
      setThinking(false);
    }, 900);
  };

  return (
    <div
    className="w-full aspect-video rounded-md border border-border bg-surface flex flex-col overflow-hidden">
      <div
      className="flex justify-between items-center px-5 py-3 border-b border-border">
        <p
        className="flex items-center gap-2 text-sm font-medium tracking-wide">
          <MousePointer2Icon
          size={16}
          strokeWidth={2}
          className="text-main" />
          Ravexzero AI
        </p>

        <span
        className="rounded-full border border-main/40 bg-main/20 px-2.5 py-0.5 text-[10px] font-medium text-main">
          claude / latest
        </span>
      </div>

      <div
      ref={threadRef}
      className="flex-1 flex flex-col gap-3 overflow-y-auto scrollbar-hide px-5 py-4">
        {
          messages.map((message) => (
            <div
            key={message.id}
            className={"w-max max-w-80% flex flex-col gap-1 " + (message.role === "user" ? "items-end self-end" : "items-start self-start")}>
              <p
              className={"text-[10px] text-text/40 " + (message.role === "user" ? "text-right" : "")}>
                {message.role === "user" ? "you" : "assistant"}
              </p>
              <div
              className={"rounded-md px-3 py-2 text-sm " + (message.role === "user" ? "bg-main text-on-main" : "bg-surface-hover text-text/90")}>
                {message.content}
              </div>
            </div>
          ))
        }

        {
          thinking && (
            <div
            className="w-max max-w-80% self-start flex items-center gap-2 rounded-md bg-surface-hover px-3 py-2 text-sm text-text/50">
              <span
              className="h-1.5 w-1.5 rounded-full bg-main animate-pulse" />
              Thinking...
            </div>
          )
        }

        <div ref={bottomRef} />
      </div>

      <div
      className="px-5 py-3 border-t border-border flex gap-2">
        <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
        placeholder="Ask about your project..."
        className="w-full rounded-sm bg-surface border border-border px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main focus:border-main" />
        <button
        type="button"
        onClick={send}
        aria-label="Send message"
        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md bg-main px-3 text-on-main transition-[filter,opacity] duration-150 hover:brightness-110 disabled:opacity-50"
        disabled={thinking}>
          <SendIcon
          size={16}
          strokeWidth={2}
          aria-hidden />
        </button>
      </div>
    </div>
  )
}
