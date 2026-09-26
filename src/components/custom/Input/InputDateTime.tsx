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
  type = "datetime-local",
  className = "",
  minDate,
  maxDate,
  ...props
}: InputDateTimeProps) {
  // Fungsi pembantu untuk mengatur default rentang tahun 1900 - 2100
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

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1 block text-sm font-medium text-primary-text"
        >
          {label}
          {mandatory && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <input
        id={id}
        type={type}
        required={mandatory}
        min={minDate || getDefaultMin()}
        max={maxDate || getDefaultMax()}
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
        {...props}
      />

      {error && errorMessage && (
        <span className="mt-1 block text-xs text-red-500">{errorMessage}</span>
      )}
    </div>
  );
}

export default InputDateTime;
