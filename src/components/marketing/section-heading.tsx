interface Props {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
}

export default function SectionHeading(props: Props) {
  return (
    <div
    className={"flex w-full flex-col items-center gap-3 " + props.className}>
      <h2
      className="w-full text-balance text-center text-3xl font-semibold leading-tight tracking-tight text-text sm:text-4xl md:text-5xl">
        {props.title}
      </h2>

      {
        props.subtitle && (
          <p
          className="max-w-2xl px-4 text-center text-base text-text-secondary">
            {props.subtitle}
          </p>
        )
      }
    </div>
  )
}
