import { useState } from "react";

export type Views = "dashboard" | "todo" | "ai";

import MiniDashboardSidebar from "./sidebar";
import ViewDashboard from "./dashboard";
import ViewToDo from "./todo";
import ViewAI from "./ai";
import DashboardCard from "./card";

export default function MiniDashboard() {
  const [ currentView, setCurrentView ] = useState<Views>("dashboard");

  const exampleProjects = [
    {
      "title": "NovaCommerce",
      "description": "Modern e-commerce solution with inventory and order management",
      "status": "Done",
      "tags": [
        "NextJS",
        "TailwindCSS",
        "PostgreSQL"
      ]
    },
    {
      "title": "InsightHub",
      "description": "Analytics dashboard for tracking business performance and KPIs",
      "status": "Planning",
      "tags": [
        "React",
        "ChartJS",
        "NodeJS"
      ]
    },
    {
      "title": "PixelStudio",
      "description": "Creative asset management platform for designers and content teams",
      "status": "On Hold",
      "tags": [
        "NextJS",
        "React",
        "MongoDB"
      ]
    }
  ];

  const exampleLists = [
    {
      title: "NexZero API Refactor",
      description: "List to organice the API Refactor based in tasks.",
      tags: [
        "Refactor",
        "NexZero",
        "API"
      ]
    },
    {
      title: "Fix database issues",
      description: "Fix MongoDB Database issues.",
      tags: [
        "Bugfix",
        "Issue",
        "MongoDB",
        "Freelance"
      ]
    },
    {
      title: "Phyton course tasks",
      description: "Learning phyton in Jhon Doe course",
      tags: [
        "Phyton",
        "Course",
        "Learning"
      ]
    }
  ]

  return (
    <div
    className="z-2 mt-6 flex w-full max-w-300 flex-row overflow-hidden rounded-lg border border-border bg-background aspect-auto lg:aspect-video">
      <MiniDashboardSidebar
      setCurrentView={setCurrentView} />

      <main
      className={"w-full h-full relative flex flex-col justify-center items-center " + (currentView !== "ai" && "p-4 sm:p-8 lg:p-10")}>
        {
          currentView !== "ai" && (
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
              <div className="absolute left-1/2 top-1/3 h-56 w-56 -translate-x-1/2 rounded-full bg-main/15 blur-3xl" />
            </div>
          )
        }

        {
          currentView === "dashboard" ? (
            <ViewDashboard>
              {
                exampleProjects.map((project, index) => (
                  <DashboardCard
                  key={index + project.title}
                  title={project.title}
                  description={project.description}
                  status={project.status}
                  tags={project.tags} />
                ))
              }
            </ViewDashboard>
          ) : 
          currentView === "todo" ? (
            <ViewToDo>
              {
                exampleLists.map((list, index) => (
                  <DashboardCard
                  key={index + list.title}
                  title={list.title}
                  description={list.description}
                  tags={list.tags || []} />
                ))
              }
            </ViewToDo>
          ) : (
            <ViewAI />
          )
        }
      </main>
    </div>
  )
}