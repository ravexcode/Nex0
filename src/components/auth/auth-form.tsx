import { forwardRef } from "react";

interface Props {
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
  disponible: boolean;
  submitText: string;
}

// Fields plus the submit button. The page around it owns the heading.
const AuthForm = forwardRef<HTMLFormElement, Props>((props, ref) => {
  return (
    <form
    className="flex w-full flex-col gap-4 text-text"
    onSubmit={props.onSubmit}
    ref={ref}>
      {props.children}

      <button
      type="submit"
      className="mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-main text-sm font-medium text-on-main transition-[background-color,opacity] duration-150 hover:bg-main-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60"
      disabled={props.disponible ? true : false}
      aria-busy={props.disponible || undefined}>
        {props.disponible && (
          <span className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden />
        )}
        {props.submitText}
      </button>
    </form>
  )
});

AuthForm.displayName = "AuthForm";

export default AuthForm;
