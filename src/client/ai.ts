import { apiFetch } from "@/utils/http";

//-------- AI transport --------

export async function sendChatRequest(
  url: string,
  options: RequestInit
) {
  return fetch(url, options);
}

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function openRouterChatRequest(
  token: string,
  model: string,
  messages: ChatMessage[]
) {
  return apiFetch("/api/ai/openrouter/chat", {
    method: "POST",
    token,
    body: { model, messages },
  });
}

// Chat with a user-connected provider through the server, which holds the key.
export async function userProviderChatRequest(
  token: string,
  provider: string,
  model: string,
  messages: ChatMessage[]
) {
  return apiFetch("/api/ai/chat", {
    method: "POST",
    token,
    body: { provider, model, messages },
  });
}
