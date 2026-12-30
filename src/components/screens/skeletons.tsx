"use client";

/**
 * Page-shaped loading skeletons. Each keeps the app shell (sidebar + framed main)
 * so client data loads and route chunk loads don't flash to a blank dark screen.
 * Inside an AppFrame (layouts/app-frame) the frame owns the shell and the real
 * sidebar, so these render the content column only and a tab switch skeletons
 * just the tab. Outside one they draw the whole shell with a sidebar skeleton.
 * Placeholders are sample components (cards, inputs, buttons, nodes with ghost
 * text), not bare grey blocks.
 * They also surface account load errors, like the old LoadingScreen did.
 */

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useInAppFrame } from "@/components/layouts/app-frame-context";

import { LoadErrorScreen, useUserLoadError } from "@/components/screens/loading-screen";
import { GhostAvatar, GhostButton, GhostChip, GhostInput, Skeleton, SkeletonCard, SkeletonCircle, SkeletonLines, SkeletonText } from "@/components/ui/skeleton";

/* ---------------------------------------------------------------- shell */

const subscribeStorage = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

/** Same flag SidebarLayout reads, so the placeholder sidebar has the real width. */
function useSidebarExpanded() {
  return useSyncExternalStore(
    subscribeStorage,
    () => !!window.localStorage.getItem("expanded"),
    () => false,
  );
}

/** Live region that exists empty first and gets its text a moment later, so it is announced. */
function LoadingStatus({ label }: { label: string }) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => setMessage(label), 100);
    return () => window.clearTimeout(id);
  }, [label]);

  return <p role="status" className="sr-only">{message}</p>;
}

type SidebarVariant = "personal" | "project";

function SidebarItemSkeleton({ expanded, width }: { expanded: boolean; width: string }) {
  return (
    <span
      className={
        "flex h-9 shrink-0 items-center gap-2.5 rounded-md px-2 md:h-8 " +
        (expanded ? "w-full justify-start" : "w-9 justify-center md:w-full")
      }>
      <Skeleton className="size-4 rounded" />
      {expanded && <Skeleton className="h-2.5 rounded-full" style={{ width }} />}
    </span>
  );
}

function SidebarSectionSkeleton({ expanded }: { expanded: boolean }) {
  if (!expanded) return <span className="hidden h-px w-6 shrink-0 bg-border md:my-2 md:block" />;
  return (
    <span className="mt-4 mb-1 flex h-4 w-full items-center px-2">
      <Skeleton className="h-2 w-14 rounded-full" />
    </span>
  );
}

/** Mirrors components/layouts/sidebar.tsx so the swap to the real sidebar doesn't shift. */
export function SidebarSkeleton({ variant = "personal" }: { variant?: SidebarVariant }) {
  const expanded = useSidebarExpanded();
  const widths = ["58%", "64%", "52%", "46%", "70%", "40%", "62%", "56%", "48%"];

  return (
    <aside
      aria-hidden
      className={
        "relative z-40 scrollbar-hide flex min-h-14 w-full flex-row items-center border-b border-border bg-sidebar text-sm " +
        "md:h-dvh md:flex-col md:items-stretch md:overflow-hidden md:border-b-0 md:px-2 md:py-3 " +
        (expanded ? "md:w-68" : "md:w-14")
      }>
      <div className={"flex shrink-0 items-center gap-1 px-2 md:mb-2 md:px-0 " + (expanded ? "md:justify-between" : "md:flex-col")}>
        <span className="flex min-h-9 items-center gap-2 px-2">
          <Image src="/logos/logo.svg" alt="" width={20} height={20} preload loading="eager" className="h-5 w-5 shrink-0" />
          {expanded && <span className="truncate text-sm font-semibold tracking-tight text-text">Ravexzero</span>}
        </span>
        <span className="hidden h-8 w-8 md:block" />
      </div>

      <div className="flex min-w-0 flex-1 flex-row items-center gap-0.5 overflow-hidden px-1 md:flex-col md:items-stretch md:px-0">
        <SidebarItemSkeleton expanded={expanded} width={widths[0]} />
        <SidebarItemSkeleton expanded={expanded} width={widths[3]} />
        <SidebarSectionSkeleton expanded={expanded} />
        <SidebarItemSkeleton expanded={expanded} width={widths[1]} />
        <SidebarItemSkeleton expanded={expanded} width={widths[2]} />
        {variant === "project" && (
          <>
            <SidebarSectionSkeleton expanded={expanded} />
            {widths.map((width, index) => (
              <SidebarItemSkeleton key={index} expanded={expanded} width={width} />
            ))}
          </>
        )}
      </div>

      <div className="flex shrink-0 flex-row items-center gap-1 px-2 md:mt-3 md:flex-col md:items-stretch md:px-0">
        <span className={"flex min-h-9 w-full items-center gap-2 rounded-md px-2 " + (expanded ? "" : "md:justify-center")}>
          <GhostAvatar className="size-6" />
          {expanded && (
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="h-2.5 w-24 rounded-full" />
              <Skeleton className="h-2 w-32 rounded-full" />
            </span>
          )}
        </span>
      </div>
    </aside>
  );
}

