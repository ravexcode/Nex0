import { useState } from "react"

interface Props {
  type: "todo" | "inprogress" | "done" | "verified",
  children?: React.ReactNode,
  onDrop?: (sourceList: string, id: string, targetPosition?: number) => void,
  itemCount?: number
}

export default function List(props: Props) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  return (
    <section
    className="min-w-90 bg-surface h-full border border-border flex flex-col">
      <header
      className="flex w-full items-center justify-center gap-2 border-b border-border bg-surface-hover p-3 text-sm font-medium tracking-wide text-text">
        <span
        className="h-2 w-2 rounded-full"
        style={{
          backgroundColor: (
            props.type === "todo" ? "#8a8f98" :
            props.type === "inprogress" ? "#f2c94c" :
            props.type === "done" ? "#4cb782" :
            "#fafafa"
          )
        }}
        aria-hidden />
        {
          props.type === "todo" ? "To do" :
          props.type === "inprogress" ? "In progress" :
          props.type === "done" ? "Done" :
          "Verified"
        }
      </header>

      <main
      className={`p-2 flex flex-col gap-3 items-center justify-start flex-1 w-full transition-colors ${
        isDraggingOver ? "bg-surface" : ""
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setIsDraggingOver(true);
      }}
      onDragLeave={() => {
        setIsDraggingOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const sourceList = e.dataTransfer.getData("sourceList");
        const id = e.dataTransfer.getData("id");
        props.onDrop?.(sourceList, id);
      }}>
        { props.children }
      </main>
    </section>
  )
}