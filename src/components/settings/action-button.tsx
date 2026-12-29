export default function ActionButton({
  title,
  action,
  children,
  isDangerous
}: {
  title: string;
  action: () => void;
  children?: React.ReactNode;
  isDangerous?: boolean;
}) {
  return (
    <button
    type="button"
    className={"flex min-h-12 w-full cursor-pointer items-center justify-between gap-5 rounded-lg border bg-surface px-5 py-3 text-left transition-[border-color,background-color] duration-150 hover:bg-surface-hover " + (isDangerous ? "border-red-900/50 hover:border-red-700" : "border-border hover:border-border-hover")}
    onClick={action}>
      <span
      className="text-base text-text">
        { title }
      </span>
      <span aria-hidden className="text-text-secondary">
        { children }
      </span>
    </button>
  )
}
