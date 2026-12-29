import Link from "next/link";

export default function ViewDashboard(
  { children } : { children: React.ReactNode }
) {
  return (
    <section
    className="w-full min-w-0 h-full z-2 animate-fade-in animate-duration-300">
      <p
      className="flex w-full flex-col gap-1 text-start text-xl font-semibold tracking-tight text-text sm:text-3xl">
        Welcome to NexZero <br />
        <span
        className="text-sm font-normal tracking-normal text-text-secondary sm:text-base">
          Your projects will show up here
        </span>
      </p>

      <div
      className="font-medium my-5 flex flex-wrap gap-2 justify-between items-center">
        <p>
          Projects
        </p>
        <Link
        href="/auth/signup"
        className="inline-flex min-h-9 items-center rounded-md bg-[#ededed] px-4 py-1.5 text-sm font-medium text-[#0a0a0a] transition-colors duration-150 hover:bg-white">
          Start creating
        </Link>
      </div>

      <div
      className="grid grid-cols-1 sm:grid-cols-2 z-2 gap-4 sm:gap-8">
        {children}
      </div>  
    </section>
  )
}