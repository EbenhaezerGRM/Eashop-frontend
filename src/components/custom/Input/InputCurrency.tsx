import type { ComponentProps } from "react";
import { NumericFormat } from "react-number-format";

type NumericFormatProps = ComponentProps<typeof NumericFormat>;

interface InputCurrencyProps extends Omit<
  NumericFormatProps,
  | "value"
  | "defaultValue"
  | "onChange"
  | "onValueChange"
  | "type"
  | "min"
  | "max"
> {
  label?: string;
  mandatory?: boolean;
  error?: boolean;
  errorMessage?: string;
  value: string;
  onValueChange: (value: string) => void;
  min?: number;
  max?: number;
}

function InputCurrency({
  id,
  label,
  mandatory = false,
  error = false,
  errorMessage = "",
  className = "",
  value,
  onValueChange,
  name,
  min,
  max,
  ...props
}: InputCurrencyProps) {
  const inputId = id ?? name;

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

      <NumericFormat
        {...props}
        id={inputId}
        name={name}
        value={value}
        valueIsNumericString
        prefix="Rp "
        thousandSeparator="."
        decimalSeparator=","
        decimalScale={0}
        allowNegative={false}
        inputMode="numeric"
        aria-invalid={error || undefined}
        aria-describedby={
          error && errorMessage && inputId ? `${inputId}-error` : undefined
        }
        isAllowed={(values) => {
          const numericValue = values.floatValue;

          if (numericValue === undefined) {
            return true;
          }

          if (max !== undefined && numericValue > max) {
            return false;
          }

          return true;
        }}
        onValueChange={(values) => {
          onValueChange(values.value);
        }}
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

      {error && errorMessage && inputId && (
        <p
          id={`${inputId}-error`}
          className="mt-1 text-sm text-red-500"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default InputCurrency;
