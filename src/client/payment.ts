import type { PaidPlan } from "@/utils/plans";
import { apiFetch } from "@/utils/http";

export async function captureRequest(token: string, plan: PaidPlan) {
  return apiFetch("/api/payments/capture", {
    method: "POST",
    token,
    body: {
      plan,
    },
  });
}
