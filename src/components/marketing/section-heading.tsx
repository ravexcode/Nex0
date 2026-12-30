interface Props {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  align?: "center" | "left";
  className?: string;
}

export default function SectionHeading(props: Props) {
  const left = props.align === "left";

  return (
    <div
    className={"flex w-full flex-col gap-3 " + (left ? "items-start text-left " : "items-center text-center ") + (props.className ?? "")}>
      {props.eyebrow && (
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-main">
          {props.eyebrow}
        </span>
      )}

      <h2
      className="max-w-3xl text-balance bg-linear-to-b from-text to-text/60 bg-clip-text text-3xl font-semibold leading-[1.1] tracking-tight text-transparent sm:text-4xl md:text-5xl">
        {props.title}
      </h2>

      {
        props.subtitle && (
          <p
          className="max-w-xl text-pretty text-base leading-relaxed text-text-tertiary">
            {props.subtitle}
          </p>
        )
      }
    </div>
  )
}
