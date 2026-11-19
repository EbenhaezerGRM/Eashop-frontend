import { useState } from "react";
import type { ChangeEvent } from "react";
import { useNavigate } from "react-router";

import { INIT_FIELD, PAGE_ROUTE_PATH } from "../../../../../config";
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

import { useApi } from "../../../../api/useApi";

interface AddProductForm {
  title: FormField;
  description: FormField;
  quantity: FormField;
  price: FormField;
  category: FormField;
}

interface CreateProductPayload {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
}

const MIN_PRICE = 1_000;
const MAX_PRICE = 100_000_000;

const categoryOptions = [
  { label: "Fashion", value: "Fashion" },
  { label: "Accessories", value: "Accessories" },
  { label: "Healthcare", value: "Healthcare" },
  { label: "Electronic", value: "Electronic" },
  { label: "Other", value: "Other" },
];

function AddProduct() {
  const navigate = useNavigate();
  const { request } = useApi();

  const [form, setForm] = useState<AddProductForm>({
    title: { ...INIT_FIELD.inputText },
    description: { ...INIT_FIELD.inputText },
    quantity: { ...INIT_FIELD.inputText },
    price: { ...INIT_FIELD.inputText },
    category: { ...INIT_FIELD.inputText },
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // =========================================================
  // Handle Form Change
  // =========================================================
  const handleChangeForm = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    if (name === "quantity" && !/^\d*$/.test(value)) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof AddProductForm],
        value,
        statusErr: false,
        message: "",
      },
    }));

    setErrorMessage("");
  };

  // =========================================================
  // Handle Price Change
  // =========================================================
  const handlePriceChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      price: {
        ...prev.price,
        value,
        statusErr: false,
        message: "",
      },
    }));

    setErrorMessage("");
  };

  // =========================================================
  // Validate Form
  // =========================================================
  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.title = validateRequired(newForm.title);

    if (newForm.title.statusErr) {
      isValid = false;
    }

    newForm.description = validateRequired(newForm.description);

    if (newForm.description.statusErr) {
      isValid = false;
    }

    newForm.quantity = validateRequired(newForm.quantity);

    if (!newForm.quantity.statusErr) {
      newForm.quantity = validateValue(newForm.quantity, {
        min: 1,
        max: 1000,
        type: "number",
      });
    }

    if (newForm.quantity.statusErr) {
      isValid = false;
    }

    newForm.price = validateRequired(newForm.price);

    if (!newForm.price.statusErr) {
      newForm.price = validateValue(newForm.price, {
        min: MIN_PRICE,
        max: MAX_PRICE,
        type: "price",
      });
    }

    if (newForm.price.statusErr) {
      isValid = false;
    }

    newForm.category = validateRequired(newForm.category);

    if (newForm.category.statusErr) {
      isValid = false;
    }

    setForm(newForm);

    return {
      isValid,
      form: newForm,
    };
  };

  // =========================================================
  // Submit
  // =========================================================
  const handleSubmit = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const payload: CreateProductPayload = {
        name: validatedForm.title.value.trim(),
        description: validatedForm.description.value.trim(),
        price: Number(String(validatedForm.price.value).replace(/[^\d]/g, "")),
        category: validatedForm.category.value,
        stock: Number(validatedForm.quantity.value),
      };

      const response = await request({
        method: "POST",
        endpoint: "/products/create",
        payload,
      });

      if (response?.success) {
        navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT);
      } else {
        setErrorMessage(response?.message || "Failed to add product.");
      }
    } catch (error) {
      console.error("Add product failed:", error);
      setErrorMessage("Failed to add product. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // Cancel
  // =========================================================
  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT);
  };

  // =========================================================
  // Render
  // =========================================================
  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-xl py-10">
      <h1 className="mt-4 text-2xl font-bold text-primary-text">Add Product</h1>

      <div className="mt-6 space-y-5">
        <InputText
          name="title"
          label="Title"
          value={form.title.value}
          error={form.title.statusErr}
          errorMessage={form.title.message}
          onChange={handleChangeForm}
          maxLength={100}
          mandatory
        />

        <InputText
          name="description"
          label="Description"
          value={form.description.value}
          error={form.description.statusErr}
          errorMessage={form.description.message}
          onChange={handleChangeForm}
          maxLength={100}
          mandatory
        />

        <InputText
          name="quantity"
          label="Quantity"
          value={form.quantity.value}
          error={form.quantity.statusErr}
          errorMessage={form.quantity.message}
          onChange={handleChangeForm}
          maxLength={4}
          mandatory
        />

        <InputCurrency
          name="price"
          label="Price"
          value={form.price.value}
          onValueChange={handlePriceChange}
          min={MIN_PRICE}
          max={MAX_PRICE}
          error={form.price.statusErr}
          errorMessage={form.price.message}
          mandatory
        />

        <InputSelect
          name="category"
          label="Category"
          placeholder="Select a category"
          options={categoryOptions}
          value={form.category.value}
          error={form.category.statusErr}
          errorMessage={form.category.message}
          onChange={handleChangeForm}
          mandatory
        />

        {/* API Error */}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {errorMessage}
          </div>
        )}

        <Button
          variant="bold"
          fullWidth
          disabled={isLoading}
          onClick={handleSubmit}
        >
          {isLoading ? "Saving..." : "Add Product"}
        </Button>

        <Button
          variant="primary"
          fullWidth
          disabled={isLoading}
          onClick={onClickCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default AddProduct;
