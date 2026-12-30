import Link from "next/link";
import Image from "next/image";

// Centered single-column frame shared by sign in and sign up.
export default function AuthShell(props: {
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main
    id="content"
    className="relative flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="flex w-full max-w-sm flex-col">
        <Link
        href="/"
        aria-label="Ravexzero home"
        className="mb-8 flex h-10 w-10 items-center justify-center self-center rounded-lg border border-border bg-surface transition-colors duration-150 hover:border-border-hover">
          <Image src="/logos/logo.svg" alt="" width={20} height={20} className="h-5 w-5" preload />
        </Link>

        <h1 className="text-center text-xl font-semibold tracking-tight text-text">
          {props.title}
        </h1>
        <p className="mt-1.5 text-center text-sm text-text-tertiary">
          {props.subtitle}
        </p>

        <div className="mt-8 flex flex-col gap-4">
          {props.children}
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-text-tertiary">
          {props.footer}
        </p>
      </div>
    </main>
  );
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3" role="separator">
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs text-text-tertiary">or</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
