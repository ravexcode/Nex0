import type { Metadata } from "next";

import AppFrame from "@/components/layouts/app-frame";

export const metadata: Metadata = {
  title: "Project",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppFrame variant="project">{children}</AppFrame>;
}