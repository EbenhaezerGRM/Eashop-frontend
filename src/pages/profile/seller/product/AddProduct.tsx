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
  CATEGORY,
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
import { useApi } from "../../../../api/useApi";
import { useModal } from "../../../../contexts/ModalContext";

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

const categoryOptions = CATEGORY.map((item) => ({
  label: item,
  value: item,
}));

function AddProduct() {
  const navigate = useNavigate();
  const { request } = useApi();
  const { handleOpenModalAlert } = useModal();
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState<AddProductForm>({
    title: { ...INIT_FIELD.inputText },
    description: { ...INIT_FIELD.inputText },
    quantity: { ...INIT_FIELD.inputText },
    price: { ...INIT_FIELD.inputText },
    category: { ...INIT_FIELD.inputText },
  });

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
  };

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
  };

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
        min: DEFAULT_VALUE.ADD_PRODUCT.MIN_PRODUCT_AMOUNT,
        max: DEFAULT_VALUE.ADD_PRODUCT.MAX_PRODUCT_AMOUNT,
        type: "number",
      });
    }

    if (newForm.quantity.statusErr) {
      isValid = false;
    }

    newForm.price = validateRequired(newForm.price);
    if (!newForm.price.statusErr) {
      newForm.price = validateValue(newForm.price, {
        min: DEFAULT_VALUE.ADD_PRODUCT.MIN_PRICE,
        max: DEFAULT_VALUE.ADD_PRODUCT.MAX_PRICE,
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

  //Add product
  const handleSubmit = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    try {
      setIsLoading(true);

      const payload: CreateProductPayload = {
        name: validatedForm.title.value.trim(),
        description: validatedForm.description.value.trim(),
        price: Number(String(validatedForm.price.value).replace(/[^\d]/g, "")),
        category: validatedForm.category.value,
        stock: Number(validatedForm.quantity.value),
      };

      const response = await request({
        method: "POST",
        endpoint: API_ACTION.SELLER.ADD_SELLER_PRODUCT,
        payload,
        showModal: false,
      });

      if (response?.success) {
        handleOpenModalAlert({
          title: MODAL_TITLE.SUCCESS,
          message: MESSAGE.ADD_PRODUCT_SUCCESS,
        });

        navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT);
      } else {
        handleOpenModalAlert({
          title: MODAL_TITLE.FAILED,
          message: MESSAGE.ADD_PRODUCT_FAILED,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onClickCancel = () => {
    navigate(PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT);
  };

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
          maxLength={30}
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
          min={DEFAULT_VALUE.ADD_PRODUCT.MIN_PRICE}
          max={DEFAULT_VALUE.ADD_PRODUCT.MAX_PRICE}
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
