"use client";

/**
 * The app shell (grid + sidebar) for a layout. It stays mounted while pages and their
 * loading.tsx swap inside it, so switching tabs never redraws the sidebar.
 * Pages render only their content (<main> and overlays) and publish the data the
 * sidebar needs with usePublishSidebar; until then the sidebar skeleton shows.
 */

import { useEffect, useSyncExternalStore } from "react";
import { useParams, useSelectedLayoutSegments } from "next/navigation";

import Sidebar from "@/components/dashboard/sidebar";
import TeamSidebar from "@/components/dashboard/team-sidebar";
import { SidebarSkeleton } from "@/components/screens/skeletons";
import { InAppFrame } from "@/components/layouts/app-frame-context";
import {
  getServerSidebarCache,
  getSidebarCache,
  rememberSidebarTeam,
  rememberSidebarUser,
  subscribeSidebarCache,
} from "@/components/layouts/sidebar-cache";

import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

type FrameVariant = "personal" | "project";

/** Pages call this once their data loads, so the frame's sidebar shows the real thing. */
export function usePublishSidebar(user?: UserData | null, team?: Team | null) {
  useEffect(() => {
    if (user) rememberSidebarUser(user);
  }, [user]);

  useEffect(() => {
    if (team) rememberSidebarTeam(team);
  }, [team]);
}

function FrameSidebar({ variant }: { variant: FrameVariant }) {
  const { user, team } = useSyncExternalStore(subscribeSidebarCache, getSidebarCache, getServerSidebarCache);
  const params = useParams<{ id?: string }>();

  if (variant === "personal") return user ? <Sidebar user={user} /> : <SidebarSkeleton />;

  const sameProject = team && params?.id !== undefined && String(team.project_id) === String(params.id);
  return user && sameProject ? <TeamSidebar user={user} team={team} /> : <SidebarSkeleton variant="project" />;
}

/** Project routes that draw their own chrome (calendar sidebar, full-page ticket, invite). */
function isUnframedProjectRoute(segments: string[]) {
  const [first, second] = segments;
  if (first === "calendar" || first === "accept-request") return true;
  return first === "tickets" && second !== undefined && second !== "create";
}

export default function AppFrame({ variant, children }: { variant: FrameVariant; children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments();

  if (variant === "project" && isUnframedProjectRoute(segments)) return children;

  return (
    <InAppFrame.Provider value={true}>
      <div className="app-shell overflow-hidden">
        <FrameSidebar variant={variant} />
        {children}
      </div>
    </InAppFrame.Provider>
  );
}
