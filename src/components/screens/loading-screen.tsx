"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { USER_LOAD_ERROR } from "@/services/user.service";
import { logOut } from "@/services/session.service";

export type LoadError = { status: number; message: string };

/** getUser announces a failed account load; listen so loaders can show it instead of spinning forever. */
export function useUserLoadError() {
  const [error, setError] = useState<LoadError | null>(null);

  useEffect(() => {
    const onError = (event: Event) => setError((event as CustomEvent<LoadError>).detail);
    window.addEventListener(USER_LOAD_ERROR, onError);
    return () => window.removeEventListener(USER_LOAD_ERROR, onError);
  }, []);

  return error;
}

export function LoadErrorScreen({ error }: { error: LoadError }) {
  const router = useRouter();

  return (
    <div
    role="alert"
    className="fixed left-0 top-0 z-999 flex h-screen w-screen items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-base font-semibold text-text">Couldn&apos;t load your account</h1>
          <p className="text-sm text-text-secondary">{error.message}</p>
          <p className="font-mono text-xs text-text-tertiary">Error {error.status}</p>
        </div>
        <div className="flex gap-2">
          <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md bg-main px-3 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover">
            Retry
          </button>
          <button
          type="button"
          onClick={() => logOut(router)}
          className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-md border border-border px-3 text-sm text-text transition-colors duration-150 hover:border-border-hover hover:bg-surface-hover">
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

/** Full-screen logo loader. In-app pages use the shell skeletons in ./skeletons instead. */
export default function LoadingScreen() {
  const error = useUserLoadError();

  if (error) return <LoadErrorScreen error={error} />;

  return (
    <div
    role="status"
    aria-live="polite"
    aria-label="Loading"
    className="fixed left-0 top-0 z-999 flex h-screen w-screen items-center justify-center bg-background">
      <Image
      src="/logos/white.svg"
      alt=""
      aria-hidden
      className="aspect-square w-10 animate-impulse-rotation-right animate-iteration-count-infinite"
      width={50}
      height={50}
      preload
      loading="eager"
      />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
