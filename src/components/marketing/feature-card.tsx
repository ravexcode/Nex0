interface Props {
  children: React.ReactNode;
  height?: string;
  className?: string;
}

export default function FeatureCard(props: Props) {
  return (
    <section
    className={"flex w-full flex-col items-center justify-center rounded-lg border border-border bg-[#0a0a0a] px-10 py-15 text-center transition-[border-color] duration-150 hover:border-border-hover " + props.height + " " + props.className }>
      {props.children}
    </section>
  )
}