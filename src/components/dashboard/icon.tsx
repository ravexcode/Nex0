import Link from "next/link";

export interface IconProps {
  action: string;
  name: string;
  isDisplayed: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  key?: number | string;
}

export default function Icon(props : IconProps) {
  return (
    <Link
    href={props.action}
    aria-label={props.name}
    title={props.name}
    aria-disabled={props.disabled || undefined}
    className={"flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-stone-300 transition-[background-color,color] duration-150 hover:bg-sidebar-hover hover:text-text " + (props.disabled && "pointer-events-none opacity-40 ") + (props.isDisplayed ? " w-full justify-start" : " w-10 justify-center md:w-full")}>
      {props.children}
      {props.isDisplayed && <span className="text-sm"> {props.name} </span>}
    </Link>
  )
}
