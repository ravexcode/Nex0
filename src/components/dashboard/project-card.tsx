interface Props {
  title: string;
  description: string;
  id: number;
  index: number;
  status: string;
  tags: Array<string>;
  goToTeam: () => void
}

export default function ProjectCard(props : Props) {
  return (
    <article
    className="group relative flex h-full w-full flex-col rounded-lg border border-border bg-surface p-5 transition-[border-color,background-color] duration-150 hover:border-border-hover hover:bg-surface-hover">
      <button
      type="button"
      onClick={() => {
        props.goToTeam()
      }}
      className="absolute inset-0 rounded-lg"
      aria-label={`Open project ${props.title}`} />

      <header
      className="pointer-events-none relative mb-3 flex items-start justify-between">

        <div
        className="flex w-full flex-col gap-1">
          <h3
          className="text-lg font-semibold tracking-tight text-text">
            {props.title}
          </h3>

          <p
          className="flex items-center gap-2 text-sm font-medium text-text-secondary">
            <span
            className={"block h-2 w-2 rounded-full " + ( props.status === "Backlog" ? "bg-text-tertiary" : props.status === "Planning" ? "bg-blue-400" : props.status === "In progress" ? "bg-orange-400" : props.status === "On Hold" ? "bg-red-400" : "bg-purple-500" )}
            aria-hidden></span>
            {props.status}
          </p>
        </div>

      </header>

      <p
      className="pointer-events-none relative line-clamp-3 max-h-18 text-sm leading-relaxed text-text-secondary">
        {
          props.description.length > 200 ?
            props.description.slice(0, 200) + "…" :
            props.description
        }
      </p>

      <div
      className="pointer-events-none relative mt-auto flex flex-wrap gap-2 pt-3">
        {
          props.tags && props.tags.length > 0 ? props.tags.map((tag: string, index) => (
            <div
            className="w-max rounded-md border border-border bg-surface-hover px-2.5 py-1 text-xs text-text-secondary"
            key={ index }>
              {tag}
            </div>
          )) :
          <p
          className="text-sm text-text-tertiary">
            No project tags…
          </p>
        }
      </div>
    </article>
  )
}
