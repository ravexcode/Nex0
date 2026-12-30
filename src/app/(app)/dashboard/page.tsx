"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import FirstProject from "@/components/dashboard/first-project";
import Overview from "@/components/dashboard/overview";
import WidgetsSection from "@/components/dashboard/widgets/widgets-section";
import { usePublishSidebar } from "@/components/layouts/app-frame";
import { DashboardSkeleton } from "@/components/screens/skeletons";
import SnackBar from "@/components/ui/snackbar";
import { UserData } from "@/types/user.types";
import { getUser, waitForDashboardSave } from "@/modules/user.module";
import { finishSignIn } from "@/utils/sign-in-transition";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 19) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserData>();
  usePublishSidebar(user);
  const snackbar = useRef(null);

  useEffect(() => {
    async function update() {
      //Coming straight back after a change: let its save finish before reading
      await waitForDashboardSave();
      const got = await getUser(router);

      setUser(got!);
      //Dissolves the sign-in animation into the loaded dashboard
      if (got) finishSignIn();
    }

    update();
  }, [router]);

  // No email yet means the account is still resolving; keep the skeleton (one app shell, not nested).
  if (!user?.email) return <DashboardSkeleton />;

  const firstName = (user.name ?? "").split(" ")[0];
  const hasProjects = (user.teams ?? []).length > 0;

  return (
    <>
      <SnackBar ref={snackbar} />

      <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto md:h-dvh">
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-background-secondary/80 px-4 backdrop-blur md:px-6">
          <h1 className="text-sm font-medium text-text">Dashboard</h1>
          <div className="flex items-center gap-2">
            {user.plan && (
              <Link
                href="/settings?section=billing"
                className="hidden h-7 items-center rounded-md border border-border px-2 text-xs text-text-secondary transition-colors duration-150 hover:border-border-hover hover:text-text sm:inline-flex">
                {user.plan} plan
              </Link>
            )}
            <Link
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main shadow-card transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              href="/projects/build">
              <PlusIcon size={16} strokeWidth={2.25} aria-hidden />
              New project
            </Link>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 md:px-6">
          <section className="flex flex-col gap-1">
            <p className="text-2xl font-semibold tracking-tight text-text">
              {getGreeting()}{firstName ? `, ${firstName}` : ""}
            </p>
            <p className="text-sm text-text-tertiary">
              {hasProjects
                ? "Here's what's happening across your workspace."
                : "Create a project to get started."}
            </p>
          </section>

          {hasProjects ? <Overview user={user} /> : <FirstProject />}

          <WidgetsSection user={user} snackbar={snackbar} />
        </div>
      </main>
    </>
  );
}
