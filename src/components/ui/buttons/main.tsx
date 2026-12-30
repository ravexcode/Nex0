interface Props {
  children: React.ReactNode,
  size: string,
  type?: "submit" | "reset",
  action?: () => void,
  className?: string,
  isLoading?: boolean,
  isDisabled?: boolean
}

export default function MainButton(props: Props) {
  return (
    <button
    type={props.type || "button"}
    disabled={props.isLoading || props.isDisabled}
    aria-busy={props.isLoading || undefined}
    onClick={() => {
      if(props.action) {
        props.action();
      }

      return ;
    }}
    className={"inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md bg-main p-2 text-sm font-medium text-on-main transition-[background-color,opacity] duration-150 hover:bg-main-hover disabled:cursor-not-allowed disabled:opacity-50 " + (props.className ?? "") + " " + (props.size ?? "") + " " + (props.isDisabled ? "disabled:cursor-not-allowed" : props.isLoading ? "disabled:cursor-wait" : "") }>
      {props.isLoading && (
        <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-background/30 border-t-background" aria-hidden />
      )}
      {props.children}
    </button>
  )
}
