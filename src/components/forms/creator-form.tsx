interface CreatorFormProps {
  action: (e : React.SubmitEvent) => void;
  title: string;
  children?: React.ReactNode;
  hideAction?: () => void;
  actionIsDisabled?: boolean;
  confirmMessage?: string;
  isDangerous?: boolean;
  disabledMessage?: string;
  bgColor?: string;
  /** Tailwind max-width class; defaults to max-w-100 */
  widthClass?: string;
}

export default function CreatorForm(props: CreatorFormProps) {
  return (
    <form
    onSubmit={(e: React.SubmitEvent) => {
      props.action(e);
    }}
    onClick={(e: React.MouseEvent) => {
      e.nativeEvent.stopImmediatePropagation();
      e.stopPropagation();
    }}
    className={"animate-fade-in-up mx-4 flex w-full min-w-0 " + (props.widthClass ?? "max-w-100") + " flex-col items-center justify-center rounded-lg px-6 py-4 my-auto text-text " + (props.bgColor ?? "bg-surface")}>

      <h2
      className="text-lg w-full text-start mb-3">
        {props.title}
      </h2>

      {props.children}

      <div className="flex w-full justify-end items-center gap-4">
        <button type="button"
        onClick={() => {
          if (props.hideAction) props.hideAction();
        }}
        className="px-4 py-1 rounded-md bg-surface-hover transition-colors duration-150 hover:bg-surface-active cursor-pointer">
          Cancel
        </button>

        <button type="submit"
        className={"px-4 py-1 rounded-md transition-[background-color,opacity] duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed " + (props.isDangerous ? "bg-danger text-white hover:bg-red-600" : "bg-main text-on-main hover:bg-main-hover")}
        disabled={props.actionIsDisabled}>
          { props.confirmMessage ?? "Create" }
        </button>
      </div>

        {
          props.disabledMessage && props.actionIsDisabled &&
          <div
          className="mt-4 text-sm text-red-400 w-full text-center p-1.5 rounded-md bg-red-950/50 border border-red-600">
            { props.disabledMessage }
          </div>
        }
    </form>
  )
}