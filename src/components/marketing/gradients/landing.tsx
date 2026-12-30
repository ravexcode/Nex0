// Hero backdrop: a soft indigo light from the top and a faint grid that fades out.
export default function LandingGradient(
  { scale } :
  { scale?: number }
) {
  return (
    <div
    className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    aria-hidden>
      <div
      className="absolute inset-0 opacity-[0.35]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
        maskImage: "radial-gradient(ellipse 70% 55% at 50% 0%, black 30%, transparent 75%)",
        WebkitMaskImage: "radial-gradient(ellipse 70% 55% at 50% 0%, black 30%, transparent 75%)",
      }} />
      <div
      className="absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/3 rounded-full"
      style={{
        background: "radial-gradient(closest-side, rgb(255 255 255 / 0.07), transparent)",
        transform: `translate(-50%, -33%) scale(${(scale ?? 100) / 100})`,
      }} />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background to-transparent" />
    </div>
  )
}
