import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support",
  description: "Report a bug, send a suggestion, or contact NexZero support.",
  alternates: { canonical: "/support/tickets" },
};

export default function SupportTicketsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
