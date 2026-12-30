import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "License",
  description: "Read the Ravexzero Community License for personal use, contributions, and commercial restrictions.",
  alternates: { canonical: "/legal/license" },
};

export default function LicenseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
