"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { USER_LOAD_ERROR } from "@/services/user.service";
import {
  cancelSignIn,
  getServerSignInPhase,
  getSignInPhase,
  subscribeSignIn,
} from "@/utils/sign-in-transition";

const OAUTH_CALLBACK = "/oauth/callback";

/**
 * Animation between signing in and the dashboard. It is mounted once in the root
 * layout, so it plays without restarting while the routes change underneath.
 */
export default function SignInLoader() {
  const pathname = usePathname();
  const phase = useSyncExternalStore(subscribeSignIn, getSignInPhase, getServerSignInPhase);

  const onSignInRoute =
    pathname === "/dashboard" || pathname === OAUTH_CALLBACK || pathname.startsWith("/auth/");

  // The user ended up elsewhere (an expired session goes to "/").
  useEffect(() => {
    if (phase === "active" && !onSignInRoute) cancelSignIn();
  }, [phase, onSignInRoute]);

  // The dashboard shows its own error screen; uncover it.
  useEffect(() => {
    if (phase !== "active") return;
    window.addEventListener(USER_LOAD_ERROR, cancelSignIn);
    return () => window.removeEventListener(USER_LOAD_ERROR, cancelSignIn);
  }, [phase]);

  const visible =
    phase === "active" ||
    phase === "leaving" ||
    // Coming back from GitHub is a full page load: cover it from the first paint.
    (phase === "idle" && pathname === OAUTH_CALLBACK);

  if (!visible) return null;

  return (
    <div
      role="status"
      data-leaving={phase === "leaving" || undefined}
      className="sign-in-loader fixed inset-0 z-1000 flex flex-col items-center justify-center gap-8 bg-background">
      <div className="sign-in-loader-mark relative flex size-32 items-center justify-center" aria-hidden>
        <svg viewBox="0 0 100 100" fill="none" className="absolute inset-0 size-full">
          <circle cx="50" cy="50" r="48" className="stroke-border" strokeWidth="1" />
          <circle
            cx="50"
            cy="50"
            r="48"
            pathLength="100"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="sign-in-loader-orbit stroke-main"
          />
        </svg>
        <Image src="/logos/logo.svg" alt="" width={64} height={46} preload className="sign-in-loader-logo h-12 w-16 object-contain" />
      </div>
      <p className="text-sm text-text-secondary">Loading your workspace…</p>
    </div>
  );
}
