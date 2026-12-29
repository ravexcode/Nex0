import { forwardRef } from "react";

interface Props {
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  title: string;
  children: React.ReactNode;
  disponible: boolean;
  submitText: string;
}

const AuthForm = forwardRef<HTMLFormElement, Props>((props, ref) => {
  return (
    <form
    className="z-2 flex w-full max-w-120 flex-col items-center justify-start overflow-hidden px-6 py-3 text-text"
    onSubmit={props.onSubmit}
    ref={ref}>
      <h1
      className="text-3xl font-semibold tracking-tight text-text">
        {props.title}
      </h1>

      <span className="h-5" />
      {props.children}

      <span className="h-8" />

      <button
      type="submit"
      className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md bg-stone-100 py-2 text-sm font-medium text-background transition-[background-color,opacity] duration-150 hover:bg-white disabled:cursor-wait disabled:opacity-60"
      disabled={props.disponible ? true : false}
      aria-busy={props.disponible || undefined}>
        {props.disponible && (
          <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-background/30 border-t-[#010101]" aria-hidden />
        )}
        {props.submitText}
      </button>
    </form>
  )
});

AuthForm.displayName = "AuthForm";

export default AuthForm;