/*
 * loading.tsx shows a skeleton, then the page mounts and shows the same skeleton while
 * its data loads. Only the first one should wait-and-fade in; a skeleton that replaces
 * one that was just on screen appears immediately so there's no blink between them.
 */
// -Infinity until a skeleton unmounts, so the first (hydrated) render matches the server.
let lastSkeletonUnmount = Number.NEGATIVE_INFINITY;

function useSkeletonContentClass() {
  const [instant] = useState(() => typeof window !== "undefined" && performance.now() - lastSkeletonUnmount < 400);

  useEffect(() => () => {
    lastSkeletonUnmount = performance.now();
  }, []);

  return instant ? "skeleton-content-instant" : "skeleton-content";
}

/** A busy region: status message, error fallback, and inert placeholders. */
function BusyRegion({ label, children }: { label: string; children: React.ReactNode }) {
  const error = useUserLoadError();
  const contentClass = useSkeletonContentClass();
  if (error) return <LoadErrorScreen error={error} />;

  return (
    <>
      <LoadingStatus label={label} />
      <div aria-hidden inert className={contentClass}>
        {children}
      </div>
    </>
  );
}

type ShellProps = {
  label?: string;
  sidebar?: SidebarVariant;
  /** Classes for <main>, matching the real page so content lands where the skeleton was. */
  mainClassName?: string;
  /** false when the real page's content column is a plain <div> (no framed-card styling). */
  framed?: boolean;
  children: React.ReactNode;
};

const defaultMain = "relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden md:h-dvh";

export function AppShellSkeleton({ label = "Loading", sidebar = "personal", mainClassName = defaultMain, framed = true, children }: ShellProps) {
  const error = useUserLoadError();
  const contentClass = useSkeletonContentClass();
  const inFrame = useInAppFrame();
  if (error) return <LoadErrorScreen error={error} />;

  const content = (
    <div aria-hidden inert className={contentClass + " flex min-h-0 flex-1 flex-col"}>
      {children}
    </div>
  );

  const shell = (
    <>
      <LoadingStatus label={label} />
      {!inFrame && <SidebarSkeleton variant={sidebar} />}
      {framed ? (
        <main id="content" aria-busy="true" className={mainClassName}>
          {content}
        </main>
      ) : (
        <div id="content" aria-busy="true" className={mainClassName}>
          {content}
        </div>
      )}
    </>
  );

  return inFrame ? shell : <div className="app-shell overflow-hidden">{shell}</div>;
}

/* ---------------------------------------------------------------- pieces */

function TopBarSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4 md:px-6">
      <Skeleton className="h-3 w-24 rounded-full" />
      {action && <GhostButton primary icon className="h-8 w-28" />}
    </div>
  );
}

function PageHeadingSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={"flex flex-col gap-2 " + className}>
      <SkeletonText className="text-2xl" width="16rem" />
      <Skeleton className="h-3 w-80 max-w-full rounded-full" />
    </div>
  );
}

