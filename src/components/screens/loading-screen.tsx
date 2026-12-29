import Image from "next/image"

export default function LoadingScreen() {
  return (
    <div
    role="status"
    aria-live="polite"
    aria-label="Loading"
    className="fixed left-0 top-0 z-999 flex h-screen w-screen items-center justify-center bg-background">
      <Image
      src="/logos/white.svg"
      alt=""
      aria-hidden
      className="aspect-square w-10 animate-impulse-rotation-right animate-iteration-count-infinite"
      width={50}
      height={50}
      preload
      loading="eager"
      />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
