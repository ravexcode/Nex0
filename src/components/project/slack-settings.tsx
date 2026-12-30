"use client";

import { useEffect, useState } from "react";
import { connectSlackRequest, loadSlackRequest, sendSlackRequest } from "@/client/features";
import { getSessionStr } from "@/services/session.service";

export default function SlackSettings({ projectId }: { projectId: number }) {
  const [channels, setChannels] = useState<string[]>([]);
  const [channel, setChannel] = useState("#ravexzero");
  const [connected, setConnected] = useState<string | null>(null);
  const [text, setText] = useState("Project update from Ravexzero");
  const [mode, setMode] = useState<"live" | "mock">("mock");
  const [messages, setMessages] = useState<Array<{ text: string; sent_at: string; mode: string }>>([]);
  const [status, setStatus] = useState("");

  async function refresh() {
    const token = getSessionStr();
    if (!token) return;
    const response = await loadSlackRequest(token, projectId);
    if (response.status >= 400) {
      setStatus(response.data.message || "Slack is unavailable");
      return;
    }
    setMode(response.data.mode);
    setChannels(response.data.channels ?? []);
    setConnected(response.data.connection?.channel ?? null);
    setMessages(response.data.messages ?? []);
    if (response.data.connection?.channel) setChannel(response.data.connection.channel);
  }

  useEffect(() => {
    // Async load: state updates run after the request resolves, not synchronously in the effect.
    const timer = setTimeout(() => void refresh(), 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-text-secondary">
        {mode === "mock" ? "No Slack bot token is configured, so messages stay in the local mock." : "Messages are posted with the configured Slack bot token."}
      </p>
      <label className="flex flex-col gap-1 text-sm">
        Channel
        <select value={channel} onChange={(event) => setChannel(event.target.value)} className="min-h-10 rounded-md border border-border bg-background px-2">
          {(channels.length ? channels : [channel]).map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <button
        type="button"
        className="min-h-10 w-max rounded-md border border-border px-3 text-sm"
        onClick={async () => {
          const token = getSessionStr();
          if (!token) return;
          const response = await connectSlackRequest(token, projectId, channel);
          setStatus(response.status < 400 ? `Connected to ${channel}.` : response.data.message);
          if (response.status < 400) setConnected(channel);
        }}>
        Connect channel
      </button>
      {connected && (
        <form
          className="flex flex-col gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            const token = getSessionStr();
            if (!token) return;
            const response = await sendSlackRequest(token, projectId, text);
            setStatus(response.status < 400 ? "Message sent." : response.data.message);
            if (response.status < 400) refresh();
          }}>
          <label className="flex flex-col gap-1 text-sm">
            Message
            <input value={text} onChange={(event) => setText(event.target.value)} className="min-h-10 rounded-md border border-border bg-background px-3" />
          </label>
          <button type="submit" className="min-h-10 w-max rounded-md bg-main px-3 text-sm font-medium text-on-main">
            Send to Slack
          </button>
        </form>
      )}
      <p className="text-sm text-text-secondary" role="status">{status}</p>
      <ul className="flex flex-col gap-2">
        {messages.map((message) => (
          <li key={message.sent_at + message.text} className="rounded-md border border-border px-3 py-2 text-sm">
            {message.text}
            <span className="mt-1 block text-text-secondary">{message.mode}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