function ListRowsSkeleton({ rows = 5 }: { rows?: number }) {
  const widths = ["72%", "58%", "66%", "48%", "62%", "54%"];
  return (
    <div className="flex flex-col p-2">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex min-h-10 items-center gap-3 px-2">
          <SkeletonCircle className="size-3.5" />
          <Skeleton className="h-3 rounded-full" style={{ width: widths[index % widths.length] }} />
          <Skeleton className="ml-auto h-2.5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function PanelSkeleton({ rows = 5, className = "" }: { rows?: number; className?: string }) {
  return (
    <SkeletonCard className={className}>
      <div className="flex h-11 items-center justify-between border-b border-border px-4">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="h-2.5 w-12 rounded-full" />
      </div>
      <ListRowsSkeleton rows={rows} />
    </SkeletonCard>
  );
}

function CardGridSkeleton({ count = 6, className = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" }: { count?: number; className?: string }) {
  return (
    <div className={"grid gap-3 " + className}>
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-1/2 rounded-full" />
            <GhostChip className="w-14" tone="main" />
          </div>
          <SkeletonLines lines={2} className="text-sm" />
          <div className="mt-1 flex gap-2">
            <GhostChip className="w-12" />
            <GhostChip className="w-16" />
          </div>
        </SkeletonCard>
      ))}
    </div>
  );
}

