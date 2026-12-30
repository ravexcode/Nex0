import AppFrame from "@/components/layouts/app-frame";

/** Personal pages (dashboard, to-dos, settings, profile, project builder) share one shell, so the sidebar stays mounted between them. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppFrame variant="personal">{children}</AppFrame>;
}
