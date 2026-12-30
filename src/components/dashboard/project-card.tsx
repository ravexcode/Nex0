import RemoteImage from "@/components/ui/remote-image";
import { CircleDotIcon, UsersIcon } from "lucide-react";
import { statusDot } from "@/utils/project-status";

interface Props {
  title: string;
  description: string;
  /** https URL. Without one the card shows no picture. */
  image?: string | null;
  id: number;
  index: number;
  status: string;
  tags: Array<string>;
  members?: number;
  openIssues?: number;
  goToTeam: () => void
}

export default function ProjectCard(props : Props) {
  const tags = props.tags ?? [];

  return (
    <article
    className="group relative flex h-full w-full flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-card transition-[border-color,background-color] duration-150 hover:border-border-hover hover:bg-surface-hover">
      <button
      type="button"
      onClick={() => {
        props.goToTeam()
      }}
      className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      aria-label={`Open project ${props.title}`} />

      <header className="pointer-events-none relative flex items-start gap-3">
        <RemoteImage
        key={props.image}
        src={props.image}
        alt=""
        size={32}
        className="h-8 w-8 shrink-0 rounded-lg border border-border bg-background-secondary object-contain" />

        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="truncate text-sm font-medium text-text">
            {props.title}
          </h3>
          <p className="flex items-center gap-1.5 text-xs text-text-tertiary">
            <span className={"block h-1.5 w-1.5 rounded-full " + statusDot(props.status)} aria-hidden />
            {props.status}
          </p>
        </div>
      </header>

      <p className="pointer-events-none relative line-clamp-2 text-sm leading-relaxed text-text-secondary">
        {props.description}
      </p>

      <footer className="pointer-events-none relative mt-auto flex items-center justify-between gap-3 pt-1">
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag: string, index) => (
            <span
            className="max-w-28 truncate rounded-md border border-border px-1.5 py-0.5 text-xs text-text-tertiary"
            key={index}>
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="px-1 py-0.5 text-xs text-text-tertiary">+{tags.length - 3}</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3 text-xs text-text-tertiary tabular-nums">
          {typeof props.openIssues === "number" && (
            <span className="flex items-center gap-1" title={`${props.openIssues} open issues`}>
              <CircleDotIcon size={14} strokeWidth={1.75} aria-hidden />
              {props.openIssues}
              <span className="sr-only">open issues</span>
            </span>
          )}
          {typeof props.members === "number" && (
            <span className="flex items-center gap-1" title={`${props.members} members`}>
              <UsersIcon size={14} strokeWidth={1.75} aria-hidden />
              {props.members}
              <span className="sr-only">members</span>
            </span>
          )}
        </div>
      </footer>
    </article>
  )
}
