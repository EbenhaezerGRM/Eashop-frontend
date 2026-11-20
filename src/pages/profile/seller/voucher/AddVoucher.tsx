import { useState } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router";
import {
  API_ACTION,
  INIT_FIELD,
  MESSAGE,
  MODAL_TITLE,
  PAGE_ROUTE_PATH,
  DEFAULT_VALUE,
} from "../../../../../config";
import {
  Button,
  InputSelect,
  InputText,
  InputCurrency,
} from "../../../../components/custom";
import {
  validateRequired,
  validateValue,
  type FormField,
} from "../../../../utils/validation";
import { getTodayString } from "../../../../utils/helper";
import { useApi } from "../../../../api/useApi";
import { useAuth } from "../../../../contexts/AuthContext";
import { useModal } from "../../../../contexts/ModalContext";

type VoucherType = "fixed" | "percent";

interface AddVoucherForm {
  name: FormField;
  type: FormField;
  minPayment: FormField;
  discountAmount: FormField;
  discountPercent: FormField;
  maxDiscount: FormField;
  voucherAmount: FormField;
  startDate: FormField;
  endDate: FormField;
}

const voucherTypeOptions = [
  {
    label: "Discount Amount (Rp)",
    value: "fixed",
  },
  {
    label: "Discount Percentage (%)",
    value: "percent",
  },
];

