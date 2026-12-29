interface Props {
  title: string;
  description: string;
  tags?: string [];
  status?: string;
}

export default function DashboardCard(props: Props) {
  return (
    <section
    className="flex cursor-default flex-col rounded-md border border-border bg-[#0a0a0a] p-3 transition-[border-color] duration-150 hover:border-border-hover">
      <p
      className="text-sm font-medium tracking-tight text-text">
        {props.title}
      </p>
      
      {
        props.status && (
          <p
          className="mt-1 flex items-center gap-2 text-xs text-text-secondary">
            <span
            className={"h-1.5 w-1.5 rounded-full block " + ( props.status === "Backlog" ? "bg-zinc-500" : props.status === "Planning" ? "bg-blue-400" : props.status === "In Progress" ? "bg-orange-400" : props.status === "On Hold" ? "bg-red-400" : "bg-purple-500" )} />
            {props.status}
          </p>
        )
      }

      <p
      className="mt-1 line-clamp-3 text-xs leading-relaxed text-text-secondary">
        {props.description}
      </p>
      
      <div
      className="flex gap-1 mt-2 flex-wrap">
        {
          props.tags && props.tags.map((tag: string, index) => (
            <div
            className="w-max cursor-default rounded-md border border-border bg-[#111] px-2 py-0.5 text-xs text-text-secondary"
            key={ index }>
              {tag}
            </div>
          ))
        }
      </div>
    </section>
  )
}