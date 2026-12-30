/**
 * Last user/project the real sidebar rendered with. Loading skeletons read it so a
 * tab switch keeps the real sidebar on screen and only the tab content shows a skeleton.
 * Module memory only: a hard reload starts empty and falls back to the sidebar skeleton.
 */

import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

type SidebarCache = { user: UserData | null; team: Team | null };

let cache: SidebarCache = { user: null, team: null };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function rememberSidebarUser(user: UserData) {
  if (cache.user === user) return;
  cache = { ...cache, user };
  emit();
}

export function rememberSidebarTeam(team: Team) {
  if (cache.team === team) return;
  cache = { ...cache, team };
  emit();
}

/** Sign-out: the next account must not see this one's sidebar. */
export function clearSidebarCache() {
  cache = { user: null, team: null };
  emit();
}

export function subscribeSidebarCache(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSidebarCache = () => cache;

const emptyCache: SidebarCache = { user: null, team: null };
/** Server and hydration render: nothing cached, so markup matches the server. */
export const getServerSidebarCache = () => emptyCache;