function AddVoucher() {
  const { user } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const { handleOpenModalAlert } = useModal();

  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState<AddVoucherForm>({
    name: { ...INIT_FIELD.inputText },
    type: { ...INIT_FIELD.inputText },
    minPayment: { ...INIT_FIELD.inputText },
    discountAmount: { ...INIT_FIELD.inputText },
    discountPercent: { ...INIT_FIELD.inputText },
    maxDiscount: { ...INIT_FIELD.inputText },
    voucherAmount: { ...INIT_FIELD.inputText },
    startDate: { ...INIT_FIELD.inputText },
    endDate: { ...INIT_FIELD.inputText },
  });

  const voucherType = form.type.value as VoucherType | "";

  const handleChangeForm = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    const NUMERIC_FIELDS = ["discountPercent", "voucherAmount"];
    if (NUMERIC_FIELDS.includes(name) && !/^\d*$/.test(value)) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof AddVoucherForm],
        value: value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const handleCurrencyChange = (
    name: "minPayment" | "discountAmount" | "maxDiscount",
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name],
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.name = validateRequired(newForm.name);
    if (newForm.name.statusErr) {
      isValid = false;
    }

    newForm.type = validateRequired(newForm.type);
    if (newForm.type.statusErr) {
      isValid = false;
    }

    if (!newForm.type.statusErr) {
      newForm.minPayment = validateRequired(newForm.minPayment);
      if (!newForm.minPayment.statusErr) {
        newForm.minPayment = validateValue(newForm.minPayment, {
          min: DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT,
          max: DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT,
          type: "price",
        });
      }
      if (newForm.minPayment.statusErr) {
        isValid = false;
      }

      if (voucherType === "fixed") {
        newForm.discountAmount = validateRequired(newForm.discountAmount);
        if (!newForm.discountAmount.statusErr) {
          newForm.discountAmount = validateValue(newForm.discountAmount, {
            min: DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT,
            max: DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT,
            type: "price",
          });
        }

        if (
          !newForm.discountAmount.statusErr &&
          !newForm.minPayment.statusErr &&
          Number(newForm.discountAmount.value) >
            Number(newForm.minPayment.value)
        ) {
          newForm.discountAmount = {
            ...newForm.discountAmount,
            statusErr: true,
            message: MESSAGE.ADD_VOUCHER_MAX_PRICE,
          };
        }

        if (newForm.discountAmount.statusErr) {
          isValid = false;
        }
      }

      if (voucherType === "percent") {
        newForm.discountPercent = validateRequired(newForm.discountPercent);
        if (!newForm.discountPercent.statusErr) {
          newForm.discountPercent = validateValue(newForm.discountPercent, {
            min: 1,
            max: 100,
            type: "number",
          });
        }

        if (newForm.discountPercent.statusErr) {
          isValid = false;
        }

        newForm.maxDiscount = validateRequired(newForm.maxDiscount);
        if (!newForm.maxDiscount.statusErr) {
          newForm.maxDiscount = validateValue(newForm.maxDiscount, {
            min: DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT,
            max: DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT,
            type: "price",
          });
        }

        if (newForm.maxDiscount.statusErr) {
          isValid = false;
        }
      }

      newForm.voucherAmount = validateRequired(newForm.voucherAmount);
      if (!newForm.voucherAmount.statusErr) {
        newForm.voucherAmount = validateValue(newForm.voucherAmount, {
          min: 1,
          max: DEFAULT_VALUE.ADD_VOUCHER.MAX_VOUCHER_AMOUNT,
          type: "number",
        });
      }

      if (newForm.voucherAmount.statusErr) {
        isValid = false;
      }

      newForm.startDate = validateRequired(newForm.startDate);
      if (
        !newForm.startDate.statusErr &&
        newForm.startDate.value < getTodayString()
      ) {
        newForm.startDate = {
          ...newForm.startDate,
          statusErr: true,
          message: MESSAGE.START_DATE_IN_THE_PAST,
        };
      }

      if (newForm.startDate.statusErr) {
        isValid = false;
      }

      newForm.endDate = validateRequired(newForm.endDate);
      if (
        !newForm.endDate.statusErr &&
        !newForm.startDate.statusErr &&
        newForm.endDate.value < newForm.startDate.value
      ) {
        newForm.endDate = {
          ...newForm.endDate,
          statusErr: true,
          message: MESSAGE.END_DATE_BEFORE_START_DATE,
        };
      }

      if (newForm.endDate.statusErr) {
        isValid = false;
      }
    }

    setForm(newForm);
    return { isValid, form: newForm };
  };

  //Add Voucher
  const handleSubmit = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    try {
      setIsLoading(true);

      const startDate = new Date(`${validatedForm.startDate.value}T00:00:00`);
      const endDate = new Date(`${validatedForm.endDate.value}T23:59:59.999`);

      const payload = {
        name: validatedForm.name.value.trim(),
        source: "SELLER",
        sellerId: user?.sellerId,
        voucherType: "DISCOUNT",
        stock: Number(validatedForm.voucherAmount.value),
        discountType: voucherType === "fixed" ? "FIXED" : "PERCENTAGE",
        discountValue:
          voucherType === "fixed"
            ? Number(validatedForm.discountAmount.value)
            : Number(validatedForm.discountPercent.value),
        minimumPurchase: Number(validatedForm.minPayment.value),
        maximumDiscount:
          voucherType === "percent"
            ? Number(validatedForm.maxDiscount.value)
            : null,
        isStackable: true,
        startsAt: startDate.toISOString(),
        endsAt: endDate.toISOString(),
      };

      const response = await request({
        method: "POST",
        endpoint: API_ACTION.SELLER.ADD_SELLER_VOUCHER,
        payload,
        showModal: false,
      });

      if (response?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.SUCCESS,
          message: MESSAGE.ADD_VOUCHER_SUCCESS,
        });

        navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.ADD_VOUCHER_FAILED,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER);
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-xl py-10">
      <h1 className="mt-4 text-2xl font-bold text-primary-text">Add Voucher</h1>

      <div className="mt-6 space-y-5">
        <InputText
          name="name"
          label="Voucher Name"
          value={form.name.value}
          error={form.name.statusErr}
          errorMessage={form.name.message}
          onChange={handleChangeForm}
          maxLength={10}
          mandatory
        />
        <InputSelect
          name="type"
          label="Voucher Type"
          placeholder="Select voucher type"
          options={voucherTypeOptions}
          value={form.type.value}
          error={form.type.statusErr}
          errorMessage={form.type.message}
          onChange={handleChangeForm}
          mandatory
        />

        {voucherType && (
          <>
            <InputCurrency
              name="minPayment"
              label="Minimum Payment"
              value={form.minPayment.value}
              onValueChange={(value) =>
                handleCurrencyChange("minPayment", value)
              }
              min={DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT}
              max={DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT}
              error={form.minPayment.statusErr}
              errorMessage={form.minPayment.message}
              mandatory
            />

            {voucherType === "fixed" && (
              <InputCurrency
                name="discountAmount"
                label="Discount Amount"
                value={form.discountAmount.value}
                onValueChange={(value) =>
                  handleCurrencyChange("discountAmount", value)
                }
                min={DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT}
                max={DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT}
                error={form.discountAmount.statusErr}
                errorMessage={form.discountAmount.message}
                mandatory
              />
            )}

            {voucherType === "percent" && (
              <>
                <InputText
                  name="discountPercent"
                  label="Discount Percent (%)"
                  value={form.discountPercent.value}
                  error={form.discountPercent.statusErr}
                  errorMessage={form.discountPercent.message}
                  onChange={handleChangeForm}
                  maxLength={3}
                  mandatory
                />
                <InputCurrency
                  name="maxDiscount"
                  label="Maximum Discount"
                  value={form.maxDiscount.value}
                  onValueChange={(value) =>
                    handleCurrencyChange("maxDiscount", value)
                  }
                  min={DEFAULT_VALUE.ADD_VOUCHER.MIN_AMOUNT}
                  max={DEFAULT_VALUE.ADD_VOUCHER.MAX_AMOUNT}
                  error={form.maxDiscount.statusErr}
                  errorMessage={form.maxDiscount.message}
                  mandatory
                />
              </>
            )}

            <InputText
              name="voucherAmount"
              label="Voucher Amount"
              value={form.voucherAmount.value}
              error={form.voucherAmount.statusErr}
              errorMessage={form.voucherAmount.message}
              onChange={handleChangeForm}
              maxLength={4}
              mandatory
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InputText
                name="startDate"
                label="Start Date"
                type="date"
                min={getTodayString()}
                value={form.startDate.value}
                error={form.startDate.statusErr}
                errorMessage={form.startDate.message}
                onChange={handleChangeForm}
                mandatory
              />
              <InputText
                name="endDate"
                label="End Date"
                type="date"
                min={form.startDate.value || getTodayString()}
                value={form.endDate.value}
                error={form.endDate.statusErr}
                errorMessage={form.endDate.message}
                onChange={handleChangeForm}
                mandatory
              />
            </div>
          </>
        )}

        <Button
          variant="bold"
          fullWidth
          disabled={isLoading}
          onClick={handleSubmit}
        >
          {isLoading ? "Saving..." : "Add Voucher"}
        </Button>

        <Button variant="primary" fullWidth onClick={onClickCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default AddVoucher;
