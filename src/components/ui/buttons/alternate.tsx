interface Props {
  children: React.ReactNode,
  size: string,
  action?: () => void,
  className?: string,
  isLoading?: boolean
}

export default function AltButton(props: Props) {
  return (
    <button
    type="button"
    disabled={props.isLoading}
    aria-busy={props.isLoading || undefined}
    onClick={() => {
      if(props.action) {
        props.action();
      }

      return ;
    }}
    className={"inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-border bg-transparent p-2 text-sm text-text transition-[background-color,border-color] duration-150 hover:border-border-hover hover:bg-surface-hover disabled:cursor-wait disabled:opacity-50 " + (props.className ?? "") + " " + (props.size ?? "")}>
      { props.children }
    </button>
  )
}
