import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
  width?: "sm" | "md" | "lg";
}

function Modal({ open, title, children, onClose, width = "md" }: ModalProps) {
  if (!open) {
    return null;
  }

  const widthClass = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 cursor-default bg-primary-text/30"
        onClick={onClose}
      />

      <div
        className={`relative z-10 w-full ${widthClass[width]} rounded-xl bg-background shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-button px-6 py-4">
          <h2 className="text-lg font-semibold text-primary-text">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-primary-text transition-colors hover:bg-accent"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
