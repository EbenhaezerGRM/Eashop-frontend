import type { InputHTMLAttributes } from "react";

type DateTimeType = "date" | "time" | "datetime-local";

interface InputDateTimeProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "min" | "max"
> {
  label?: string;
  mandatory?: boolean;
  error?: boolean;
  errorMessage?: string;
  type?: DateTimeType;
  minDate?: string;
  maxDate?: string;
}

function InputDateTime({
  label,
  mandatory = false,
  error = false,
  errorMessage = "",
  id,
  name,
  type = "datetime-local",
  className = "",
  minDate,
  maxDate,
  ...props
}: InputDateTimeProps) {
  const inputId = id ?? name;

  const getDefaultMin = () => {
    if (type === "datetime-local") return "1900-01-01T00:00";
    if (type === "date") return "1900-01-01";
    return undefined;
  };

  const getDefaultMax = () => {
    if (type === "datetime-local") return "2100-12-31T23:59";
    if (type === "date") return "2100-12-31";
    return undefined;
  };

  const errorId = inputId ? `${inputId}-error` : undefined;

  return (
    <div className="w-full">
      {label && inputId && (
        <label
          htmlFor={inputId}
          className="mb-1 block text-sm font-medium text-primary-text"
        >
          {label}
          {mandatory && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <input
        {...props}
        id={inputId}
        name={name}
        type={type}
        required={mandatory}
        min={minDate || getDefaultMin()}
        max={maxDate || getDefaultMax()}
        aria-invalid={error || undefined}
        aria-describedby={error && errorMessage ? errorId : undefined}
        className={`
          min-h-11 w-full rounded-lg border bg-background
          px-4 text-sm text-primary-text outline-none
          transition-colors
          ${
            error
              ? "border-red-500 focus:border-red-500"
              : "border-button focus:border-primary-text"
          }
          disabled:cursor-not-allowed
          disabled:bg-gray-100
          ${className}
        `}
      />

      {error && errorMessage && errorId && (
        <p id={errorId} className="mt-1 text-sm text-red-500" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default InputDateTime;
