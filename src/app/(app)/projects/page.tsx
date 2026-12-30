import type { Metadata } from "next";

import ProjectsScreen from "@/components/projects/projects-screen";

// Metadata lives here, not in a layout, because a layout would also wrap /projects/build.
export const metadata: Metadata = {
  title: "Projects",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Projects() {
  return <ProjectsScreen />;
}
