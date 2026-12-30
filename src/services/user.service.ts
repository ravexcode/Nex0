import {
  getSessionStr,
  logOut
} from "@/services/session.service";

import { fetchProfile, UpdateUserController, updateAiProvidersController, saveDashboardController } from "@/controllers/user.controller";

import type { DashboardLayout } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { showSnackbar } from "@/components/ui/snackbar";
import { currentPlan, planName } from "@/utils/plans";
import checkStatus from "@/utils/check-status";
import { isSameLayout, sanitizeLayout } from "@/utils/dashboard-layout";

export const USER_LOAD_ERROR = "ravexzero:user-load-error";

type GetData = {
  router: AppRouterInstance;
}

type UpdateData = {
  router: AppRouterInstance;
  updatable: {
    name: string;
    avatar_url?: string;
  };
  snackbar: React.RefObject<null>;
}

export async function getUserService(data: GetData) {
  const token = getSessionStr();
  const router = data.router;

  if(!token) return logOut(router);

  const req = await fetchProfile({ token });

  if(req.status === 401) return logOut(router);
  if(req.status >= 400) {
    // Pages keep the loading screen while the user is undefined; it listens
    // for this event and shows the error with a retry instead of spinning.
    window.dispatchEvent(new CustomEvent(USER_LOAD_ERROR, {
      detail: { status: req.status, message: req.message ?? "Could not load your account" },
    }));
    return undefined;
  }

  let plan : string = "Free";
  let teams = [];

  const oAuthUser = req.data.user;
  const profile = req.data.profile;
  const payments = req.data.payments;

  // Display name of the current plan ("Free", "Plus", "Pro", "Ultra").
  plan = planName(currentPlan(profile.plan, payments));
  
  if(req.data.projects && req.data.projects.length >= 1) {
    teams = req.data.projects;
  }

  const username = oAuthUser.user_metadata?.display_name || profile.display_name;

  const user : UserData = {
    "id": profile.id,
    "email": profile.email,
    "name": username,
    "plan": plan,
    "teams": teams,
    "to_do_list": profile.to_do_list,
    "created_at": profile.created_at,
    "last_sign_in": oAuthUser.last_sign_in_at,
    "avatar_url": profile.avatar_url,
    "ai": profile.ai,
    "ai_sessions": profile.ai_sessions,
    "dashboard": profile.dashboard
  }

  const now = new Date();

  window.localStorage.setItem("user", JSON.stringify(user));
  window.localStorage.setItem("cached_at", now.toString());

  return user;
}

export async function updateUserService(data: UpdateData) {
  const token = getSessionStr();
  const router = data.router;

  if(!token) return router.push("/auth/signin");

  const req = await UpdateUserController({
    token,
    updatable: data.updatable
  });

  if(req.status === 401) return router.push("/auth/signin");
  
  return showSnackbar(
    req.message,
    checkStatus(req.status),
    data.snackbar
  );
}

type UpdateAiProvidersData = {
  router: AppRouterInstance;
  ai_providers: Array<{
    name: string;
    api_key: string;
    models: string[];
    url?: string;
  }>;
  snackbar: React.RefObject<null>;
}

export async function updateAiProvidersService(data: UpdateAiProvidersData) {
  const token = getSessionStr();
  const router = data.router;

  if(!token) return router.push("/auth/signin");

  const req = await updateAiProvidersController({
    token,
    ai_providers: data.ai_providers
  });

  if(req.status === 401) return router.push("/auth/signin");

  showSnackbar(
    req.message,
    checkStatus(req.status),
    data.snackbar
  );

  return req.status < 205;
}

/* ------------------------------------------------------------ dashboard */

/**
 * A layout the server doesn't have yet. It only lives in this browser until a save
 * works. `base` is the server's layout when it was stored: if the server has another
 * one by the next visit, a newer save from elsewhere replaced it and the server wins.
 */
type UnsavedDashboard = {
  layout: DashboardLayout | null;
  base: DashboardLayout | null;
}

export type SaveDashboardResult = "saved" | "failed" | "superseded";

const dashboardKey = (userId: string) => `ravexzero:dashboard:${userId}`;

