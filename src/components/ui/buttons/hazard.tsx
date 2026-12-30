interface Props {
  children: React.ReactNode;
  size: string;
  action?: () => void;
  className?: string;
  isLoading?: boolean;
  isDisabled?: boolean;
}

export default function HazardButton(props: Props) {
  return (
    <button
    type="button"
    disabled={props.isLoading || props.isDisabled}
    onClick={() => {
      if(props.action) {
        props.action();
      }
      return ;
    }}
    className={"inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md bg-red-600 p-2 text-sm font-medium text-white transition-[background-color,opacity] duration-150 hover:bg-red-700 disabled:opacity-50 " + (props.className ?? "") + " " + (props.size ?? "") + " " + (props.isDisabled ? "disabled:cursor-not-allowed" : props.isLoading ? "disabled:cursor-wait" : "")}>
      { props.children }
    </button>
  )
}