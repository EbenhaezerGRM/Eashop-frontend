import type { InputHTMLAttributes } from "react";

interface CheckButtonProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
}

function CheckButton({
  label,
  id,
  className = "",
  ...props
}: CheckButtonProps) {
  return (
    <label
      htmlFor={id}
      className="inline-flex cursor-pointer items-center gap-3"
    >
      <input
        id={id}
        type="checkbox"
        className={`peer sr-only ${className}`}
        {...props}
      />

      <span className="flex h-5 w-5 items-center justify-center rounded border-2 border-button bg-background transition-colors peer-checked:border-primary-text peer-checked:bg-primary-text">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="3"
          className="h-3.5 w-3.5 opacity-0 peer-checked:opacity-100"
        >
          <path d="M5 12.5L9.5 17L19 7.5" />
        </svg>
      </span>

      <span className="text-sm font-normal text-primary-text">{label}</span>
    </label>
  );
}

export default CheckButton;
