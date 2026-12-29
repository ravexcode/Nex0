"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import MiniDashboardSidebar from "./sidebar";

export type Views = "dashboard" | "issues" | "todo" | "kanban" | "flowchart" | "github" | "ai";

type IssueState = "Backlog" | "In progress" | "Done";

type Issue = {
  id: string;
  title: string;
  state: IssueState;
  priority: "Low" | "Medium" | "High";
  detail: string;
};

type Project = {
  id: string;
  title: string;
  description: string;
  status: string;
};

const STATES: IssueState[] = ["Backlog", "In progress", "Done"];

const PROJECTS: Project[] = [
  {
    id: "nova",
    title: "NovaCommerce",
    description: "Storefront, inventory, and order flow for a small catalog.",
    status: "In progress",
  },
  {
    id: "insight",
    title: "InsightHub",
    description: "Weekly metrics for the product team.",
    status: "Planning",
  },
  {
    id: "pixel",
    title: "PixelStudio",
    description: "Asset library for the design team.",
    status: "On hold",
  },
];

const INITIAL_ISSUES: Record<string, Issue[]> = {
  nova: [
    {
      id: "NV-12",
      title: "Show the fare breakdown on the receipt",
      state: "In progress",
      priority: "High",
      detail: "Riders cannot see why the fare changed. The receipt should list the base fare, fees, and the total before the trip ends.",
    },
    {
      id: "NV-18",
      title: "Retry failed order webhooks",
      state: "Backlog",
      priority: "Medium",
      detail: "A failed payment webhook leaves the order in pending. Retry it and record the last error on the order.",
    },
    {
      id: "NV-21",
      title: "Keep the catalog readable on a narrow screen",
      state: "Done",
      priority: "Low",
      detail: "Product cards overflow below 390px. Stack the price under the title and keep the add button reachable.",
    },
  ],
  insight: [
    {
      id: "IN-4",
      title: "Add the retention chart",
      state: "In progress",
      priority: "Medium",
      detail: "The weekly report needs a retention chart for the last eight weeks, with the same date range as the rest of the page.",
    },
    {
      id: "IN-9",
      title: "Export the weekly metrics",
      state: "Backlog",
      priority: "Low",
      detail: "The product team wants a CSV of the same metrics shown on the weekly page.",
    },
    {
      id: "IN-11",
      title: "Name the empty report state",
      state: "Done",
      priority: "Low",
      detail: "A new workspace shows a blank report. Say that metrics appear after the first week of data.",
    },
  ],
  pixel: [
    {
      id: "PX-7",
      title: "Archive unused brand files",
      state: "Backlog",
      priority: "Low",
      detail: "Unused logos stay in the working library. Move files with no project link into the archive.",
    },
    {
      id: "PX-3",
      title: "Replace the missing logo preview",
      state: "In progress",
      priority: "Medium",
      detail: "The library shows a broken image when a file has no preview. Show the file name until a preview exists.",
    },
  ],
};

const GITHUB_ISSUES = [
  { id: "#12", title: "Fix the local login redirect", state: "open" },
  { id: "#18", title: "Export the project flowchart", state: "open" },
  { id: "#9", title: "Document the workspace setup", state: "closed" },
];

const COLUMNS: Array<{ id: IssueState; label: string }> = [
  { id: "Backlog", label: "Backlog" },
  { id: "In progress", label: "In progress" },
  { id: "Done", label: "Done" },
];

