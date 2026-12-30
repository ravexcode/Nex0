//Next imports
import Link from "next/link";

//Docs layout
import DocsShell from "@/components/docs/shell";
import { DOCS_NAV, linkLabel } from "@/components/docs/nav";

const docs = DOCS_NAV.find((group) => group.label === "Docs")!;

export default function InsidersPage() {
  return (
    <DocsShell
    current="/insiders"
    title="Ravexzero docs"
    lead="How Ravexzero works, how to connect your AI client, how to run it yourself, and what changed in each release."
    source="src/app/insiders/page.tsx">
      <div className="flex items-baseline justify-between">
        <p className="font-medium text-text">Docs</p>
        <p className="mt-0! text-sm text-text-tertiary">{docs.links.length - 1} pages</p>
      </div>
      <ul className="mt-3! list-none! gap-0! pl-0!">
        {docs.links.slice(1).map((link, index) => (
          <li key={link.href}>
            <Link data-plain href={link.href} className="group grid gap-0.5 border-t border-border py-4 first:border-t-0">
              <span className="font-medium text-text group-hover:underline group-hover:underline-offset-4">{linkLabel(docs, index + 1)}</span>
              <span className="text-sm text-text-tertiary">{link.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DocsShell>
  );
}
