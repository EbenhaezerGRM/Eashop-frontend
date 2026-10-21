import { AlertTriangle } from "lucide-react";

import { Button } from "../../custom";

interface ConfirmationModalProps {
  open: boolean;
  title?: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

function ConfirmationModal({
  open,
  title = "Confirmation",
  message,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6" />

          <h2 className="text-lg font-semibold">{title}</h2>
        </div>

        <p className="text-sm text-primary-text/80">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>
            No
          </Button>

          <Button onClick={onConfirm}>Yes</Button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
