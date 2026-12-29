"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { getSession } from "@/modules/ai.session.module";
import AiPage from "../page";
import LoadingDashboard from "@/components/screens/loading-screen";

import type { AiChatSession } from "@/types/ai.types";

export default function AiSessionPage() {
  const router = useRouter();
  const params = useParams();
  const sessionId = params.id as string;

  const [session, setSession] = useState<AiChatSession>();
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    const load = async () => {
      const result = await getSession(router, sessionId);
      if (result.success && result.data) {
        setSession(result.data);
        return;
      }
      setMissing(true);
    };

    load();
  }, [sessionId, router]);

  if (missing) {
    return (
      <main id="content" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-4 text-center text-text">
        <h1 className="text-2xl font-semibold tracking-tight">Chat not found</h1>
        <p className="max-w-md text-sm text-text-secondary">This AI session is missing or you do not have access to it.</p>
        <Link href="/ai" className="inline-flex min-h-11 items-center rounded-md bg-stone-100 px-4 text-sm font-medium text-background">
          Back to AI
        </Link>
      </main>
    );
  }

  if (!session) return <LoadingDashboard />;

  return <AiPage initialSession={session} />;
}
