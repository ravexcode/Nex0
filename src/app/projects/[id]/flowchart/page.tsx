"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ReactFlow,
  Background,
  Controls,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import TeamSideBar from "@/components/dashboard/team-sidebar";
import { CanvasSkeleton } from "@/components/screens/skeletons";
import SnackBar from "@/components/ui/snackbar";
import { loadOverviewPage } from "@/client/projects/overview";
import { loadFlowchartRequest, saveFlowchartRequest } from "@/client/features";
import { getSessionStr } from "@/services/session.service";
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

const NODE_TYPES = ["Start", "Process", "Decision", "End"] as const;

export default function FlowchartPage() {
  const params = useParams();
  const router = useRouter();
  const snackbar = useRef(null);
  const projectId = Number(params.id);

  const [user, setUser] = useState<UserData>();
  const [team, setTeam] = useState<Team>();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [label, setLabel] = useState("Review request");
  const [kind, setKind] = useState<(typeof NODE_TYPES)[number]>("Process");
  const [status, setStatus] = useState("Load a project to edit its flowchart.");

  useEffect(() => {
    async function load() {
      const data = await loadOverviewPage(projectId, router, snackbar);
      if (!data) return;
      setUser(data.user);
      setTeam(data.team);

      const token = getSessionStr();
      if (!token) return;
      const response = await loadFlowchartRequest(token, projectId);
      if (response.status >= 400) {
        setStatus(response.data.message || "Could not load the flowchart");
        return;
      }
      setNodes((response.data.flowchart?.nodes ?? []).map((node: { style?: Record<string, string> }) => ({
        ...node,
        style: {
          ...(node.style ?? {}),
          background: "#0c0c0c",
          color: "#f7f8f8",
          border: "1px solid #1c1c1c",
        },
      })));
      setEdges(response.data.flowchart?.edges ?? []);
      setStatus("Drag nodes, connect them, then save.");
    }

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    setEdges((current) => addEdge({ ...connection, id: `e-${connection.source}-${connection.target}-${current.length}` }, current));
  }, [setEdges]);

  function addNode() {
    const id = `node-${Date.now()}`;
    setNodes((current) => [
      ...current,
      {
        id,
        position: { x: 80 + current.length * 36, y: 80 + current.length * 28 },
        data: { label: `${kind}: ${label.trim() || kind}` },
        style: {
          background: "#0c0c0c",
          color: "#f7f8f8",
          border: "1px solid #1c1c1c",
          borderRadius: 8,
          padding: 8,
          minWidth: 140,
        },
      },
    ]);
  }

  async function save() {
    const token = getSessionStr();
    if (!token) return router.push("/auth/signin");
    const response = await saveFlowchartRequest(token, projectId, { nodes, edges });
    setStatus(response.status < 400 ? "Flowchart saved." : response.data.message || "Could not save the flowchart");
  }

  if (!user || !team) return <CanvasSkeleton label="Loading flowchart" />;

  return (
    <div className="app-shell min-h-screen bg-background text-text">
      <SnackBar ref={snackbar} />
      <TeamSideBar user={user} team={team} />
      <main id="content" className="flex h-[calc(100dvh-3.5rem)] min-w-0 flex-col md:h-dvh">
        <header className="flex flex-col gap-3 border-b border-border px-4 py-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Flowchart</h1>
            <p className="text-sm text-text-secondary">{team.name}</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Step
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as (typeof NODE_TYPES)[number])}
              className="min-h-10 rounded-md border border-border bg-surface px-2">
              {NODE_TYPES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="flex min-w-40 flex-1 flex-col gap-1 text-sm">
            Label
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="min-h-10 rounded-md border border-border bg-surface px-3" />
          </label>
          <button type="button" onClick={addNode} className="min-h-10 rounded-md border border-border px-3 text-sm hover:bg-surface-hover">
            Add step
          </button>
          <button type="button" onClick={save} className="min-h-10 rounded-md bg-main px-3 text-sm font-medium text-on-main">
            Save flowchart
          </button>
          </div>
        </header>
        <p className="px-4 py-2 text-sm text-text-secondary" role="status">{status}</p>
        <div className="min-h-0 flex-1">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
            colorMode="dark">
            <Background color="#1c1c1c" gap={20} />
            <Controls />
          </ReactFlow>
        </div>
      </main>
    </div>
  );
}
