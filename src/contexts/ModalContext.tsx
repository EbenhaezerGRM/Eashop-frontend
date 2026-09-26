import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { AlertModal } from "../components/custom";
import ConfirmationModal from "../components/custom/Modal/ConfirmationModal";

interface AlertModalState {
  open: boolean;
  title: string;
  message: string;
}

interface ConfirmationModalState {
  open: boolean;
  title: string;
  message: string;
  onConfirm?: () => void | Promise<void>;
}

interface OpenAlertParams {
  title?: string;
  message: string;
}

interface OpenConfirmParams {
  title?: string;
  message: string;
  onConfirm: () => void | Promise<void>;
}

interface ModalContextValue {
  handleOpenModalAlert: (params: OpenAlertParams) => void;
  handleCloseModalAlert: () => void;

  handleOpenModalConfirm: (params: OpenConfirmParams) => void;
  handleCloseModalConfirm: () => void;
}

export const ModalContext = createContext<ModalContextValue | undefined>(
  undefined,
);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [alertModal, setAlertModal] = useState<AlertModalState>({
    open: false,
    title: "Information",
    message: "",
  });

  const [confirmationModal, setConfirmationModal] =
    useState<ConfirmationModalState>({
      open: false,
      title: "Confirmation",
      message: "",
      onConfirm: undefined,
    });

  const handleOpenModalAlert = useCallback(
    ({ title = "Information", message }: OpenAlertParams) => {
      setAlertModal({
        open: true,
        title,
        message,
      });
    },
    [],
  );

  const handleCloseModalAlert = useCallback(() => {
    setAlertModal((prev) => ({
      ...prev,
      open: false,
    }));
  }, []);

  const handleOpenModalConfirm = useCallback(
    ({ title = "Confirmation", message, onConfirm }: OpenConfirmParams) => {
      setConfirmationModal({
        open: true,
        title,
        message,
        onConfirm,
      });
    },
    [],
  );

  const handleCloseModalConfirm = useCallback(() => {
    setConfirmationModal({
      open: false,
      title: "Confirmation",
      message: "",
      onConfirm: undefined,
    });
  }, []);

  const handleConfirm = async () => {
    if (!confirmationModal.onConfirm) {
      return;
    }

    await confirmationModal.onConfirm();
  };

  return (
    <ModalContext.Provider
      value={{
        handleOpenModalAlert,
        handleCloseModalAlert,
        handleOpenModalConfirm,
        handleCloseModalConfirm,
      }}
    >
      {children}

      <AlertModal
        open={alertModal.open}
        title={alertModal.title}
        message={alertModal.message}
        onClose={handleCloseModalAlert}
      />

      <ConfirmationModal
        open={confirmationModal.open}
        title={confirmationModal.title}
        message={confirmationModal.message}
        onConfirm={handleConfirm}
        onCancel={handleCloseModalConfirm}
      />
    </ModalContext.Provider>
  );
}

export const useModal = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("useModal must be used inside ModalProvider");
  }

  return context;
};