export default function MiniDashboard() {
  const [view, setView] = useState<Views>("issues");
  const [projectId, setProjectId] = useState("nova");
  const [issuesByProject, setIssuesByProject] = useState(INITIAL_ISSUES);
  const [issueId, setIssueId] = useState<string | null>("NV-12");
  const [filter, setFilter] = useState<"All" | IssueState>("All");
  const [todos, setTodos] = useState([
    { id: "t1", title: "Review NovaCommerce tickets", done: false },
    { id: "t2", title: "Publish the flowchart", done: true },
    { id: "t3", title: "Send the Slack update", done: false },
  ]);
  const [todoDraft, setTodoDraft] = useState("");
  const [steps, setSteps] = useState(["Start", "Check plan", "Ship"]);
  const [stepIndex, setStepIndex] = useState(0);
  const [githubId, setGithubId] = useState<string | null>("#12");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<string[]>(["Ask about a project, a ticket, or the flowchart."]);
  const [dragging, setDragging] = useState<string | null>(null);

  const project = PROJECTS.find((item) => item.id === projectId) ?? PROJECTS[0];
  const issues = issuesByProject[project.id] ?? [];
  const visibleIssues = issues.filter((item) => filter === "All" || item.state === filter);
  const issue = issues.find((item) => item.id === issueId) ?? null;
  const githubIssue = GITHUB_ISSUES.find((item) => item.id === githubId) ?? null;

  const heading = useMemo(() => {
    if (view === "dashboard") return "Projects";
    if (view === "issues") return "Issues";
    if (view === "todo") return "To-do";
    if (view === "kanban") return "Kanban";
    if (view === "flowchart") return "Flowchart";
    if (view === "github") return "GitHub";
    return "AI";
  }, [view]);

  function openProject(id: string) {
    const nextIssues = issuesByProject[id] ?? [];
    setProjectId(id);
    setFilter("All");
    setIssueId(nextIssues[0]?.id ?? null);
    setView("issues");
  }

  function setIssueState(id: string, state: IssueState) {
    setIssuesByProject((current) => ({
      ...current,
      [project.id]: (current[project.id] ?? []).map((item) => item.id === id ? { ...item, state } : item),
    }));
  }

  function moveSelection(direction: 1 | -1) {
    if (visibleIssues.length === 0) return;
    const index = Math.max(0, visibleIssues.findIndex((item) => item.id === issueId));
    const next = visibleIssues[(index + direction + visibleIssues.length) % visibleIssues.length];
    setIssueId(next.id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select")) return;
    if (view !== "issues") return;
    if (event.key === "j" || event.key === "ArrowDown") {
      event.preventDefault();
      moveSelection(1);
    }
    if (event.key === "k" || event.key === "ArrowUp") {
      event.preventDefault();
      moveSelection(-1);
    }
    if (event.key === "Escape") setIssueId(null);
  }

  return (
    <div
      className="z-2 mt-6 flex w-full max-w-300 flex-col overflow-hidden rounded-lg border border-border bg-background text-left shadow-[0_16px_40px_rgb(0_0_0_/_0.35)] outline-none focus-visible:ring-2 focus-visible:ring-focus lg:aspect-[16/10] lg:flex-row"
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Interactive NexZero workspace">
      <MiniDashboardSidebar view={view} projectName={project.title} onChange={setView} />
      <main className="flex min-h-[32rem] min-w-0 flex-1 flex-col bg-background">
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm text-text">{project.title}</p>
            <p className="truncate text-xs text-text-secondary">{heading}</p>
          </div>
          <p className="hidden text-xs text-text-secondary sm:block">Preview workspace</p>
        </header>

        <div className="min-h-0 flex-1 overflow-auto">
          {view === "dashboard" && (
            <section className="flex flex-col gap-3 p-4">
              <h2 className="text-xl font-semibold tracking-tight">Projects</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {PROJECTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openProject(item.id)}
                    className="rounded-lg border border-border bg-surface p-4 text-left transition-colors hover:border-border-hover hover:bg-surface-hover">
                    <span className="font-medium">{item.title}</span>
                    <span className="mt-1 block text-sm text-text-secondary">{item.status}</span>
                    <span className="mt-2 block text-sm text-text-secondary">{item.description}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {view === "issues" && (
            <section className="grid min-h-full lg:grid-cols-[minmax(0,1fr)_18rem]">
              <div className="min-w-0 border-border lg:border-r">
                <div className="flex flex-wrap gap-1 border-b border-border px-3 py-2">
                  {(["All", ...STATES] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={filter === item}
                      onClick={() => setFilter(item)}
                      className={"min-h-8 rounded-md px-2 text-xs " + (filter === item ? "bg-surface-active text-text" : "text-text-secondary hover:bg-surface-hover hover:text-text")}>
                      {item}
                    </button>
                  ))}
                </div>
                <ul>
                  {visibleIssues.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-pressed={issueId === item.id}
                        onClick={() => setIssueId(item.id)}
                        className={"flex w-full items-start justify-between gap-3 border-b border-border px-4 py-3 text-left text-sm " + (issueId === item.id ? "bg-surface-hover" : "hover:bg-surface")}>
                        <span>
                          <span className="text-text-secondary">{item.id}</span>
                          <span className="mt-1 block text-text">{item.title}</span>
                        </span>
                        <span className="shrink-0 text-xs text-text-secondary">{item.state}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {visibleIssues.length === 0 && (
                  <p className="px-4 py-6 text-sm text-text-secondary">No issues in this filter.</p>
                )}
              </div>
              <aside className="bg-surface p-4">
                {issue ? (
                  <>
                    <p className="text-xs text-text-secondary">{issue.id}</p>
                    <h3 className="mt-1 text-base font-medium">{issue.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary">{issue.detail}</p>
                    <p className="mt-4 text-xs text-text-secondary">Priority {issue.priority}</p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {STATES.map((state) => (
                        <button
                          key={state}
                          type="button"
                          aria-pressed={issue.state === state}
                          onClick={() => setIssueState(issue.id, state)}
                          className={"min-h-8 rounded-md border px-2 text-xs " + (issue.state === state ? "border-border-hover bg-surface-active text-text" : "border-border text-text-secondary hover:text-text")}>
                          {state}
                        </button>
                      ))}
                    </div>
                    <button type="button" onClick={() => setIssueId(null)} className="mt-4 text-sm text-text-secondary hover:text-text">
                      Close issue
                    </button>
                  </>
                ) : (
                  <p className="text-sm text-text-secondary">Select an issue to read it and change its status.</p>
                )}
              </aside>
            </section>
          )}

          {view === "todo" && (
            <section className="p-4">
              <h2 className="text-xl font-semibold tracking-tight">To-do</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {todos.map((item) => (
                  <li key={item.id}>
                    <label className="flex min-h-10 items-center gap-3 rounded-md border border-border bg-surface px-3 text-sm">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => setTodos((current) => current.map((todo) => todo.id === item.id ? { ...todo, done: !todo.done } : todo))}
                      />
                      <span className={item.done ? "text-text-secondary line-through" : ""}>{item.title}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const title = todoDraft.trim();
                  if (!title) return;
                  setTodos((current) => [...current, { id: `t${current.length + 1}-${title}`, title, done: false }]);
                  setTodoDraft("");
                }}>
                <label className="sr-only" htmlFor="landing-todo">New task</label>
                <input
                  id="landing-todo"
                  value={todoDraft}
                  onChange={(event) => setTodoDraft(event.target.value)}
                  className="min-h-10 flex-1 rounded-md border border-border bg-surface px-3 text-sm"
                  placeholder="Add a task" />
                <button type="submit" className="min-h-10 rounded-md bg-stone-100 px-3 text-sm font-medium text-background">Add</button>
              </form>
            </section>
          )}

          {view === "kanban" && (
            <section className="grid gap-3 p-4 md:grid-cols-3">
              {COLUMNS.map((column) => (
                <div
                  key={column.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (!dragging) return;
                    setIssueState(dragging, column.id);
                    setDragging(null);
                  }}
                  className="rounded-lg border border-border bg-surface p-3">
                  <h2 className="text-sm font-medium">{column.label}</h2>
                  <div className="mt-3 flex flex-col gap-2">
                    {issues.filter((item) => item.state === column.id).map((item) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragging(item.id)}
                        className="rounded-md border border-border bg-background px-3 py-2 text-left text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setIssueId(item.id);
                            setView("issues");
                          }}
                          className="w-full text-left hover:text-text">
                          <span className="text-xs text-text-secondary">{item.id}</span>
                          <span className="mt-1 block">{item.title}</span>
                        </button>
                        <label className="mt-2 flex items-center gap-2 text-xs text-text-secondary">
                          Move
                          <select
                            aria-label={`Move ${item.id}`}
                            value={item.state}
                            onChange={(event) => setIssueState(item.id, event.target.value as IssueState)}
                            className="min-h-8 flex-1 rounded-md border border-border bg-surface px-2 text-xs text-text">
                            {STATES.map((state) => (
                              <option key={state} value={state}>{state}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {view === "flowchart" && (
            <section className="p-4">
              <h2 className="text-xl font-semibold tracking-tight">Flowchart</h2>
              <ol className="mt-4 flex flex-col gap-0">
                {steps.map((step, index) => (
                  <li key={step + index} className="flex flex-col items-start">
                    {index > 0 && <span className="ml-4 h-4 w-px bg-border" aria-hidden />}
                    <button
                      type="button"
                      aria-pressed={stepIndex === index}
                      onClick={() => setStepIndex(index)}
                      className={"min-h-10 rounded-md border px-3 text-sm " + (stepIndex === index ? "border-border-hover bg-surface-active" : "border-border bg-surface hover:bg-surface-hover")}>
                      {step}
                    </button>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-sm text-text-secondary">Selected step: {steps[stepIndex]}</p>
              <button
                type="button"
                className="mt-3 min-h-10 rounded-md border border-border px-3 text-sm hover:bg-surface-hover"
                onClick={() => {
                  setSteps((current) => [...current, `Step ${current.length + 1}`]);
                  setStepIndex(steps.length);
                }}>
                Add step
              </button>
            </section>
          )}

          {view === "github" && (
            <section className="grid min-h-full lg:grid-cols-[minmax(0,1fr)_16rem]">
              <ul className="border-border lg:border-r">
                {GITHUB_ISSUES.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={githubId === item.id}
                      onClick={() => setGithubId(item.id)}
                      className={"flex w-full items-center justify-between gap-3 border-b border-border px-4 py-3 text-left text-sm " + (githubId === item.id ? "bg-surface-hover" : "hover:bg-surface")}>
                      <span>{item.id} {item.title}</span>
                      <span className="text-xs text-text-secondary">{item.state}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <aside className="bg-surface p-4">
                {githubIssue ? (
                  <>
                    <p className="text-xs text-text-secondary">{githubIssue.id}</p>
                    <h3 className="mt-1 font-medium">{githubIssue.title}</h3>
                    <p className="mt-2 text-sm text-text-secondary">Repository nexzero/demo · {githubIssue.state}</p>
                  </>
                ) : (
                  <p className="text-sm text-text-secondary">Open a repository issue.</p>
                )}
              </aside>
            </section>
          )}

          {view === "ai" && (
            <section className="flex h-full min-h-72 flex-col p-4">
              <h2 className="text-xl font-semibold tracking-tight">NexZero AI</h2>
              <div className="mt-3 flex flex-1 flex-col gap-2">
                {messages.map((message, index) => (
                  <p key={`${index}-${message}`} className="rounded-md border border-border bg-surface px-3 py-2 text-sm">{message}</p>
                ))}
              </div>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!draft.trim()) return;
                  setMessages((current) => [...current, draft.trim(), `Noted for ${project.title}.`]);
                  setDraft("");
                }}>
                <label className="sr-only" htmlFor="landing-ai">Ask NexZero</label>
                <input
                  id="landing-ai"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  className="min-h-10 flex-1 rounded-md border border-border bg-surface px-3 text-sm"
                  placeholder="Ask about this workspace" />
                <button type="submit" className="min-h-10 rounded-md bg-stone-100 px-3 text-sm font-medium text-background">Send</button>
              </form>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
