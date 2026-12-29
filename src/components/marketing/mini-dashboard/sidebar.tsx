//Types setup
import type { Views } from "./main";
interface Props {
  setCurrentView: React.Dispatch<React.SetStateAction<Views>>;
}

//Next imports
import Image from "next/image";

//Button comp
function Button(props: {
  action: () => void;
  icon: React.ReactNode;
  content: string
}) {
  return (
    <button
    type="button"
    className="flex min-h-10 w-full cursor-pointer items-center justify-start gap-1 rounded-md p-2 text-sm text-text-secondary transition-colors duration-150 hover:bg-white/8 hover:text-text"
    onClick={props.action}>
      { props.icon }
      <span
      className="hidden sm:inline">
        { props.content }
      </span>
    </button>
  )
}

//Icons imports
import {
  IconChecklist,
  IconLayoutDashboard,
  IconLayoutSidebar,
  IconSparkles
} from "@tabler/icons-react";

export default function MiniDashboardSidebar(props: Props) {
  return (
    <aside
    className="flex w-16 flex-col items-center justify-start gap-2 border-r border-border bg-black px-2 py-3 sm:w-70">
      <Image
      src="/logos/large.svg"
      alt="NexZero logo"
      width={40}
      height={40}
      className="h-4 mb-2" />
      <div
      className="flex w-full items-center justify-start gap-1 rounded-md p-2 text-xs text-text-secondary">
        <IconLayoutSidebar size={18} />
        <span
        className="hidden sm:inline">
          Close
        </span>
      </div>
      <Button
      content="Dashboard"
      action={() => props.setCurrentView("dashboard")}
      icon={<IconLayoutDashboard size={18} />} />

      <span
      className="px-2 font-medium tracking-wide w-full text-start">
        User
      </span>

      <Button
      content="To Do"
      action={() => props.setCurrentView("todo")}
      icon={<IconChecklist size={18} />} />
      <Button
      content="NexZero AI"
      action={() => props.setCurrentView("ai")}
      icon={<IconSparkles size={18} />} />

      <div
      className="mt-auto flex w-full items-center justify-start gap-2 rounded-md p-2 text-xs text-text-secondary">
        <Image
        src="/logos/logo.svg"
        alt="NexZero logo"
        width={24}
        height={24}
        className="aspect-square rounded-full w-6" />

        <p
        className="hidden sm:block text-xs">
          NexZero <br />
          <span
          className="text-[10px] opacity-70">
            example@nexzero.app
          </span>
        </p>
      </div>
    </aside>
  )
}