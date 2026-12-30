import { apiFetch, buildHeaders, parseResponse } from "@/utils/http";

export async function loadFlowchartRequest(token: string, projectId: number) {
  return apiFetch(`/api/projects/${projectId}/flowchart`, { method: "GET", token });
}

export async function saveFlowchartRequest(token: string, projectId: number, flowchart: { nodes: unknown[]; edges: unknown[] }) {
  return apiFetch(`/api/projects/${projectId}/flowchart`, { method: "PUT", token, body: flowchart });
}

export async function setProjectPrivacyRequest(token: string, projectId: number, is_private: boolean) {
  return apiFetch(`/api/projects/${projectId}/privacy`, { method: "PUT", token, body: { is_private } });
}

export async function loadGithubRequest(token: string, projectId: number) {
  return apiFetch(`/api/projects/${projectId}/github`, { method: "GET", token });
}

export async function connectGithubRequest(token: string, projectId: number, owner: string, repo: string) {
  return apiFetch(`/api/projects/${projectId}/github`, { method: "PUT", token, body: { owner, repo } });
}

export async function disconnectGithubRequest(token: string, projectId: number) {
  return apiFetch(`/api/projects/${projectId}/github`, { method: "DELETE", token });
}

export async function loadSlackRequest(token: string, projectId: number) {
  return apiFetch(`/api/projects/${projectId}/slack`, { method: "GET", token });
}

export async function connectSlackRequest(token: string, projectId: number, channel: string) {
  return apiFetch(`/api/projects/${projectId}/slack`, { method: "PUT", token, body: { channel } });
}

export async function sendSlackRequest(token: string, projectId: number, text: string) {
  return apiFetch(`/api/projects/${projectId}/slack`, { method: "POST", token, body: { text } });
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
