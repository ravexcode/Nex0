import { apiFetch } from "@/utils/http";

export async function getProjectRequest(token: string, id: number) {
  return apiFetch(`/api/projects/${id}`, {
    method: "GET",
    token,
  });
}

export async function createProjectRequest(token: string, project: unknown) {
  return apiFetch("/api/projects", {
    method: "POST",
    token,
    body: project,
  });
}

export async function updateProjectRequest(token: string, project: unknown) {
  return apiFetch("/api/projects", {
    method: "PUT",
    token,
    body: project,
  });
}

export async function deleteProjectRequest(token: string, id: number) {
  return apiFetch(`/api/projects/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function saveKanbanRequest(
  token: string,
  projectId: number,
  kanban_data: unknown
) {
  return apiFetch(`/api/projects/${projectId}/kanban`, {
    method: "POST",
    token,
    body: { kanban_data },
  });
}
