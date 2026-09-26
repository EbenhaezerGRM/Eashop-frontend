import type { InputHTMLAttributes } from "react";

interface InputTextProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  mandatory?: boolean;
  error?: boolean;
  errorMessage?: string;
}

function InputText({
  label,
  mandatory = false,
  error = false,
  errorMessage = "",
  className = "",
  ...props
}: InputTextProps) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={props.name}
          className="mb-1 block text-sm font-medium text-primary-text"
        >
          {label}

          {mandatory && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <input
        {...props}
        className={`
          w-full rounded-lg border bg-background px-3 py-2
          text-sm text-primary-text outline-none transition
          ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-gray-300 focus:border-primary-text"
          }
          disabled:cursor-not-allowed disabled:bg-gray-100
          ${className}
        `}
      />

      {error && errorMessage && (
        <p className="mt-1 text-sm text-red-500">{errorMessage}</p>
      )}
    </div>
  );
}

export default InputText;
