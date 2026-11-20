import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { InputText, Modal } from "../../components/custom";
import { API_ACTION, MESSAGE, MODAL_TITLE, INIT_FIELD } from "../../../config";
import { useApi } from "../../api/useApi";
import { useAuth } from "../../contexts/AuthContext";
import {
  validateRequired,
  validateLength,
  type FormField,
} from "../../utils/validation";
import { useModal } from "../../contexts/ModalContext";

interface SellerRegisterModalProps {
  open: boolean;
  onClose: () => void;
}

interface SellerRegisterForm {
  storeName: FormField;
  description: FormField;
}

const initialFormState: SellerRegisterForm = {
  storeName: { ...INIT_FIELD.inputText },
  description: { ...INIT_FIELD.inputText },
};

function SellerRegisterModal({ open, onClose }: SellerRegisterModalProps) {
  const { request } = useApi();
  const { handleSetUser } = useAuth();
  const { handleOpenModalAlert } = useModal();

  const [form, setForm] = useState<SellerRegisterForm>(initialFormState);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialFormState);
    }
  }, [open]);

  const handleClose = () => {
    if (isRegistering) return;
    onClose();
  };

  const handleChangeField = (
    field: keyof SellerRegisterForm,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: {
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.storeName = validateLength(validateRequired(newForm.storeName), {
      max: 30,
    });
    if (newForm.storeName.statusErr) {
      isValid = false;
    }

    newForm.description = validateLength(
      validateRequired(newForm.description),
      { max: 100 },
    );
    if (newForm.description.statusErr) {
      isValid = false;
    }

    setForm(newForm);

    return {
      isValid,
      form: newForm,
    };
  };

  const handleRegisterSeller = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    setIsRegistering(true);

    try {
      const registerResponse = await request({
        method: "POST",
        endpoint: API_ACTION.SELLER.REGISTER,
        payload: {
          storeName: validatedForm.storeName.value.trim(),
          description: validatedForm.description.value.trim(),
        },
        showModal: false,
      });

      if (!registerResponse?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.REGISTER_FAILED,
          message: MESSAGE.REGISTER_FAILED,
        });
        return;
      }

      const userResponse = await request({
        method: "GET",
        endpoint: API_ACTION.AUTHENTICATION.GET_CURRENT_USER,
        payload: {},
        showModal: false,
      });

      if (
        userResponse?.success &&
        userResponse?.data?.sellerId != null &&
        userResponse?.data.sellerId !== 0
      ) {
        handleSetUser(userResponse.data);
        onClose();
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.RETREVE_DATA_FAILED,
        });
      }
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Create Seller Account"
      onClose={handleClose}
      width="sm"
    >
      <p className="text-sm text-primary-text/60">
        Create your store to start selling products on Eashop.
      </p>
      <div className="mt-5 space-y-4">
        <InputText
          name="storeName"
          label="Store Name"
          mandatory
          placeholder="Enter store name"
          value={form.storeName.value}
          onChange={(e) => handleChangeField("storeName", e.target.value)}
          disabled={isRegistering}
          maxLength={30}
          error={form.storeName.statusErr}
          errorMessage={form.storeName.message}
        />
        <InputText
          name="description"
          label="Description"
          mandatory
          placeholder="Describe your store"
          value={form.description.value}
          onChange={(e) => handleChangeField("description", e.target.value)}
          disabled={isRegistering}
          maxLength={100}
          error={form.description.statusErr}
          errorMessage={form.description.message}
        />
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={handleClose}
          disabled={isRegistering}
          className="rounded-xl border border-button/70 px-4 py-2.5 text-sm font-medium text-primary-text transition-colors hover:bg-button-hover disabled:opacity-50"
        >
          No
        </button>
        <button
          type="button"
          onClick={handleRegisterSeller}
          disabled={isRegistering}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary-text px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRegistering && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {isRegistering ? "Processing..." : "Yes"}
        </button>
      </div>
    </Modal>
  );
}

export default SellerRegisterModal;
