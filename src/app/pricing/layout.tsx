import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple pricing scaled for your team. Start free with 1 project and upgrade to Plus, Pro or Ultra for more projects, included AI models and team features, or pay for the whole team in one invoice.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Pricing | Ravexzero",
    description:
      "Start free and upgrade when your workflow grows. Free, Plus, Pro and Ultra plans, plus Team billing.",
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}