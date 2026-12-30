import type { PaidPlan } from "@/utils/plans";
import { captureRequest } from "@/client/payment";

type CaptureData = {
  plan: PaidPlan;
  token: string;
}

export async function captureController(data: CaptureData) {
  const req = await captureRequest(data.token, data.plan);

  if(req.status >= 205) {
    return {
      message: req.data.message,
      status: req.status
    };
  }

  return {
    message: req.data.message,
    status: req.status,
    link: req.data.checkout_link
  }
}
