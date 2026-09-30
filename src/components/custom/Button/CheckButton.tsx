import type { InputHTMLAttributes } from "react";
import { Check } from "lucide-react";

interface CheckButtonProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
}

function CheckButton({
  label,
  id,
  checked,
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
        checked={checked}
        className={`peer sr-only ${className}`}
        {...props}
      />

      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
          checked
            ? "border-primary-text bg-primary-text"
            : "border-button bg-background"
        }`}
      >
        {checked && (
          <Check strokeWidth={3} className="h-3.5 w-3.5 text-background" />
        )}
      </span>

      {label && (
        <span className="text-sm font-normal text-primary-text">{label}</span>
      )}
    </label>
  );
}

export default CheckButton;
