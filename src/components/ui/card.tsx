export default function Card(props: {
  title: string,
  children: React.ReactNode
}) {
  return (
    <section
    className="flex w-full max-w-5xl flex-col items-start justify-center gap-1 rounded-xl border border-border bg-[#0a0a0a] px-6 py-4 text-start">
      <h2
      className="w-full text-lg font-medium text-text">
        {props.title}
      </h2>
      <div
      className="w-full text-sm text-text-secondary">
        {props.children}
      </div>
    </section>
  )
}