/** A diagram node: header strip plus field rows, like an ERD table / flowchart block. */
function NodeSkeleton({ className = "", rows = 3 }: { className?: string; rows?: number }) {
  const widths = ["70%", "55%", "62%", "48%"];
  return (
    <div className={"absolute overflow-hidden rounded-lg border border-border bg-surface shadow-card " + className}>
      <div className="flex h-8 items-center gap-2 border-b border-border bg-main/15 px-3">
        <Skeleton className="size-3 rounded" />
        <Skeleton className="h-2 w-1/2 rounded-full" />
      </div>
      <div className="flex flex-col gap-2.5 p-3">
        {Array.from({ length: rows }, (_, index) => (
          <span key={index} className="flex items-center justify-between gap-3">
            <Skeleton className="h-2 rounded-full" style={{ width: widths[index % widths.length] }} />
            <Skeleton className="h-2 w-8 rounded-full" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- pages */

export function DashboardSkeleton() {
  return (
    <AppShellSkeleton label="Loading dashboard">
      <TopBarSkeleton />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 md:px-6">
        <div className="flex flex-col gap-2">
          <SkeletonText className="text-2xl" width="14rem" />
          <Skeleton className="h-3 w-72 max-w-full rounded-full" />
        </div>
        <div className="@container flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 @lg:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <SkeletonCard key={index} className="flex items-center justify-between p-4">
                <span className="flex flex-col gap-2">
                  <Skeleton className="h-2.5 w-16 rounded-full" />
                  <SkeletonText className="text-2xl" width="2.5rem" />
                </span>
                <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-surface-hover"><Skeleton className="size-4 rounded" /></span>
              </SkeletonCard>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @4xl:grid-cols-3">
            {[3, 5, 4].map((rows, index) => (
              <SkeletonCard key={index} className="flex flex-col gap-4 p-4">
                <Skeleton className="my-1 h-3 w-32 rounded-full" />
                <div className="flex flex-col gap-2.5">
                  {["80%", "45%", "60%", "25%", "35%"].slice(0, rows).map((width) => (
                    <span key={width} className="grid h-4 grid-cols-[6.5rem_minmax(0,1fr)_1.5rem] items-center gap-3">
                      <Skeleton className="h-2.5 w-16 rounded-full" />
                      <Skeleton className="h-2" style={{ width }} />
                      <Skeleton className="h-2.5 rounded-full" />
                    </span>
                  ))}
                </div>
              </SkeletonCard>
            ))}
          </div>
        </div>
        <div className="@container flex flex-col gap-4">
          <div className="flex h-8 items-center justify-between">
            <Skeleton className="h-3 w-16 rounded-full" />
            <GhostButton icon className="h-8 w-28" />
          </div>
          <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
            <PanelSkeleton />
            <PanelSkeleton />
            <PanelSkeleton rows={4} className="@2xl:col-span-2" />
          </div>
        </div>
      </div>
    </AppShellSkeleton>
  );
}

export function ProjectsSkeleton() {
  return (
    <AppShellSkeleton label="Loading projects">
      <TopBarSkeleton />
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-8 md:px-6">
        <CardGridSkeleton count={6} />
      </div>
    </AppShellSkeleton>
  );
}

export function ProjectOverviewSkeleton() {
  return (
    <AppShellSkeleton label="Loading project" sidebar="project">
      <div className="flex flex-1 flex-col gap-5 overflow-hidden px-4 py-5 md:px-10">
        <div className="flex flex-col gap-3 py-2">
          <SkeletonText className="text-3xl md:text-5xl" width="18rem" />
          <Skeleton className="h-3 w-96 max-w-full rounded-full" />
          <div className="mt-3 flex gap-2">
            <GhostChip className="h-7 w-16" tone="main" />
            <GhostChip className="h-7 w-20" tone="main" />
            <GhostChip className="h-7 w-14" tone="main" />
          </div>
          <Skeleton className="h-2.5 w-28 rounded-full" />
        </div>
        <div className="grid flex-1 grid-cols-1 gap-5 md:grid-cols-2">
          <PanelSkeleton rows={4} />
          <PanelSkeleton rows={4} />
        </div>
      </div>
    </AppShellSkeleton>
  );
}

export function TicketsSkeleton() {
  return (
    <AppShellSkeleton label="Loading tickets" sidebar="project" framed={false}>
      <div className="flex items-center justify-between px-8 py-4">
        <SkeletonText className="text-xl" width="12rem" />
        <GhostButton primary icon className="h-9 w-35" />
      </div>
      <div className="flex-1 overflow-hidden p-10 pt-4">
        <CardGridSkeleton count={6} className="grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" />
      </div>
    </AppShellSkeleton>
  );
}

export function KanbanSkeleton() {
  return (
    <AppShellSkeleton label="Loading board" sidebar="project" mainClassName="flex h-dvh min-w-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-border p-4">
        <SkeletonText className="text-2xl" width="14rem" />
        <GhostButton primary icon className="h-9 w-28" />
      </div>
      <div className="flex min-h-0 flex-1 gap-4 overflow-hidden p-4">
        {[3, 2, 4, 1].map((cards, column) => (
          <SkeletonCard key={column} className="flex w-72 shrink-0 flex-col gap-3 p-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-20 rounded-full" />
              <span className="flex h-5 w-6 items-center justify-center rounded border border-border text-[10px] text-text-tertiary">{cards}</span>
            </div>
            {Array.from({ length: cards }, (_, index) => (
              <div key={index} className="flex flex-col gap-2 rounded-lg border border-border bg-background-secondary p-3">
                <Skeleton className="h-3 w-3/4 rounded-full" />
                <Skeleton className="h-2.5 w-1/2 rounded-full" />
              </div>
            ))}
          </SkeletonCard>
        ))}
      </div>
    </AppShellSkeleton>
  );
}

/** Calendar has its own w-80 sidebar instead of the team sidebar. */
export function CalendarSkeleton() {
  const error = useUserLoadError();
  const contentClass = useSkeletonContentClass();
  if (error) return <LoadErrorScreen error={error} />;

  return (
    <div className="app-shell h-screen bg-background text-text">
      <LoadingStatus label="Loading calendar" />
      <aside aria-hidden inert className={contentClass + " flex h-full w-80 shrink-0 flex-col gap-4 border-r border-border bg-sidebar p-4"}>
        <SkeletonText className="text-xl" width="5rem" />
        <SkeletonText className="text-xl" width="10rem" />
        <GhostButton primary icon className="h-9 w-full" />
        <div className="mt-4 flex items-center justify-between">
          <Skeleton className="h-4 w-28 rounded-full" />
          <GhostButton className="h-7 w-16" />
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 35 }, (_, index) => (
            <span key={index} className="flex aspect-square w-full items-center justify-center rounded text-[10px] text-text-tertiary">{(index % 31) + 1}</span>
          ))}
        </div>
      </aside>
      <main id="content" aria-busy="true" className="flex h-full w-full flex-col overflow-hidden">
        <div aria-hidden inert className={contentClass + " flex flex-col gap-4 p-5 px-10"}>
          <SkeletonText className="text-2xl" width="12rem" />
          {[0, 1, 2].map((index) => (
            <SkeletonCard key={index} className="flex flex-col gap-2 p-4">
              <Skeleton className="h-4 w-1/3 rounded-full" />
              <SkeletonLines lines={2} className="text-sm" />
            </SkeletonCard>
          ))}
        </div>
      </main>
    </div>
  );
}

export function MembersSkeleton() {
  return (
    <AppShellSkeleton label="Loading members" sidebar="project">
      <div className="flex flex-1 flex-col gap-6 overflow-hidden px-4 py-5 md:px-10">
        <PageHeadingSkeleton className="py-2" />
        <SkeletonCard className="flex flex-col divide-y divide-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex items-center gap-3 px-4 py-3">
              <GhostAvatar className="size-8" />
              <span className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-32 rounded-full" />
                <Skeleton className="h-2.5 w-48 max-w-full rounded-full" />
              </span>
              <GhostButton className="h-7 w-20" />
            </div>
          ))}
        </SkeletonCard>
      </div>
    </AppShellSkeleton>
  );
}

