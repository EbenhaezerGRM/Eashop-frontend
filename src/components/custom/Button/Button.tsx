import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "bold" | "outline" | "text";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

function Button({
  children,
  variant = "primary",
  fullWidth = false,
  className = "",
  ...props
}: ButtonProps) {
  const baseClass =
    "inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";

  const variantClass = {
    primary: "bg-button text-primary-text hover:bg-button-hover",

    bold: "bg-primary-text text-white hover:bg-primary-text/90",

    outline:
      "border border-button bg-background text-primary-text hover:bg-button-hover",

    text: "bg-transparent text-primary-text hover:bg-button-hover",
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button
      type="button"
      className={`${baseClass} ${variantClass[variant]} ${widthClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
