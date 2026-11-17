import { LoaderCircle } from "lucide-react";

interface GlobalLoadingProps {
  open: boolean;
}

function GlobalLoading({ open }: GlobalLoadingProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
      <div className="flex min-w-36 flex-col items-center gap-3 rounded-2xl bg-background px-8 py-6 shadow-xl">
        <LoaderCircle size={36} className="animate-spin text-primary-text" />

        <p className="text-sm font-medium text-primary-text">Please wait...</p>
      </div>
    </div>
  );
}

export default GlobalLoading;
