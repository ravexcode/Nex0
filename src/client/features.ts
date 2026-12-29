import { apiFetch, buildHeaders, parseResponse } from "@/utils/http";

export async function loadFlowchartRequest(token: string, teamId: number) {
  return apiFetch(`/api/teams/${teamId}/flowchart`, { method: "GET", token });
}

export async function saveFlowchartRequest(token: string, teamId: number, flowchart: { nodes: unknown[]; edges: unknown[] }) {
  return apiFetch(`/api/teams/${teamId}/flowchart`, { method: "PUT", token, body: flowchart });
}

export async function setProjectPrivacyRequest(token: string, teamId: number, is_private: boolean) {
  return apiFetch(`/api/teams/${teamId}/privacy`, { method: "PUT", token, body: { is_private } });
}

export async function loadGithubRequest(token: string, teamId: number) {
  return apiFetch(`/api/teams/${teamId}/github`, { method: "GET", token });
}

export async function connectGithubRequest(token: string, teamId: number, owner: string, repo: string) {
  return apiFetch(`/api/teams/${teamId}/github`, { method: "PUT", token, body: { owner, repo } });
}

export async function disconnectGithubRequest(token: string, teamId: number) {
  return apiFetch(`/api/teams/${teamId}/github`, { method: "DELETE", token });
}

export async function loadSlackRequest(token: string, teamId: number) {
  return apiFetch(`/api/teams/${teamId}/slack`, { method: "GET", token });
}

export async function connectSlackRequest(token: string, teamId: number, channel: string) {
  return apiFetch(`/api/teams/${teamId}/slack`, { method: "PUT", token, body: { channel } });
}

export async function sendSlackRequest(token: string, teamId: number, text: string) {
  return apiFetch(`/api/teams/${teamId}/slack`, { method: "POST", token, body: { text } });
}

export async function uploadAvatarRequest(token: string, file: File) {
  const body = new FormData();
  body.append("file", file);
  const headers = buildHeaders(token);
  delete (headers as { "Content-Type"?: string })["Content-Type"];

  const req = await fetch("/api/users/avatar", {
    method: "POST",
    headers,
    body,
  });
  const data = await parseResponse(req);
  return { status: req.status, data };
}