function readUnsavedDashboard(userId: string): UnsavedDashboard | null {
  try {
    const stored = JSON.parse(window.localStorage.getItem(dashboardKey(userId)) ?? "null");
    if(!stored || typeof stored !== "object") return null;
    return { layout: sanitizeLayout(stored.layout), base: sanitizeLayout(stored.base) };
  } catch {
    return null;
  }
}

export function keepDashboardLocallyService(
  userId: string,
  layout: DashboardLayout | null,
  base: DashboardLayout | null
) {
  try {
    window.localStorage.setItem(dashboardKey(userId), JSON.stringify({ layout, base }));
  } catch {
    //Storage blocked or full: the server save is the only copy
  }
}

export function loadDashboardService(user: UserData) {
  const server = sanitizeLayout(user.dashboard);
  const unsaved = readUnsavedDashboard(user.id);

  return {
    layout: unsaved && isSameLayout(unsaved.base, server) ? unsaved.layout : server,
    server
  };
}

function onDashboardSaved(userId: string, layout: DashboardLayout | null) {
  try {
    const unsaved = readUnsavedDashboard(userId);
    if(unsaved && isSameLayout(unsaved.layout, layout)) {
      window.localStorage.removeItem(dashboardKey(userId));
    } else if(unsaved) {
      //Edited again while this save was running
      keepDashboardLocallyService(userId, unsaved.layout, layout);
    }

    const cached = JSON.parse(window.localStorage.getItem("user") ?? "null");
    if(cached?.id === userId) {
      window.localStorage.setItem("user", JSON.stringify({ ...cached, dashboard: layout }));
    }
  } catch {
    //Storage blocked: the server already has the layout
  }
}

type SaveDashboardData = {
  router: AppRouterInstance;
  userId: string;
  layout: DashboardLayout | null;
  /** Leave out to save silently: no message and no redirect (page unloading, background sync). */
  snackbar?: React.RefObject<null>;
}

//Saves run one at a time and only the newest waiting one is sent, so an older
//request can never land after a newer one.
let lastDashboardSave = 0;
let dashboardSaves: Promise<unknown> = Promise.resolve();

export function saveDashboardService(data: SaveDashboardData): Promise<SaveDashboardResult> {
  //Read now: another account could be signed in by the time the save runs
  const token = getSessionStr();
  const save = ++lastDashboardSave;

  const run = dashboardSaves.then(() =>
    save === lastDashboardSave ? sendDashboard(data, token) : "superseded"
  );
  dashboardSaves = run.catch(() => undefined);

  return run;
}

async function sendDashboard(data: SaveDashboardData, token: string | null): Promise<SaveDashboardResult> {
  const { router, userId, layout, snackbar } = data;

  if(!token) {
    if(snackbar) router.push("/auth/signin");
    return "failed";
  }

  //fetch throws when offline; treat it like any other failed save
  const req = await saveDashboardController({ token, dashboard: layout }).catch(() => null);

  if(req && req.status < 300) {
    onDashboardSaved(userId, layout);
    if(snackbar) showSnackbar("Dashboard saved", "valid", snackbar);
    return "saved";
  }

  if(req?.status === 401 && snackbar) router.push("/auth/signin");

  if(snackbar) {
    const isKept = readUnsavedDashboard(userId) !== null;
    showSnackbar(
      isKept ? "Saved only on this browser" : "Could not save the dashboard",
      isKept ? "warn" : "critic",
      snackbar
    );
  }

  return "failed";
}

export async function syncDashboardService(
  router: AppRouterInstance,
  user: UserData
): Promise<SaveDashboardResult | undefined> {
  const unsaved = readUnsavedDashboard(user.id);
  if(!unsaved) return undefined;

  if(!isSameLayout(unsaved.base, sanitizeLayout(user.dashboard))) {
    window.localStorage.removeItem(dashboardKey(user.id));
    return undefined;
  }

  //No such column yet (migration pending): the save can only fail
  if(user.dashboard === undefined) return undefined;

  return saveDashboardService({ router, userId: user.id, layout: unsaved.layout });
}

export async function waitForDashboardSaveService() {
  await dashboardSaves;
}
