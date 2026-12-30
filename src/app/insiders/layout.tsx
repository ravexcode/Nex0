import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Insiders",
  description:
    "Ravexzero docs, the changelog from GitHub releases, and how to connect Claude, ChatGPT, Cursor and other AI clients to the Ravexzero MCP server.",
  alternates: {
    canonical: "/insiders",
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
