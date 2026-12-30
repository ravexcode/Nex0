/**
 * Sidebar of the informational pages. The order here is also the order of
 * the previous / next links at the bottom of each page.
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
      { href: "/product", title: "Overview", description: "What NexZero does and how each tool works." },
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
      { href: "/insiders/self-hosting", title: "Self-hosting", description: "Run NexZero on your own machine." },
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
      { href: "/legal/tos", title: "Terms of Service", description: "The rules for using NexZero." },
      { href: "/legal/privacy-policy", title: "Privacy Policy", description: "What we store and why." },
      { href: "/legal/license", title: "License", description: "NexZero Community License 1.0." },
    ],
  },
];

/** Link title with its number when the group is numbered, e.g. "4. MCP server". */
export function linkLabel(group: DocsGroup, index: number) {
  return group.numbered ? `${index + 1}. ${group.links[index].title}` : group.links[index].title;
}

export function findPage(href: string) {
  const flat = DOCS_NAV.flatMap((group) => group.links.map((link, index) => ({ group, index, link, label: linkLabel(group, index) })));
  const position = flat.findIndex((entry) => entry.link.href === href);
  return {
    current: flat[position],
    prev: position > 0 ? flat[position - 1] : undefined,
    next: position >= 0 && position < flat.length - 1 ? flat[position + 1] : undefined,
  };
}
