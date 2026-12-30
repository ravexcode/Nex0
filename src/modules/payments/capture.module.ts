import type { PaidPlan } from "@/utils/plans";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { captureService } from "@/services/payments/payment.service";

export async function capture(router: AppRouterInstance, snackbar: React.RefObject<null>, plan: PaidPlan) {
  const data = await captureService({
    router,
    snackbar,
    plan
  });

  return data;
}