import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useId, useState } from "react";

const inputClasses = {
  container: "relative flex w-full flex-col items-start justify-center gap-1.5",
  label: "text-sm font-medium text-text-secondary",
  input: "h-10 w-full rounded-md border border-border bg-background-secondary px-3 text-base text-text placeholder:text-text-tertiary transition-[border-color,box-shadow] duration-150 hover:border-border-hover focus-visible:border-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/10 md:text-sm"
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
        placeholder={props.isNew ? "At least 8 characters" : "••••••••"}
        minLength={8}
        className={inputClasses.input + " pr-12"}/>
        <button
        type="button"
        aria-label={isShown ? "Hide password" : "Show password"}
        aria-pressed={isShown}
        className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-text-tertiary transition-colors duration-150 hover:text-text"
        onClick={() => {
          setIsShown(prev => prev === true ? false : true)
        }}>
          {
            isShown ? (
              <EyeIcon
              size={16}
              aria-hidden />
            ) : (
              <EyeOffIcon
              size={16}
              aria-hidden />
            )
          }
        </button>
      </div>
    </div>
  )
}
