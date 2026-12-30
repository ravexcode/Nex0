import DocsShell from "@/components/docs/shell";
import type { TocItem } from "@/components/docs/toc";

export default function LegalDocument({
  title,
  updated,
  current,
  toc,
  children,
}: {
  title: string;
  updated: string;
  current: string;
  toc: TocItem[];
  children: React.ReactNode;
}) {
  return (
    <DocsShell current={current} title={title} lead={`Last updated ${updated}.`} toc={toc} source={`src/app${current}/page.tsx`}>
      {children}
    </DocsShell>
  );
}
