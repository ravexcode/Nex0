import Link from "next/link";
import { FolderIcon, PlusIcon } from "lucide-react";

/** Replaces the overview for users without a project: the next step, not a row of zeros. */
export default function FirstProject() {
  return (
    <section
      aria-labelledby="first-project-title"
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-text-tertiary">
        <FolderIcon size={20} strokeWidth={1.75} aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h2 id="first-project-title" className="text-sm font-medium text-text">Create your first project</h2>
        <p className="max-w-md text-sm text-text-tertiary">
          A project holds your issues, boards and team. Its progress shows up here once you have one.
        </p>
      </div>
      <Link
        href="/projects/build"
        className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        <PlusIcon size={16} strokeWidth={2.25} aria-hidden />
        Create project
      </Link>
    </section>
  );
}
