import { apiFetch } from "@/utils/http";

// `website` is a hidden honeypot field: people leave it empty, bots fill it.

export async function submitSuggestionRequest(data: {
  title: string;
  description: string;
  email: string;
  website?: string;
}) {
  return apiFetch("/api/support/suggestions", {
    method: "POST",
    body: data,
  });
}

export async function submitBugRequest(data: {
  title: string;
  description: string;
  steps: string;
  version: string;
  email: string;
  screenshot_url: string;
  error_date: string;
  website?: string;
}) {
  return apiFetch("/api/support/bugs", {
    method: "POST",
    body: data,
  });
}
