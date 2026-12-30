import type { Metadata } from "next";

import AiChatApp from "@/components/ai/chat-app";

export const metadata: Metadata = {
  title: "Agents chat",
  robots: {
    index: false,
    follow: false,
  },
};

// The chat lives here, not in the pages, so switching between /ai and
// /ai/[id] keeps it mounted instead of reloading it. The pages render nothing.
export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AiChatApp />
      {children}
    </>
  );
}