/** Settings pages (account + project) share SettingsShell: section nav + panels. */
export function SettingsSkeleton({ sidebar = "personal" }: { sidebar?: SidebarVariant }) {
  return (
    <AppShellSkeleton label="Loading settings" sidebar={sidebar} mainClassName="relative z-3 h-[calc(100dvh-3.5rem)] w-full overflow-hidden md:h-dvh">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row md:items-start md:gap-10 md:px-8 md:py-8">
        <div className="flex flex-col md:w-52 md:shrink-0">
          <SkeletonText className="text-xl" width="7rem" />
          <Skeleton className="mt-2 h-3 w-48 rounded-full" />
          <div className="mt-4 flex gap-1 md:mt-6 md:flex-col">
            {[88, 64, 76, 56, 70].map((width, index) => (
              <span key={index} className="flex h-9 shrink-0 items-center px-3">
                <Skeleton className="h-3 rounded-full" style={{ width }} />
              </span>
            ))}
          </div>
        </div>
        <SkeletonCard className="min-w-0 flex-1 shadow-none">
          <div className="flex flex-col gap-2 border-b border-border px-4 py-4 md:px-6">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-3 w-56 rounded-full" />
          </div>
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="flex flex-col gap-3 border-b border-border px-4 py-4 last:border-b-0 md:flex-row md:justify-between md:px-6">
              <span className="flex flex-col gap-2">
                <Skeleton className="h-3 w-28 rounded-full" />
                <Skeleton className="h-3 w-52 rounded-full" />
              </span>
              <GhostInput className="h-10 w-full md:w-72" />
            </div>
          ))}
        </SkeletonCard>
      </div>
    </AppShellSkeleton>
  );
}

/** ERD + flowchart: toolbar over a dotted canvas. */
export function CanvasSkeleton({
  label = "Loading diagram",
  framed = true,
  toolbar = true,
}: { label?: string; framed?: boolean; toolbar?: boolean }) {
  return (
    <AppShellSkeleton label={label} sidebar="project" framed={framed}>
      {toolbar && <div className="flex flex-col gap-3 border-b border-border px-4 py-3">
        <span className="flex flex-col gap-2">
          <SkeletonText className="text-lg" width="8rem" />
          <Skeleton className="h-3 w-24 rounded-full" />
        </span>
        <div className="flex gap-3">
          <GhostInput className="h-10 w-32" />
          <GhostInput className="h-10 w-44" />
          <GhostButton primary icon className="h-10 w-24" />
        </div>
      </div>}
      <div className="dotted-background relative flex-1">
        <NodeSkeleton className="left-[12%] top-[18%] w-48" rows={3} />
        <NodeSkeleton className="left-[44%] top-[34%] w-52" rows={4} />
        <NodeSkeleton className="left-[22%] top-[60%] w-44" rows={2} />
      </div>
    </AppShellSkeleton>
  );
}

export function GithubSkeleton() {
  return (
    <AppShellSkeleton label="Loading repository" sidebar="project" mainClassName="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <div className="flex flex-col gap-4">
        <PageHeadingSkeleton />
        <SkeletonCard className="flex flex-col gap-3 p-4 shadow-none sm:flex-row sm:items-end">
          <GhostInput className="h-10 flex-1" />
          <GhostInput className="h-10 flex-1" />
          <GhostButton primary className="h-10 w-24" />
        </SkeletonCard>
        <PanelSkeleton rows={5} />
      </div>
    </AppShellSkeleton>
  );
}

