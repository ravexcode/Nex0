"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import TeamSideBar from "@/components/dashboard/team-sidebar";
import { GithubSkeleton } from "@/components/screens/skeletons";
import SnackBar from "@/components/ui/snackbar";
import { loadOverviewPage } from "@/client/projects/overview";
import { connectGithubRequest, disconnectGithubRequest, loadGithubRequest } from "@/client/features";
import { getSessionStr } from "@/services/session.service";
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

type Issue = { number: number; title: string; state: string; url: string };

export default function GithubPage() {
  const params = useParams();
  const router = useRouter();
  const snackbar = useRef(null);
  const projectId = Number(params.id);

  const [user, setUser] = useState<UserData>();
  const [team, setTeam] = useState<Team>();
  const [owner, setOwner] = useState("nexzero");
  const [repo, setRepo] = useState("demo");
  const [mode, setMode] = useState<"live" | "mock">("mock");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState("");

  async function refresh() {
    const token = getSessionStr();
    if (!token) return router.push("/auth/signin");
    const response = await loadGithubRequest(token, projectId);
    if (response.status >= 400) {
      setStatus(response.data.message || "GitHub integration is unavailable");
      return;
    }
    setMode(response.data.mode);
    setConnected(Boolean(response.data.connection));
    setIssues(response.data.issues ?? []);
    if (response.data.connection) {
      setOwner(response.data.connection.owner);
      setRepo(response.data.connection.repo);
    }
    setStatus(response.data.connection ? "Repository connected." : "Connect a repository to load its issues.");
  }

  useEffect(() => {
    async function load() {
      const data = await loadOverviewPage(projectId, router, snackbar);
      if (!data) return;
      setUser(data.user);
      setTeam(data.team);
      await refresh();
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function connect() {
    const token = getSessionStr();
    if (!token) return;
    const response = await connectGithubRequest(token, projectId, owner, repo);
    if (response.status >= 400) {
      setStatus(response.data.message || "Could not connect the repository");
      return;
    }
    setConnected(true);
    setMode(response.data.mode);
    setIssues(response.data.issues ?? []);
    setStatus("Repository connected.");
  }

  async function disconnect() {
    const token = getSessionStr();
    if (!token) return;
    const response = await disconnectGithubRequest(token, projectId);
    if (response.status >= 400) {
      setStatus(response.data.message || "Could not disconnect the repository");
      return;
    }
    setConnected(false);
    setIssues([]);
    setStatus("Repository disconnected.");
  }

  if (!user || !team) return <GithubSkeleton />;

  return (
    <div className="app-shell min-h-screen bg-background text-text">
      <SnackBar ref={snackbar} />
      <TeamSideBar user={user} team={team} />
      <main id="content" className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">GitHub repository</h1>
        <p className="text-sm text-text-secondary">
          {mode === "mock"
            ? "No GitHub token is configured, so this project uses the local issue mock."
            : "Issues are loaded from GitHub with the configured token."}
        </p>
        <form
          className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            connect();
          }}>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Owner
            <input value={owner} onChange={(event) => setOwner(event.target.value)} className="min-h-10 rounded-md border border-border bg-background px-3" />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Repository
            <input value={repo} onChange={(event) => setRepo(event.target.value)} className="min-h-10 rounded-md border border-border bg-background px-3" />
          </label>
          <button type="submit" className="min-h-10 rounded-md bg-main px-4 text-sm font-medium text-on-main">
            {connected ? "Update repository" : "Connect repository"}
          </button>
        </form>
        {connected && (
          <button type="button" onClick={disconnect} className="min-h-10 w-max rounded-md border border-border px-3 text-sm">
            Disconnect
          </button>
        )}
        <p className="text-sm text-text-secondary" role="status">{status}</p>
        <ul className="flex flex-col gap-2">
          {issues.map((issue) => (
            <li key={issue.number} className="rounded-lg border border-border bg-surface p-3">
              <a href={issue.url} className="font-medium text-text hover:underline" target="_blank" rel="noreferrer">
                #{issue.number} {issue.title}
              </a>
              <p className="text-sm text-text-secondary">{issue.state}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
