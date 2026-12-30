import type { Metadata } from "next";
import { Suspense } from "react";

import LoadingDashboard from "@/components/screens/loading-screen";

export const metadata: Metadata = {
  title: "Settings",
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
  return <Suspense fallback={<LoadingDashboard />}>{children}</Suspense>;
}
