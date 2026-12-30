import type { Metadata } from "next";
import Link from "next/link";

import DocsShell from "@/components/docs/shell";
import { H2 } from "@/components/docs/heading";

export const metadata: Metadata = {
  title: "Getting started",
  description: "Create a Ravexzero account, your first project, and invite your team.",
  alternates: { canonical: "/insiders/getting-started" },
};

export default function GettingStartedPage() {
  return (
    <DocsShell
    current="/insiders/getting-started"
    title="Getting started"
    lead="From a new account to a working project in a few minutes."
    source="src/app/insiders/getting-started/page.tsx"
    toc={[
      { id: "account", title: "Create an account" },
      { id: "project", title: "Create a project" },
      { id: "members", title: "Invite members" },
      { id: "integrations", title: "Connect GitHub and Slack" },
      { id: "ai", title: "Set up AI" },
    ]}>
      <p>Ravexzero works in the browser. There is nothing to install unless you want to <Link href="/insiders/self-hosting">run it yourself</Link>.</p>

      <H2 id="account">Create an account</H2>
      <p><Link href="/auth/signup">Sign up</Link> with email and a password, or with GitHub. The Free plan includes one project with up to 3 members, issue tracking, flowcharts, to-do lists and AI with your own key.</p>

      <H2 id="project">Create a project</H2>
      <ol>
        <li>Open the <strong>Dashboard</strong> and choose <strong>New project</strong>.</li>
        <li>Give it a name, a short description, a status and tags.</li>
        <li>Open it. Issues, the kanban board, the calendar and the diagrams start empty.</li>
      </ol>
      <p>You can also ask the AI chat in <strong>Build</strong> mode to create the project for you, with tickets, cards and events. See <Link href="/insiders/concepts#ai">AI</Link>.</p>

      <H2 id="members">Invite members</H2>
      <p>Open <strong>Integrants</strong> inside the project and invite people by email. They join from the link in the invitation. Roles decide who can change the project settings. Free projects hold up to 3 members, Plus up to 10, and Pro and Ultra have no limit.</p>

      <H2 id="integrations">Connect GitHub and Slack</H2>
      <p>From the project you can link a GitHub repository (Plus and above) to see its issues, and a Slack channel (Pro and above) to send messages from Ravexzero.</p>

      <H2 id="ai">Set up AI</H2>
      <p>In <strong>Settings → AI providers</strong>, add a key from OpenAI, Anthropic, Gemini, Ollama or another supported provider. Keys are encrypted before they are stored. Paid plans can also use the included models without a key.</p>
      <p>To use Ravexzero from Claude, ChatGPT or your editor, connect the <Link href="/insiders/mcp">MCP server</Link>.</p>
    </DocsShell>
  );
}
