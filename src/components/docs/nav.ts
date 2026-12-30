/**
 * Pages of the informational section, grouped. The sidebar of a page shows
 * only its own group (or, for a one-page group, that page's sections), and
 * previous / next links stay inside the group.
 */

export interface DocsLink {
  href: string;
  title: string;
  description: string;
}

export interface DocsGroup {
  label: string;
  numbered?: boolean;
  links: DocsLink[];
}

export const DOCS_NAV: DocsGroup[] = [
  {
    label: "Product",
    links: [
      { href: "/product", title: "Overview", description: "What Ravexzero does and how each tool works." },
    ],
  },
  {
    label: "Pricing",
    links: [
      { href: "/pricing", title: "Pricing", description: "Plans, Team billing and what each one includes." },
    ],
  },
  {
    label: "Docs",
    numbered: true,
    links: [
      { href: "/insiders", title: "Introduction", description: "What is in these docs." },
      { href: "/insiders/getting-started", title: "Getting started", description: "From a new account to a working project." },
      { href: "/insiders/concepts", title: "Concepts", description: "Projects, issues, boards, diagrams and AI." },
      { href: "/insiders/mcp", title: "MCP server", description: "Connect Claude, ChatGPT, Cursor and other AI clients." },
      { href: "/insiders/self-hosting", title: "Self-hosting", description: "Run Ravexzero on your own machine." },
      { href: "/insiders/changelog", title: "Changelog", description: "Every release, from GitHub." },
    ],
  },
  {
    label: "Support",
    links: [
      { href: "/support", title: "Help and reports", description: "Report a bug, suggest an idea or contact us." },
    ],
  },
  {
    label: "Legal",
    links: [
      { href: "/legal/tos", title: "Terms of Service", description: "The rules for using Ravexzero." },
      { href: "/legal/privacy-policy", title: "Privacy Policy", description: "What we store and why." },
      { href: "/legal/license", title: "License", description: "Ravexzero Community License 1.0." },
    ],
  },
];

/** Link title with its number when the group is numbered, e.g. "4. MCP server". */
export function linkLabel(group: DocsGroup, index: number) {
  return group.numbered ? `${index + 1}. ${group.links[index].title}` : group.links[index].title;
}

export function findPage(href: string) {
  const group = DOCS_NAV.find((entry) => entry.links.some((link) => link.href === href));
  if (!group) return { group: undefined, prev: undefined, next: undefined };

  const index = group.links.findIndex((link) => link.href === href);
  const entry = (i: number) => ({ link: group.links[i], label: linkLabel(group, i) });
  return {
    group,
    prev: index > 0 ? entry(index - 1) : undefined,
    next: index < group.links.length - 1 ? entry(index + 1) : undefined,
  };
}
