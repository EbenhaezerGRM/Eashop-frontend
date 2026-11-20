import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  INIT_FIELD,
  API_ACTION,
  PAGE_ROUTE_PATH,
  MODAL_TITLE,
  MESSAGE,
  DEFAULT_VALUE,
} from "../../../config";
import { Button, InputText } from "../../components/custom";
import { useModal } from "../../hooks/useModal";
import { useApi } from "../../api/useApi";
import { lowPolyBg } from "../../assets";
import {
  validateEmail,
  validateLength,
  validateRequired,
  type FormField,
} from "../../utils/validation";

interface RegisterForm {
  fullName: FormField;
  phoneNumber: FormField;
  email: FormField;
  password: FormField;
  street: FormField;
  city: FormField;
  province: FormField;
  district: FormField;
  postalCode: FormField;
}

function Register() {
  const navigate = useNavigate();
  const { handleOpenModalAlert } = useModal();
  const { request } = useApi();

  const [form, setForm] = useState<RegisterForm>({
    fullName: { ...INIT_FIELD.inputText },
    phoneNumber: { ...INIT_FIELD.inputText },
    email: { ...INIT_FIELD.inputText },
    password: { ...INIT_FIELD.inputText },
    street: { ...INIT_FIELD.inputText },
    city: { ...INIT_FIELD.inputText },
    province: { ...INIT_FIELD.inputText },
    district: { ...INIT_FIELD.inputText },
    postalCode: { ...INIT_FIELD.inputText },
  });

  const handleChangeForm = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    if (
      (name === "phoneNumber" || name === "postalCode") &&
      !/^\d*$/.test(value)
    ) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof RegisterForm],
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.fullName = validateRequired(newForm.fullName);
    if (newForm.fullName.statusErr) {
      isValid = false;
    }

    newForm.phoneNumber = validateRequired(newForm.phoneNumber);
    if (!newForm.phoneNumber.statusErr) {
      newForm.phoneNumber = validateLength(newForm.phoneNumber, {
        min: DEFAULT_VALUE.AUTHENTICATION.PHONE_NUMBER_MIN_LENGTH,
        max: DEFAULT_VALUE.AUTHENTICATION.PHONE_NUMBER_MAX_LENGTH,
      });
    }
    if (newForm.phoneNumber.statusErr) {
      isValid = false;
    }

    newForm.email = validateEmail(newForm.email);
    if (newForm.email.statusErr) {
      isValid = false;
    }

    newForm.password = validateRequired(newForm.password);
    if (!newForm.password.statusErr) {
      newForm.password = validateLength(newForm.password, {
        min: DEFAULT_VALUE.AUTHENTICATION.PASSWORD_MIN_LENGTH,
      });
    }
    if (newForm.password.statusErr) {
      isValid = false;
    }

    newForm.street = validateRequired(newForm.street);
    newForm.city = validateRequired(newForm.city);
    newForm.province = validateRequired(newForm.province);
    newForm.district = validateRequired(newForm.district);
    newForm.postalCode = validateRequired(newForm.postalCode);

    if (
      newForm.street.statusErr ||
      newForm.city.statusErr ||
      newForm.province.statusErr ||
      newForm.district.statusErr ||
      newForm.postalCode.statusErr
    ) {
      isValid = false;
    }

    setForm(newForm);

    return {
      isValid,
      form: newForm,
    };
  };

  const handleRegister = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    const payload = {
      name: validatedForm.fullName.value.trim(),
      email: validatedForm.email.value.trim(),
      password: validatedForm.password.value,
      phone: validatedForm.phoneNumber.value.trim(),
      address: {
        recipientName: validatedForm.fullName.value.trim(),
        phone: validatedForm.phoneNumber.value.trim(),
        street: validatedForm.street.value.trim(),
        city: validatedForm.city.value.trim(),
        province: validatedForm.province.value.trim(),
        district: validatedForm.district.value.trim(),
        postalCode: validatedForm.postalCode.value.trim(),
        notes: "",
      },
    };

    const response = await request({
      method: "POST",
      endpoint: API_ACTION.AUTHENTICATION.REGISTER,
      payload,
      showModal: false,
    });

    if (response.success) {
      handleOpenModalAlert({
        title: MODAL_TITLE.REGISTER_SUCCESS,
        message: response.data.message || MESSAGE.REGISTER_SUCCESS,
      });

      navigate(PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN);
    } else {
      handleOpenModalAlert({
        title: MODAL_TITLE.REGISTER_FAILED,
        message: response.data.message || MESSAGE.REGISTER_FAILED,
      });
    }

    return;
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-cover bg-center px-6 py-10"
      style={{ backgroundImage: `url(${lowPolyBg})` }}
    >
      <div className="flex w-full max-w-4xl flex-col justify-between rounded-3xl bg-white p-10 shadow-xl md:min-h-[560px] md:flex-row">
        <div className="flex w-full flex-col">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-primary-text">
              Hello, first time using Eashop?
            </h1>
            <p className="mt-1 text-sm text-primary-text/70">
              Let us sign you up....
            </p>
          </div>

          <div className="flex-1 space-y-4">
            <InputText
              name="fullName"
              label="Name"
              value={form.fullName.value}
              error={form.fullName.statusErr}
              errorMessage={form.fullName.message}
              onChange={handleChangeForm}
              maxLength={DEFAULT_VALUE.AUTHENTICATION.NAME_MAX_LENGTH}
              mandatory
            />
            <InputText
              name="email"
              label="Email"
              value={form.email.value}
              error={form.email.statusErr}
              errorMessage={form.email.message}
              onChange={handleChangeForm}
              maxLength={DEFAULT_VALUE.AUTHENTICATION.EMAIL_MAX_LENGTH}
              mandatory
            />
            <InputText
              name="phoneNumber"
              label="Phone Number"
              value={form.phoneNumber.value}
              error={form.phoneNumber.statusErr}
              errorMessage={form.phoneNumber.message}
              onChange={handleChangeForm}
              maxLength={DEFAULT_VALUE.AUTHENTICATION.PHONE_NUMBER_MAX_LENGTH}
              mandatory
            />
            <InputText
              name="password"
              label="Password"
              value={form.password.value}
              error={form.password.statusErr}
              errorMessage={form.password.message}
              onChange={handleChangeForm}
              maxLength={DEFAULT_VALUE.AUTHENTICATION.PASSWORD_MAX_LENGTH}
              mandatory
            />

            <div className="border-button/60 pt-5">
              <h2 className="mb-4 text-base font-semibold text-primary-text">
                Address Information
              </h2>
              <div className="space-y-4">
                <InputText
                  name="street"
                  label="Street"
                  value={form.street.value}
                  error={form.street.statusErr}
                  errorMessage={form.street.message}
                  onChange={handleChangeForm}
                  maxLength={100}
                  mandatory
                />
                <InputText
                  name="city"
                  label="City"
                  value={form.city.value}
                  error={form.city.statusErr}
                  errorMessage={form.city.message}
                  onChange={handleChangeForm}
                  maxLength={20}
                  mandatory
                />
                <InputText
                  name="province"
                  label="Province"
                  value={form.province.value}
                  error={form.province.statusErr}
                  errorMessage={form.province.message}
                  onChange={handleChangeForm}
                  maxLength={20}
                  mandatory
                />
                <InputText
                  name="district"
                  label="District"
                  value={form.district.value}
                  error={form.district.statusErr}
                  errorMessage={form.district.message}
                  onChange={handleChangeForm}
                  maxLength={20}
                  mandatory
                />
                <InputText
                  name="postalCode"
                  label="Postal Code"
                  value={form.postalCode.value}
                  error={form.postalCode.statusErr}
                  errorMessage={form.postalCode.message}
                  onChange={handleChangeForm}
                  maxLength={5}
                  mandatory
                />
              </div>
            </div>
          </div>

          <div className="mt-6 text-sm">
            <span className="text-primary-text/70">
              Already have an account?{" "}
            </span>
            <Link
              to={PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN}
              className="font-medium text-primary-text underline-offset-4 hover:underline"
            >
              Login
            </Link>
          </div>

          <div className="mt-6">
            <Button variant="bold" fullWidth onClick={handleRegister}>
              Register
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
