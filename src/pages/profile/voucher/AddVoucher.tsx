import { useState } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { INIT_FIELD, PAGE_ROUTE_PATH } from "../../../../config";
import {
  Button,
  InputSelect,
  InputText,
  InputCurrency,
} from "../../../components/custom";
import {
  validateRequired,
  validateValue,
  type FormField,
} from "../../../utils/validation";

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
  code: FormField;
}

const MIN_AMOUNT = 1_000;
const MAX_AMOUNT = 100_000_000;
const MAX_VOUCHER_AMOUNT = 10_000;

const NUMERIC_FIELDS = ["discountPercent", "voucherAmount"];

const voucherTypeOptions = [
  { label: "Discount Amount (Rp)", value: "fixed" },
  { label: "Discount Percentage (%)", value: "percent" },
];

function getTodayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

function AddVoucher() {
  const navigate = useNavigate();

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
    code: { ...INIT_FIELD.inputText },
  });

  const [isLoading, setIsLoading] = useState(false);

  const voucherType = form.type.value as VoucherType | "";

  const handleChangeForm = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    if (NUMERIC_FIELDS.includes(name) && !/^\d*$/.test(value)) {
      return;
    }

    const nextValue =
      name === "code" ? value.toUpperCase().replace(/\s/g, "") : value;

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof AddVoucherForm],
        value: nextValue,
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

    // The other fields only show up once a voucher type is chosen.
    if (!newForm.type.statusErr) {
      newForm.minPayment = validateRequired(newForm.minPayment);
      if (!newForm.minPayment.statusErr) {
        newForm.minPayment = validateValue(newForm.minPayment, {
          min: MIN_AMOUNT,
          max: MAX_AMOUNT,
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
            min: MIN_AMOUNT,
            max: MAX_AMOUNT,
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
            message: "Discount amount can't be more than the minimum payment",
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
            min: MIN_AMOUNT,
            max: MAX_AMOUNT,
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
          max: MAX_VOUCHER_AMOUNT,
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
          message: "Start date can't be in the past",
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
          message: "End date can't be before the start date",
        };
      }
      if (newForm.endDate.statusErr) {
        isValid = false;
      }

      newForm.code = validateRequired(newForm.code);
      if (
        !newForm.code.statusErr &&
        !/^[A-Z0-9]{4,20}$/.test(newForm.code.value)
      ) {
        newForm.code = {
          ...newForm.code,
          statusErr: true,
          message: "Code must be 4-20 characters (letters and numbers only)",
        };
      }
      if (newForm.code.statusErr) {
        isValid = false;
      }
    }

    setForm(newForm);
    return { isValid, form: newForm };
  };

  const handleSubmit = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    try {
      setIsLoading(true);

      const base = {
        name: validatedForm.name.value.trim(),
        minPayment: Number(validatedForm.minPayment.value),
        voucherAmount: Number(validatedForm.voucherAmount.value),
        startDate: validatedForm.startDate.value,
        endDate: validatedForm.endDate.value,
        code: validatedForm.code.value,
      };

      const payload =
        voucherType === "fixed"
          ? {
              ...base,
              type: "fixed" as const,
              discountAmount: Number(validatedForm.discountAmount.value),
            }
          : {
              ...base,
              type: "percent" as const,
              discountPercent: Number(validatedForm.discountPercent.value),
              maxDiscount: Number(validatedForm.maxDiscount.value),
            };

      console.log("Add voucher payload:", payload);

      // TODO:
      // API Add Voucher akan ditambahkan di sini.
      // Pastikan backend juga mengecek kode voucher harus unik.

      navigate(PAGE_ROUTE_PATH.PROFILE.MANAGE_VOUCHER);
    } catch (error) {
      console.error("Add voucher failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.PROFILE.MANAGE_VOUCHER);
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
          maxLength={60}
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
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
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
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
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
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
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
              maxLength={5}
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

            <InputText
              name="code"
              label="Voucher Code"
              value={form.code.value}
              error={form.code.statusErr}
              errorMessage={form.code.message}
              onChange={handleChangeForm}
              maxLength={20}
              mandatory
            />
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
