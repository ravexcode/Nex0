"use client";

import { useId } from "react";

interface CreatorInputProps {
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void,
  value: string,
  label: string,
  placeholder?: string,
  required?: boolean,
  type?: "text" | "textarea" | "email" | "url",
  bgColor?: string;
  disabled?: boolean;
}

const fieldClass =
  "mb-3 w-full rounded-md border border-border bg-surface-hover px-3 py-2 text-base text-text placeholder:text-text-tertiary transition-[border-color] duration-150 hover:border-border-hover focus-visible:border-main disabled:opacity-60 md:text-sm";

export default function CreatorInput(props: CreatorInputProps) {
  const id = useId();

  return (
    <>
      <label
      htmlFor={id}
      className="mb-2 w-full select-none text-start text-sm text-text-secondary">
        {props.label} {
          props.required && <span className="text-red-600">*</span>
        }
      </label>
      {
        props.type === "textarea" ? (
          <textarea
          id={id}
          required={props.required}
          placeholder={props.placeholder}
          value={props.value}
          name={props.placeholder?.trim()}
          disabled={props.disabled}
          className={fieldClass + " h-30 max-h-80 min-h-20 " + ( props.bgColor ?? "" )}
          onChange={(e) => {
            props.onChange(e);
          }}/>
        ) : (
          <input
          id={id}
          required={props.required}
          type={props.type || "text"}
          placeholder={props.placeholder}
          value={props.value}
          name={props.placeholder?.trim()}
          disabled={props.disabled}
          autoComplete={props.type === "email" ? "email" : "off"}
          spellCheck={props.type === "email" ? false : undefined}
          className={fieldClass + " " + ( props.bgColor ?? "" )}
          onChange={(e) => {
            props.onChange(e);
          }}/>
        )
      }
    </>
  )
}
