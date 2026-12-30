//Next imports
import Link from "next/link";

//React imports
import { Suspense } from "react";

//Docs layout
import DocsShell from "@/components/docs/shell";
import Spec from "@/components/docs/spec";
import { H2 } from "@/components/docs/heading";
import SupportForms from "@/components/support/support-forms";

//Server imports
import { getReleases } from "@/lib/server/releases";

export const revalidate = 3600;

export default async function SupportPage() {
  // The latest release tag pre-fills the version field of bug reports.
  const latest = (await getReleases(1))?.[0]?.tag ?? "";

  return (
    <DocsShell
    current="/support"
    title="Help and reports"
    lead="Report a bug or suggest an idea. Everything sent here goes straight to the team."
    source="src/components/support/support-forms.tsx"
    toc={[
      { id: "request", title: "Send a request" },
      { id: "before", title: "Before reporting" },
      { id: "next", title: "What happens next" },
      { id: "contact", title: "Contact" },
    ]}>
      <H2 id="request">Send a request</H2>
      <Suspense fallback={<div className="h-96" aria-hidden />}>
        <SupportForms version={latest} />
      </Suspense>

      <H2 id="before">Before reporting</H2>
      <ul>
        <li>Check the <Link href="/insiders/changelog">changelog</Link>: the bug may already be fixed in a newer release.</li>
        <li>Reload the page and sign in again. Many session problems go away with a fresh sign-in.</li>
        <li>Write the exact steps. A report we can reproduce is fixed much faster.</li>
        <li>Never paste passwords, API keys or MCP tokens into a report.</li>
      </ul>

      <H2 id="next">What happens next</H2>
      <ol>
        <li><strong>Received.</strong> The request is saved with the status New.</li>
        <li><strong>Triage.</strong> The team reproduces bugs and reviews ideas. Ultra plans are reviewed first.</li>
        <li><strong>Follow-up.</strong> If you left an email, we write back with questions or a fix.</li>
        <li><strong>Shipped.</strong> Fixes and features appear in the <Link href="/insiders/changelog">changelog</Link>.</li>
      </ol>
      <p>AI clients connected through <Link href="/insiders/mcp">MCP</Link> can file the same requests with the <code>report_bug</code> and <code>send_suggestion</code> tools.</p>

      <H2 id="contact">Contact</H2>
      <Spec
      rows={[
        ["Email", <a key="e" href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>],
        ["Account and billing", "Write from the email on your account so we can find it."],
        ["Security issues", <span key="s">Email <a href="mailto:contact@ravexcode.com?subject=Security">contact@ravexcode.com</a> with the subject Security. Do not file them as public reports.</span>],
        ["Commercial license", <span key="l">See the <Link href="/legal/license">license</Link>, then email us.</span>],
      ]} />
    </DocsShell>
  );
}
