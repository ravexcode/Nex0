/**
 * State of the full-screen animation shown from a successful sign-in until the
 * dashboard has its data. It lives in memory on purpose: the client navigation
 * keeps it, and a page reload starts without the animation.
 */
export type SignInPhase = "idle" | "active" | "leaving" | "cancelled";

/** Shorter than this the animation reads as a flicker. */
const MIN_VISIBLE_MS = 900;
/** Matches the sign-in-leave animation in animations.css. */
const LEAVE_MS = 400;
/** Never cover the app for longer than this, whatever happens underneath. */
const MAX_VISIBLE_MS = 12_000;

let phase: SignInPhase = "idle";
let startedAt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function setPhase(next: SignInPhase) {
  phase = next;
  for (const listener of listeners) listener();
}

function leave() {
  clearTimeout(timer);
  setPhase("leaving");
  timer = setTimeout(() => setPhase("idle"), LEAVE_MS);
}

/** Call right before navigating. Only the dashboard has the animation. */
export function startSignIn(destination: string) {
  if (!/^\/dashboard(?:[/?#]|$)/.test(destination)) return;
  clearTimeout(timer);
  startedAt = Date.now();
  timer = setTimeout(leave, MAX_VISIBLE_MS);
  setPhase("active");
}

/** Call when the dashboard has its data. Does nothing without a sign-in running. */
export function finishSignIn() {
  if (phase !== "active") return;
  clearTimeout(timer);
  timer = setTimeout(leave, Math.max(0, startedAt + MIN_VISIBLE_MS - Date.now()));
}

/** Removes the animation at once, for example to show an error. */
export function cancelSignIn() {
  clearTimeout(timer);
  setPhase("cancelled");
}

export function subscribeSignIn(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSignInPhase = (): SignInPhase => phase;
export const getServerSignInPhase = (): SignInPhase => "idle";
