import {
  createCheckoutController,
  createHostedCheckoutController,
  fetchPaymentStatusController,
} from "@/controllers/payments/checkout.controller";
import { deleteSessionStr, getSessionStr } from "@/services/session.service";
import type { CheckoutResult, CheckoutTarget, PaymentStatusResult } from "@/types/checkout.types";
import { checkoutPath } from "@/utils/checkout";

const OFFLINE = "Ravexzero could not be reached. Check your connection and try again.";
const NOT_STARTED = "The payment could not be started. Nothing was charged. Try again.";

/** Plan sessions are reused for this long. Stripe keeps them open for 24 hours. */
const REUSE_MS = 30 * 60 * 1000;

// Sessions by user and target, so React's double effects and going back to the
// page do not create a new Stripe session each time.
const started = new Map<string, { at: number; result: Promise<CheckoutResult> }>();

/**
 * The token was rejected and could not be refreshed. It is removed because
 * the sign-in page sends anyone who still has one straight back here.
 */
function expireSession() {
  deleteSessionStr();
  window.dispatchEvent(new Event("signin-change"));
}

async function createSession(token: string, target: CheckoutTarget): Promise<CheckoutResult> {
  try {
    const req = await createCheckoutController(token, target);

    if (req.status === 401) {
      expireSession();
      return { state: "signed-out" };
    }
    // 4xx messages explain what to change; server errors may be technical.
    if (req.status >= 500) return { state: "error", message: NOT_STARTED };
    if (req.status >= 400 || !req.client_secret || !req.summary) {
      return { state: "error", message: req.message ?? NOT_STARTED };
    }

    return { state: "ready", session: { client_secret: req.client_secret, summary: req.summary } };
  } catch {
    return { state: "error", message: OFFLINE };
  }
}

export async function startCheckoutService(target: CheckoutTarget): Promise<CheckoutResult> {
  const token = getSessionStr();
  if (!token) return { state: "signed-out" };

  const key = `${token} ${checkoutPath(target)}`;
  const known = started.get(key);
  if (known && Date.now() - known.at < REUSE_MS) return known.result;

  const entry = { at: Date.now(), result: createSession(token, target) };
  started.set(key, entry);

  const result = await entry.result;
  // A team's members can change between visits, so only simultaneous calls share it.
  if ((result.state !== "ready" || target.kind === "team") && started.get(key) === entry) {
    started.delete(key);
  }
  return result;
}

/** Forgets the stored sessions, so the next start creates a new one. */
export function resetCheckoutService() {
  started.clear();
}

/** The link of Stripe's hosted page, or the reason there is none. */
export async function getHostedCheckoutService(
  target: CheckoutTarget,
): Promise<{ link: string } | { signedOut: true } | { message: string }> {
  const token = getSessionStr();
  if (!token) return { signedOut: true };

  try {
    const req = await createHostedCheckoutController(token, target);
    if (req.status === 401) {
      expireSession();
      return { signedOut: true };
    }
    if (req.status >= 500) return { message: NOT_STARTED };
    return req.link ? { link: req.link } : { message: req.message ?? NOT_STARTED };
  } catch {
    return { message: OFFLINE };
  }
}

export async function getPaymentStatusService(sessionId: string): Promise<PaymentStatusResult> {
  const token = getSessionStr();
  if (!token) return { state: "signed-out" };

  try {
    const req = await fetchPaymentStatusController(token, sessionId);
    if (req.status === 401) {
      expireSession();
      return { state: "signed-out" };
    }
    if (req.status === 404) return { state: "not-found" };
    if (req.status >= 400 || !req.payment) {
      return { state: "error", message: "The payment status could not be loaded. Try again." };
    }

    // The cached profile holds the old plan for up to a day.
    if (req.payment.state === "paid") window.localStorage.removeItem("user");

    return { state: "ready", payment: req.payment };
  } catch {
    return { state: "error", message: OFFLINE };
  }
}
