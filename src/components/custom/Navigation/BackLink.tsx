import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";

interface BackLinkProps {
  to: string;
  label?: string;
  className?: string;
}

export function BackLink({
  to,
  label = "Back",
  className = "",
}: BackLinkProps) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-1.5 text-sm text-primary-text/70 transition-colors hover:text-primary-text ${className}`}
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