function ProfileBody() {
  return (
    <div className="mx-auto flex w-full max-w-250 flex-col gap-3 p-2">
      <SkeletonCard className="flex flex-col gap-4 p-6 md:flex-row md:items-center">
        <GhostAvatar className="size-20" />
        <span className="flex flex-1 flex-col gap-2">
          <SkeletonText className="text-xl" width="12rem" />
          <Skeleton className="h-3 w-64 max-w-full rounded-full" />
          <div className="mt-2 flex gap-2">
            <GhostChip className="w-16" tone="main" />
            <GhostChip className="w-20" tone="main" />
          </div>
        </span>
      </SkeletonCard>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <PanelSkeleton rows={4} />
        <PanelSkeleton rows={4} />
      </div>
      <PanelSkeleton rows={3} />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <AppShellSkeleton label="Loading profile" mainClassName="relative h-full w-full overflow-hidden px-2 py-10">
      <ProfileBody />
    </AppShellSkeleton>
  );
}

/** Public profile (/users/[id]) has no app sidebar. */
export function PublicProfileSkeleton() {
  return (
    <div className="grid h-screen w-full bg-background">
      <main aria-busy="true" className="relative h-full w-full overflow-hidden px-2 py-10">
        <BusyRegion label="Loading profile">
          <ProfileBody />
        </BusyRegion>
      </main>
    </div>
  );
}

export function TodoSkeleton() {
  return (
    <AppShellSkeleton label="Loading lists">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-8">
        <div className="flex items-end justify-between gap-4">
          <PageHeadingSkeleton />
          <GhostButton primary icon className="h-9 w-28" />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[4, 3, 5, 2, 3, 4].map((rows, index) => (
            <SkeletonCard key={index} className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-1/2 rounded-full" />
                <Skeleton className="h-2.5 w-10 rounded-full" />
              </div>
              {Array.from({ length: rows }, (_, row) => (
                <div key={row} className="flex items-center gap-2">
                  <Skeleton className="size-3.5 rounded" />
                  <SkeletonText className="flex-1 text-sm" width={`${60 + ((row * 13) % 35)}%`} />
                </div>
              ))}
            </SkeletonCard>
          ))}
        </div>
      </div>
    </AppShellSkeleton>
  );
}

/** Detail pages (a to-do list, a ticket): back link, heading, body, a list. */
function DetailBody() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-8 md:p-12">
      <GhostButton icon className="h-9 w-24" />
      <div className="flex flex-col gap-3">
        <SkeletonText className="text-3xl" width="20rem" />
        <div className="flex gap-2">
          <GhostChip className="w-16" tone="main" />
          <GhostChip className="w-24" />
        </div>
      </div>
      <SkeletonCard className="p-5">
        <SkeletonLines lines={4} />
      </SkeletonCard>
      <PanelSkeleton rows={4} />
    </div>
  );
}

export function TodoListSkeleton() {
  return (
    <AppShellSkeleton label="Loading list" mainClassName="relative flex min-h-screen w-full flex-col overflow-hidden">
      <DetailBody />
    </AppShellSkeleton>
  );
}

/** Ticket detail renders without the app sidebar. */
export function TicketDetailSkeleton() {
  return (
    <div className="h-screen bg-background text-text">
      <main aria-busy="true" className="relative min-h-screen w-full overflow-hidden">
        <BusyRegion label="Loading ticket">
          <DetailBody />
        </BusyRegion>
      </main>
    </div>
  );
}

/** Single-form pages: create ticket, new project, MCP settings. */
export function FormSkeleton({ label = "Loading", sidebar = "personal" }: { label?: string; sidebar?: SidebarVariant }) {
  return (
    <AppShellSkeleton label={label} sidebar={sidebar}>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
        <GhostButton icon className="h-9 w-24" />
        <PageHeadingSkeleton />
        <SkeletonCard className="flex flex-col gap-5 p-5">
          {[0, 1, 2].map((index) => (
            <span key={index} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-24 rounded-full" />
              <GhostInput area={index === 1} className={index === 1 ? "h-24 w-full" : "h-10 w-full"} />
            </span>
          ))}
          <GhostButton primary className="ml-auto h-9 w-28" />
        </SkeletonCard>
      </div>
    </AppShellSkeleton>
  );
}
