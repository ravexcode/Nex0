import { IconEye, IconEyeClosed } from "@tabler/icons-react";
import { useId, useState } from "react";

const inputClasses = {
  container: "relative flex w-full flex-col items-start justify-center gap-1.5",
  label: "text-sm text-text-secondary",
  input: "min-h-11 w-full rounded-md border border-border bg-surface-hover px-3 py-2 text-base text-text placeholder:text-text-tertiary transition-[border-color,box-shadow] duration-150 hover:border-border-hover focus-visible:border-main md:text-sm"
}

export function Input(props : {
  title: string;
  name: string;
  type: string;
  guide: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  value: string | number;
}){
  const id = useId();
  const autoComplete =
    props.type === "email" ? "email" :
    props.name === "name" ? "name" :
    "on";

  return (
    <div
    className={inputClasses.container}>
      <label
      htmlFor={id}
      className={inputClasses.label}>
        {props.title}
      </label>
      <input
      id={id}
      onChange={(e) => props.onChange(e)}
      value={props.value}
      name={props.name}
      type={props.type}
      autoComplete={autoComplete}
      required
      spellCheck={props.type === "email" ? false : undefined}
      placeholder={props.guide}
      className={inputClasses.input}/>
    </div>
  )
}

export function PasswordInput(props : {
  title: string;
  name: string;
  // Sign-up fields: browsers offer to generate and save a new password.
  isNew?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  value: string;
}){
  const id = useId();
  const [ isShown, setIsShown ] = useState(false);

  return (
    <div
    className={inputClasses.container}>
      <label
      htmlFor={id}
      className={inputClasses.label}>
        {props.title}
      </label>

      <div
      className="relative flex w-full">
        <input
        id={id}
        name={props.name}
        type={isShown ? "text" : "password"}
        autoComplete={props.isNew || props.name === "confirm" ? "new-password" : "current-password"}
        required
        onChange={(e) => props.onChange(e)}
        value={props.value}
        placeholder="Enter a password…"
        minLength={8}
        className={inputClasses.input + " pr-12"}/>
        <button
        type="button"
        aria-label={isShown ? "Hide password" : "Show password"}
        aria-pressed={isShown}
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-text-secondary transition-colors duration-150 hover:bg-white/8 hover:text-text"
        onClick={() => {
          setIsShown(prev => prev === true ? false : true)
        }}>
          {
            isShown ? (
              <IconEye
              size={18}
              aria-hidden />
            ) : (
              <IconEyeClosed
              size={18}
              aria-hidden />
            )
          }
        </button>
      </div>
    </div>
  )
}
