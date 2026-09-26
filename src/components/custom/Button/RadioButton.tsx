import type { InputHTMLAttributes } from "react";

interface RadioButtonProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
}

function RadioButton({
  label,
  id,
  className = "",
  ...props
}: RadioButtonProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex cursor-pointer items-center gap-3"
    >
      <input
        id={id}
        type="radio"
        className={`peer sr-only ${className}`}
        {...props}
      />

      <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-button peer-checked:border-primary-text">
        <span className="h-2.5 w-2.5 scale-0 rounded-full bg-primary-text transition-transform peer-checked:scale-100" />
      </span>

      <span className="text-sm font-normal text-primary-text">{label}</span>
    </label>
  );
}

export default RadioButton;
