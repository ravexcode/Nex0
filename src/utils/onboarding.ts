//Types imports
import type { UserData } from "@/types/user.types";

//Stored per user so another account on the same browser still gets onboarding
const ONBOARDING_KEY = "ravexzero:onboarding-done";
//Accounts older than this are never treated as first-time users
const NEW_ACCOUNT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function keyFor(userId: string) {
  return `${ONBOARDING_KEY}:${userId}`;
}

//True once the user launched their first project or skipped onboarding
export function hasFinishedOnboarding(user: Pick<UserData, "id">): boolean {
  if(typeof window === "undefined") return true;

  try {
    return window.localStorage.getItem(keyFor(user.id)) === "1";
  } catch {
    //Storage blocked: never trap the user in onboarding
    return true;
  }
}

//Marks onboarding as done (launched or skipped)
export function markOnboardingDone(user: Pick<UserData, "id">) {
  try {
    window.localStorage.setItem(keyFor(user.id), "1");
  } catch {
    //Ignore storage errors, the user can still continue
  }
}

//Only first-time users go to /get-started: no projects yet and onboarding not
//finished or skipped. Only the dashboard should redirect based on this.
export function needsOnboarding(user: UserData | null | undefined): boolean {
  if(!user) return false;
  if((user.teams?.length ?? 0) > 0) return false;

  //Logging out clears localStorage, so older accounts are not sent back here
  if(user.created_at) {
    const created = new Date(user.created_at).getTime();
    if(!Number.isNaN(created) && Date.now() - created > NEW_ACCOUNT_WINDOW_MS) return false;
  }

  return !hasFinishedOnboarding(user);
}
