import type { Metadata } from "next";
import { Suspense } from "react";

import { SettingsSkeleton } from "@/components/screens/skeletons";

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
  return <Suspense fallback={<SettingsSkeleton />}>{children}</Suspense>;
}
