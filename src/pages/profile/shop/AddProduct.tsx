import { useState } from "react";
import { useNavigate } from "react-router";
import { INIT_FIELD } from "../../../../config";
import { PAGE_ROUTE_PATH } from "../../../../config";
import { Button, InputSelect, InputText } from "../../../components/custom";
import { validateRequired, type FormField } from "../../../utils/validation";

interface AddProductForm {
  title: FormField;
  description: FormField;
  quantity: FormField;
  price: FormField;
  category: FormField;
}

const categoryOptions = [
  { label: "Fashion", value: "fashion" },
  { label: "Accessories", value: "accessories" },
  { label: "Healthcare", value: "healthcare" },
  { label: "Electronic", value: "electronic" },
  { label: "Other", value: "other" },
];

function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState<AddProductForm>({
    title: { ...INIT_FIELD.inputText },
    description: { ...INIT_FIELD.inputText },
    quantity: { ...INIT_FIELD.inputText },
    price: { ...INIT_FIELD.inputText },
    category: { ...INIT_FIELD.inputText },
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChangeForm = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof AddProductForm],
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.title = validateRequired(newForm.title);
    if (newForm.title.statusErr) isValid = false;

    newForm.description = validateRequired(newForm.description);
    if (newForm.description.statusErr) isValid = false;

    newForm.quantity = validateRequired(newForm.quantity);

    if (
      !newForm.quantity.statusErr &&
      (!Number.isInteger(Number(newForm.quantity.value)) ||
        Number(newForm.quantity.value) < 1)
    ) {
      newForm.quantity = {
        ...newForm.quantity,
        statusErr: true,
        message: "Quantity must be a whole number of at least 1",
      };
    }

    if (newForm.quantity.statusErr) isValid = false;

    newForm.price = validateRequired(newForm.price);

    if (!newForm.price.statusErr && Number(newForm.price.value) <= 0) {
      newForm.price = {
        ...newForm.price,
        statusErr: true,
        message: "Price must be greater than 0",
      };
    }

    if (newForm.price.statusErr) isValid = false;

    newForm.category = validateRequired(newForm.category);
    if (newForm.category.statusErr) isValid = false;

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

      const payload = {
        title: validatedForm.title.value.trim(),
        description: validatedForm.description.value.trim(),
        quantity: Number(validatedForm.quantity.value),
        price: Number(validatedForm.price.value),
        category: validatedForm.category.value,
      };

      console.log("Add product payload:", payload);

      navigate(PAGE_ROUTE_PATH.SHOP_PRODUCT);
    } catch (error) {
      console.error("Add product failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.SHOP_PRODUCT);
  };

  return (
    <div className="mx-auto w-[calc(100%-32px)] max-w-xl py-10">
      <h1 className="mt-4 text-2xl font-bold text-primary-text">
        Add New Product
      </h1>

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
          maxLength={500}
          mandatory
        />

        <InputText
          name="quantity"
          label="Quantity"
          value={form.quantity.value}
          error={form.quantity.statusErr}
          errorMessage={form.quantity.message}
          onChange={handleChangeForm}
          min={1}
          type="number"
          mandatory
        />

        <InputText
          name="price"
          label="Price"
          value={form.price.value}
          error={form.price.statusErr}
          errorMessage={form.price.message}
          onChange={handleChangeForm}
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

        <Button
          variant="bold"
          fullWidth
          disabled={isLoading}
          onClick={handleSubmit}
        >
          {isLoading ? "Saving..." : "Add Product"}
        </Button>

        <Button variant="primary" fullWidth onClick={onClickCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export default AddProduct;
