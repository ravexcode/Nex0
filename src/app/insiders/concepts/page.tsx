import type { Metadata } from "next";
import Link from "next/link";

import DocsShell from "@/components/docs/shell";
import { H2 } from "@/components/docs/heading";

export const metadata: Metadata = {
  title: "Concepts",
  description: "Projects, issues, kanban, calendar, diagrams, to-do lists and AI in Ravexzero.",
  alternates: { canonical: "/insiders/concepts" },
};

export default function ConceptsPage() {
  return (
    <DocsShell
    current="/insiders/concepts"
    title="Concepts"
    lead="The pieces of a Ravexzero workspace and how they fit together."
    source="src/app/insiders/concepts/page.tsx"
    toc={[
      { id: "projects", title: "Projects" },
      { id: "issues", title: "Issues" },
      { id: "kanban", title: "Kanban board" },
      { id: "calendar", title: "Calendar" },
      { id: "diagrams", title: "Diagrams" },
      { id: "todo", title: "To-do lists" },
      { id: "ai", title: "AI" },
      { id: "plans", title: "Plans" },
    ]}>
      <p>Everything in Ravexzero belongs to a project, except your personal to-do lists and AI sessions.</p>

      <H2 id="projects">Projects</H2>
      <p>A project is the workspace for one product. It has a name, description, status, tags and members with roles. On Plus and above a project can be <strong>private</strong>: it is hidden from public profiles and does not accept new members.</p>

      <H2 id="issues">Issues</H2>
      <p>Bugs, tasks and ideas. Each issue has a markdown description, a priority (high, medium or low), an author and an assignee. Issue text is encrypted at rest with AES-256-GCM and decrypted only for project members.</p>

      <H2 id="kanban">Kanban board</H2>
      <p>Four columns: <strong>to do</strong>, <strong>in progress</strong>, <strong>done</strong> and <strong>verified</strong>. Drag cards between them, rename them inline and add new ones at the bottom of a column.</p>

      <H2 id="calendar">Calendar</H2>
      <p>Sprints, meetings and deadlines shared with every member. Click a day to add an event; switch between the month and day views.</p>

      <H2 id="diagrams">Diagrams</H2>
      <p>The <strong>ERD</strong> editor models tables, typed columns and relationships on a canvas and exports the schema as SQL or JSON. The <strong>flowchart</strong> editor maps processes and decisions with nodes and edges.</p>

      <H2 id="todo">To-do lists</H2>
      <p>Personal lists outside of any project, for the work that does not need a ticket.</p>

      <H2 id="ai">AI</H2>
      <p>The AI chat works with your own key or, on a paid plan, with the included models. Higher plans include more models and higher usage limits. Sessions are saved so you can come back to them.</p>
      <p>In <strong>Build</strong> mode the AI writes a project spec (name, description, status, tags, kanban cards, tickets and calendar events) and shows it as a card. <strong>Commit changes</strong> creates it; <strong>Auto-build</strong> skips the confirmation.</p>

      <H2 id="plans">Plans</H2>
      <p>Free, Plus, Pro and Ultra decide which features are available. Each payment lasts 30 days. See <Link href="/pricing">Pricing</Link> for the full comparison.</p>
    </DocsShell>
  );
}
