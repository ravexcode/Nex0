import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple pricing scaled for your team. Start free with 2 projects and upgrade to Pro, Max or Ultra for unlimited projects, AI models and team features, or pay for the whole team in one invoice.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Pricing | NexZero",
    description:
      "Start free and upgrade when your workflow grows. Free, Pro, Max and Ultra plans, plus Team billing.",
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}