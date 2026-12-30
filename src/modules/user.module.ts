import {
  getUserService,
  updateUserService,
  updateAiProvidersService,
  loadDashboardService,
  keepDashboardLocallyService,
  saveDashboardService,
  syncDashboardService,
  waitForDashboardSaveService
} from "@/services/user.service";

import type { DashboardLayout } from "@/types/dashboard.types";
import type { UserData } from "@/types/user.types";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export async function getUser(router: AppRouterInstance) {
  const data = await getUserService({ router });

  return data;
}

export async function updateUser(router: AppRouterInstance, updatable: { name: string; avatar_url?: string; }, snackbar: React.RefObject<null>) {
  const data = await updateUserService({
    router,
    updatable,
    snackbar
  })

  return data;
}

export async function updateAiProviders(
  router: AppRouterInstance,
  ai_providers: Array<{
    name: string;
    api_key: string;
    models: string[];
    url?: string;
  }>,
  snackbar: React.RefObject<null>
) {
  return updateAiProvidersService({
    router,
    ai_providers,
    snackbar
  });
}

/** The layout to show for a loaded user, and the one the server has. */
export function loadDashboard(user: UserData) {
  return loadDashboardService(user);
}

/** Keeps a layout in this browser until the server has it. */
export function keepDashboardLocally(userId: string, layout: DashboardLayout | null, server: DashboardLayout | null) {
  keepDashboardLocallyService(userId, layout, server);
}

export async function saveDashboard(
  router: AppRouterInstance,
  userId: string,
  layout: DashboardLayout | null,
  snackbar?: React.RefObject<null>
) {
  return saveDashboardService({ router, userId, layout, snackbar });
}

/** Sends a layout that an earlier visit could only keep in this browser. */
export async function syncDashboard(router: AppRouterInstance, user: UserData) {
  return syncDashboardService(router, user);
}

/** Resolves when no dashboard save is running, so a reload doesn't read the old layout. */
export async function waitForDashboardSave() {
  return waitForDashboardSaveService();
}
