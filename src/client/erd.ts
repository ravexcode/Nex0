import { apiFetch } from "@/utils/http";

export async function saveERDRequest(
  token: string,
  payload: unknown
) {
  return apiFetch(`/api/projects/${(payload as { projectId: string | number }).projectId}/erd`, {
    method: "POST",
    token,
    body: payload,
  });
}
