import supabase from "@/lib/server/db";
import { Decrypt } from "@/lib/server/crypto";
import { checkOutboundUrl } from "@/lib/server/safe-url";
import { buildChatRequest, parseChatResponse } from "@/utils/ai-chat";
import { getChatSystemPrompt } from "@/lib/server/chat-context";

import type { Provider } from "@/types/user.types";

type ChatMessage = { role: "user" | "assistant"; content: string };

export type UserChatResult =
  | { ok: true; content: string | null }
  | { ok: false; status: number; message: string };

/**
 * Runs a chat completion against one of the user's own AI providers, on the
 * server. The stored key is decrypted here and never leaves the server.
 */
export async function runUserProviderChat(
  userId: string,
  provider: string,
  model: string,
  messages: ChatMessage[],
  options: { system?: boolean } = { system: true }
): Promise<UserChatResult> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("ai")
    .eq("id", userId)
    .maybeSingle();

  const providers = (profile?.ai ?? []) as Provider[];
  const config = providers.find((item) => item.name === provider);
  if (!config) return { ok: false, status: 404, message: "Provider not found" };

  const apiKey = config.api_key ? Decrypt(config.api_key) : "";
  // Tells the model it runs inside Ravexzero and who it is helping
  const system = options.system ? await getChatSystemPrompt(userId) : undefined;
  const chatRequest = buildChatRequest({ provider, model, messages, apiKey, url: config.url, system });
  if (!chatRequest) return { ok: false, status: 400, message: "Unsupported provider" };

  // Only custom URLs (Ollama, OpenAI-compatible) can point somewhere arbitrary.
  if (provider === "ollama" || provider === "other") {
    const check = await checkOutboundUrl(chatRequest.url);
    if (!check.ok) return { ok: false, status: 400, message: check.message };
  }

  const response = await fetch(chatRequest.url, { ...chatRequest.options, redirect: "error" });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      message: data?.error?.message ?? "AI request failed",
    };
  }

  return { ok: true, content: parseChatResponse(provider, data) };
}
