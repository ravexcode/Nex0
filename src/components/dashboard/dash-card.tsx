interface Props {
  size?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function DashCard(props: Props) {
  const size = props.size || "w-full h-auto";

  return (
    <article
    className={"z-2 rounded-lg border border-border bg-[#0a0a0a] px-5 py-4 " + size + " " + props.className}>
      { props.children }
    </article>
  )
}
