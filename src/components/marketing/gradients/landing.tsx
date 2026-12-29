export default function LandingGradient(
  { scale } :
  { scale?: number }
) {
  return (
    <div
    className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    aria-hidden>
      <div
      className="absolute left-1/2 top-1/3 h-130 w-130 -translate-x-1/2 -translate-y-1/2 rounded-full bg-main/20 blur-3xl"
      style={{
        transform: `translate(-50%, -50%) scale(${(scale ?? 100) / 100})`,
      }} />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background to-transparent" />
      <div className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background to-transparent" />
    </div>
  )
}
