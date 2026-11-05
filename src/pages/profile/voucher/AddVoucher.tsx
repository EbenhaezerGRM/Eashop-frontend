import { useState } from "react";
import { useNavigate } from "react-router";
import { Button, InputSelect, InputText } from "../../../components/custom";
import { INIT_FIELD, PAGE_ROUTE_PATH } from "../../../../config";
import { validateRequired, type FormField } from "../../../utils/validation";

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

function setError(field: FormField, message: string): FormField {
  return { ...field, statusErr: true, message };
}

function validateNumber(
  field: FormField,
  options: { min: number; max?: number; integer?: boolean; label: string },
): FormField {
  const required = validateRequired(field);

  if (required.statusErr) return required;

  const value = Number(field.value);

  if (Number.isNaN(value)) {
    return setError(field, `${options.label} must be a number`);
  }

  if (options.integer && !Number.isInteger(value)) {
    return setError(field, `${options.label} must be a whole number`);
  }

  if (value < options.min) {
    return setError(
      field,
      `${options.label} must be at least ${options.min.toLocaleString("id-ID")}`,
    );
  }

  if (options.max !== undefined && value > options.max) {
    return setError(
      field,
      `${options.label} can't be more than ${options.max.toLocaleString("id-ID")}`,
    );
  }

  return field;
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
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name } = event.target;
    let { value } = event.target;

    if (name === "code") {
      value = value.toUpperCase().replace(/\s/g, "");
    }

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof AddVoucherForm],
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };

    // Voucher name & type
    newForm.name = validateRequired(newForm.name);
    newForm.type = validateRequired(newForm.type);

    // Common fields below only matter once a type is chosen.
    if (!newForm.type.statusErr) {
      newForm.minPayment = validateNumber(newForm.minPayment, {
        min: 0,
        label: "Minimum payment",
      });

      if (voucherType === "fixed") {
        newForm.discountAmount = validateNumber(newForm.discountAmount, {
          min: 1,
          label: "Discount amount",
        });

        if (
          !newForm.discountAmount.statusErr &&
          !newForm.minPayment.statusErr &&
          Number(newForm.minPayment.value) > 0 &&
          Number(newForm.discountAmount.value) >
            Number(newForm.minPayment.value)
        ) {
          newForm.discountAmount = setError(
            newForm.discountAmount,
            "Discount amount can't be more than the minimum payment",
          );
        }
      }

      if (voucherType === "percent") {
        newForm.discountPercent = validateNumber(newForm.discountPercent, {
          min: 1,
          max: 100,
          integer: true,
          label: "Discount percent",
        });

        newForm.maxDiscount = validateNumber(newForm.maxDiscount, {
          min: 1,
          label: "Maximum discount",
        });
      }

      newForm.voucherAmount = validateNumber(newForm.voucherAmount, {
        min: 1,
        integer: true,
        label: "Voucher amount",
      });

      // Dates
      newForm.startDate = validateRequired(newForm.startDate);
      newForm.endDate = validateRequired(newForm.endDate);

      if (
        !newForm.startDate.statusErr &&
        newForm.startDate.value < getTodayString()
      ) {
        newForm.startDate = setError(
          newForm.startDate,
          "Start date can't be in the past",
        );
      }

      if (
        !newForm.endDate.statusErr &&
        !newForm.startDate.statusErr &&
        newForm.endDate.value < newForm.startDate.value
      ) {
        newForm.endDate = setError(
          newForm.endDate,
          "End date can't be before the start date",
        );
      }

      // Code
      newForm.code = validateRequired(newForm.code);

      if (
        !newForm.code.statusErr &&
        !/^[A-Z0-9]{4,20}$/.test(newForm.code.value)
      ) {
        newForm.code = setError(
          newForm.code,
          "Code must be 4-20 characters (letters and numbers only)",
        );
      }
    }

    setForm(newForm);

    const visibleFields: (keyof AddVoucherForm)[] = ["name", "type"];

    if (!newForm.type.statusErr) {
      visibleFields.push("minPayment");

      if (voucherType === "fixed") visibleFields.push("discountAmount");

      if (voucherType === "percent") {
        visibleFields.push("discountPercent", "maxDiscount");
      }

      visibleFields.push("voucherAmount", "startDate", "endDate", "code");
    }

    const isValid = visibleFields.every((key) => !newForm[key].statusErr);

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

      navigate("/shop/vouchers");
    } catch (error) {
      console.error("Add voucher failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.MANAGE_VOUCHER);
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
            <InputText
              name="minPayment"
              label="Minimum Payment (Rp)"
              type="number"
              min={0}
              value={form.minPayment.value}
              error={form.minPayment.statusErr}
              errorMessage={form.minPayment.message}
              onChange={handleChangeForm}
              mandatory
            />

            {voucherType === "fixed" && (
              <InputText
                name="discountAmount"
                label="Discount Amount (Rp)"
                type="number"
                min={1}
                value={form.discountAmount.value}
                error={form.discountAmount.statusErr}
                errorMessage={form.discountAmount.message}
                onChange={handleChangeForm}
                mandatory
              />
            )}

            {voucherType === "percent" && (
              <>
                <InputText
                  name="discountPercent"
                  label="Discount Percent (%)"
                  type="number"
                  min={1}
                  max={100}
                  value={form.discountPercent.value}
                  error={form.discountPercent.statusErr}
                  errorMessage={form.discountPercent.message}
                  onChange={handleChangeForm}
                  mandatory
                />

                <InputText
                  name="maxDiscount"
                  label="Maximum Discount (Rp)"
                  type="number"
                  min={1}
                  value={form.maxDiscount.value}
                  error={form.maxDiscount.statusErr}
                  errorMessage={form.maxDiscount.message}
                  onChange={handleChangeForm}
                  mandatory
                />
              </>
            )}

            <InputText
              name="voucherAmount"
              label="Voucher Amount"
              type="number"
              min={1}
              value={form.voucherAmount.value}
              error={form.voucherAmount.statusErr}
              errorMessage={form.voucherAmount.message}
              onChange={handleChangeForm}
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
