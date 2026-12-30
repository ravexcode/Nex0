import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support",
  description: "Report a bug, suggest an idea or contact the Ravexzero team.",
  alternates: { canonical: "/support" },
};

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
