import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  mandatory?: boolean;
  error?: boolean;
  errorMessage?: string;
  options: DropdownOption[];
  placeholder?: string;
}

function InputSelect({
  id,
  name,
  label,
  mandatory = false,
  error = false,
  errorMessage = "",
  options,
  placeholder = "Select an option",
  className = "",
  ...props
}: DropdownProps) {
  const selectId = id ?? name;
  const errorId = selectId ? `${selectId}-error` : undefined;
  const isEmpty = !props.value;

  return (
    <div className="w-full">
      {label && selectId && (
        <label
          htmlFor={selectId}
          className="mb-1 block text-sm font-medium text-primary-text"
        >
          {label}
          {mandatory && <span className="ml-1 text-red-500">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          {...props}
          id={selectId}
          name={name}
          required={mandatory}
          aria-invalid={error || undefined}
          aria-describedby={error && errorMessage ? errorId : undefined}
          className={`
            w-full appearance-none rounded-lg border bg-background py-2 pl-3 pr-10
            text-sm outline-none transition
            ${isEmpty ? "text-primary-text/50" : "text-primary-text"}
            ${
              error
                ? "border-red-500 focus:border-red-500"
                : "border-gray-300 focus:border-primary-text"
            }
            disabled:cursor-not-allowed disabled:bg-gray-100
            ${className}
          `}
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-text/60" />
      </div>

      {error && errorMessage && errorId && (
        <p id={errorId} className="mt-1 text-sm text-red-500" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default InputSelect;
