"use client";

//React imports
import { useEffect, useState, useRef } from "react";

//Next imports
import { useRouter } from "next/navigation";
import Link from "next/link";

//Prebuilt UI imports
import { usePublishSidebar } from "@/components/layouts/app-frame";
import CreatorInput from "@/components/forms/creator-inputs";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import ProjectCard from "@/components/dashboard/project-card";
import { FormSkeleton } from "@/components/screens/skeletons";
import OptionsInput from "@/components/forms/options-input";

//Types imports
import type { UserData } from "@/types/user.types";

//Client imports
import {
  loadBuildPage,
  createEmptyProject,
  addTag,
  removeTag,
  submitProject,
  BUILD_STATUS_OPTIONS,
  type BuildProject,
} from "@/client/projects/build";
import { IMAGE_URL_ERROR, isImageUrl } from "@/utils/image-url";

//Icons imports
import { ArrowLeftIcon } from "lucide-react";

export default function CreatorPage() {
  const router = useRouter();

  const [ user, setUser ] = useState<UserData>();
  usePublishSidebar(user);
  const [ project, setProject ] = useState<BuildProject>();

  const [ loading, setLoading ] = useState(false);

  const [ status, setStatus ] = useState("Backlog");
  const [ tag, setTag ] = useState("");

  const snackbar = useRef(null);

  useEffect(() => {
    async function fetch() {
      const data = await loadBuildPage(router);

      if(!data) return;

      setUser(data);
      setProject(createEmptyProject(data));
    }

    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    !user || !project ?
    <FormSkeleton label="Loading project builder" /> :
    <>

      <SnackBar
      ref={snackbar} />

      <main id="content" className="relative flex h-[calc(100dvh-3.5rem)] flex-col items-center overflow-y-auto px-4 md:h-dvh md:px-8">
        {
          user.plan && (
            <div
            className="flex justify-end items-center w-full my-5">
              <span
              className="cursor-default rounded-md border border-border bg-surface-hover px-3 py-1 text-sm text-text">
                { user.plan }
              </span>
            </div>
          )
        }

        <Link
        href="/projects"
        className="w-30 p-1.5 duration-150 rounded-sm hover:bg-surface-hover text-sm flex gap-1 items-center justify-center mr-auto cursor-pointer ml-10 select-none">
          <ArrowLeftIcon size={15} />
          Go back
        </Link>

        <div
        className="flex md:flex-row gap-10 p-10 flex-col items-start justify-center w-full">
          <form
          className="w-full max-w-120 rounded-sm border border-border p-5 bg-surface gap-2"
          onSubmit={async(e) => {
            e.preventDefault();
            if (!project.name.trim()) {
              showSnackbar("Enter a project name before creating it.", "warn", snackbar);
              return;
            }
            const image_url = project.image_url.trim();
            if (image_url && !isImageUrl(image_url)) {
              showSnackbar(IMAGE_URL_ERROR, "warn", snackbar);
              return;
            }
            setLoading(true);
            const data = await submitProject(
              router,
              snackbar,
              user,
              {
                ...project,
                image_url,
                status: status as BuildProject["status"]
              }
            );

            if(data?.project_id) return router.push(`/projects/${data.project_id}`);
            setLoading(false);
          }}>
            <p
            className="text-2xl font-medium tracking-wide w-full text-center mb-5">
              Build a new project
            </p>

            <CreatorInput
            value={project.name}
            onChange={(e) => {
              setProject(
                prev => prev ? {
                  ...prev,
                  name: e.target.value
                  } : project
              )
            }}
            label="Set project name"
            bgColor="bg-surface"
            placeholder="e.g. NextJS App"
            required />

            <CreatorInput
            value={project.description}
            onChange={(e) => {
              setProject(
                prev => prev ? {
                  ...prev,
                  description: e.target.value
                  } : project
              )
            }}
            label="Set project description (optional)"
            bgColor="bg-surface"
            placeholder="Make a description about your project"
            type="textarea" />

            <CreatorInput
            value={project.image_url}
            onChange={(e) => {
              setProject(
                prev => prev ? {
                  ...prev,
                  image_url: e.target.value
                  } : project
              )
            }}
            label="Image URL (optional)"
            bgColor="bg-surface"
            placeholder="https://example.com/image.png"
            type="url" />

            <OptionsInput
            label="Set current project status"
            value={status}
            onChange={setStatus}
            options={BUILD_STATUS_OPTIONS}
            bgColor="bg-surface" />

            <label
            className="text-sm select-none">
              Project tags
            </label>
            <input
            className="w-full rounded-sm px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main mb-1 text-text/80 border border-transparent duration-150 bg-surface hover:border-main"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === " ") {
                e.preventDefault();

                const cleanTag = tag.trim();
                if (!cleanTag) return;
                const exists = project.tags?.includes(cleanTag);
                if (exists) return;
                setProject((prev) => {
                  if (!prev) return prev;
                  return addTag(prev, cleanTag);
                });
                setTag("");
              }
            }}
            placeholder="e.g. NextJS"
          />

            <div
            className="flex gap-2 items-center justify-start mt-1">
              {
                project.tags && project.tags.length > 0 && project.tags.map((t, i) =>
                  <p
                  key={i}
                  className="px-3 py-1 rounded-md text-xs font-light border border-main/50 bg-main/20 text-text/80 w-max cursor-default hover:bg-red-950/50 hover:border-red-600"
                  onClick={() => {
                    setProject(
                      prev => prev ? removeTag(prev, i) : project
                    );
                  }}>
                    {t}
                  </p>
                )
              }
            </div>

            <button
            type="submit"
            disabled={loading || !user}
            className={"mt-5 w-full cursor-pointer rounded-md bg-main p-2 text-sm text-on-main transition-colors duration-150 hover:bg-main-hover disabled:cursor-wait disabled:opacity-60"}>
              {loading ? "Creating…" : "Create"}
            </button>
          </form>


          <div
          className="flex flex-col items-start justify-center gap-5 w-150">
            <p
            className="font-semibold tracking-wide text-3xl">
              Card preview
            </p>

            <ProjectCard
            title={project.name || "Unnamed project"}
            description={project.description || "Waiting for a interesting description..."}
            image={isImageUrl(project.image_url.trim()) ? project.image_url.trim() : null}
            id={1}
            index={0}
            status={status}
            tags={project.tags}
            goToTeam={() => {}} />
          </div>
        </div>

      </main>
    </>
  )
}
