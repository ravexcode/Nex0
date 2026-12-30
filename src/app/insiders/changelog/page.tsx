import type { Metadata } from "next";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import DocsShell from "@/components/docs/shell";
import { H2 } from "@/components/docs/heading";
import { getReleases, RELEASES_URL } from "@/lib/server/releases";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every Ravexzero release, from GitHub.",
  alternates: { canonical: "/insiders/changelog" },
};

const dateFormat = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

function slug(tag: string) {
  return `v${tag.replace(/[^a-zA-Z0-9]+/g, "-")}`;
}

export default async function ChangelogPage() {
  const releases = await getReleases();

  return (
    <DocsShell
    current="/insiders/changelog"
    title="Changelog"
    lead="Every release of Ravexzero, read from GitHub Releases."
    toc={(releases ?? []).map((release) => ({ id: slug(release.tag), title: release.name }))}>
      {releases === null && (
        <p>The changelog could not be loaded from GitHub right now. See every release on <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
      )}
      {releases?.length === 0 && <p>No releases yet.</p>}

      {releases?.map((release) => (
        <section key={release.id}>
          <H2 id={slug(release.tag)}>{release.name}</H2>
          <p className="mt-2! flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text-tertiary">
            <time dateTime={release.publishedAt}>{dateFormat.format(new Date(release.publishedAt))}</time>
            <code>{release.tag}</code>
            {release.prerelease && <span>Pre-release</span>}
            <a href={release.url} target="_blank" rel="noopener noreferrer">View on GitHub</a>
          </p>
          {release.body && (
            <div className="[&_h2]:mt-6 [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:text-text [&_h3]:mt-5 [&_h3]:font-medium [&_h3]:text-text">
              <Markdown
              remarkPlugins={[remarkGfm]}
              components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>
                {release.body}
              </Markdown>
            </div>
          )}
        </section>
      ))}

      {releases && releases.length > 0 && (
        <p className="mt-10!"><a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">All releases on GitHub</a></p>
      )}
    </DocsShell>
  );
}
