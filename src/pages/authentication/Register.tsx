import { useState } from "react";
import { Link } from "react-router";

import { INIT_FIELD, MESSAGE, MODAL_TITLE } from "../../../config";
import { Button, InputText } from "../../components/custom";
import { useModal } from "../../hooks/useModal";
import { lowPolyBg } from "../../assets";

import {
  validateEmail,
  validateMinLength,
  validateRequired,
  type FormField,
} from "../../utils/validation";

interface RegisterForm {
  fullName: FormField;
  dateOfBirth: FormField;
  phoneNumber: FormField;
  address: FormField;
  email: FormField;
  password: FormField;
}

function Register() {
  const { handleOpenModalAlert } = useModal();

  const [form, setForm] = useState<RegisterForm>({
    fullName: { ...INIT_FIELD.inputText },
    dateOfBirth: { ...INIT_FIELD.inputDateTime },
    phoneNumber: { ...INIT_FIELD.inputText },
    address: { ...INIT_FIELD.inputText },
    email: { ...INIT_FIELD.inputText },
    password: { ...INIT_FIELD.inputText },
  });

  const handleChangeForm = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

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
    const newForm = {
      ...form,
    };

    let isValid = true;

    newForm.fullName = validateRequired(newForm.fullName);
    if (newForm.fullName.statusErr) {
      isValid = false;
    }

    newForm.dateOfBirth = validateRequired(newForm.dateOfBirth);
    if (newForm.dateOfBirth.statusErr) {
      isValid = false;
    }

    newForm.phoneNumber = validateMinLength(newForm.phoneNumber, 10);
    if (newForm.phoneNumber.statusErr) {
      isValid = false;
    }

    newForm.address = validateRequired(newForm.address);
    if (newForm.address.statusErr) {
      isValid = false;
    }

    newForm.email = validateEmail(newForm.email);
    if (newForm.email.statusErr) {
      isValid = false;
    }

    newForm.password = validateRequired(newForm.password);
    if (!newForm.password.statusErr) {
      newForm.password = validateMinLength(newForm.password, 8);
    }

    if (newForm.password.statusErr) {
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
      fullName: validatedForm.fullName.value.trim(),
      dateOfBirth: validatedForm.dateOfBirth.value,
      phoneNumber: validatedForm.phoneNumber.value.trim(),
      address: validatedForm.address.value.trim(),
      email: validatedForm.email.value.trim(),
      password: validatedForm.password.value,
    };

    if (payload.email === "test@gmail.com") {
      handleOpenModalAlert({
        title: MODAL_TITLE.REGISTER_FAILED,
        message: MESSAGE.REGISTER_FAILED,
      });
    } else {
      console.log("Register payload:", payload);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-cover bg-center px-6 py-10"
      style={{ backgroundImage: `url(${lowPolyBg})` }}
    >
      <div className="flex w-full max-w-4xl flex-col justify-between rounded-3xl bg-white p-10 shadow-xl md:min-h-[560px] md:flex-row">
        <div className="flex w-full flex-col md:max-w-sm">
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
              maxLength={100}
              mandatory
            />

            <InputText
              name="dateOfBirth"
              label="Date Of Birth"
              type="date"
              value={form.dateOfBirth.value}
              error={form.dateOfBirth.statusErr}
              errorMessage={form.dateOfBirth.message}
              onChange={handleChangeForm}
              mandatory
            />

            <InputText
              name="email"
              label="Email"
              type="email"
              value={form.email.value}
              error={form.email.statusErr}
              errorMessage={form.email.message}
              onChange={handleChangeForm}
              maxLength={100}
              mandatory
            />

            <InputText
              name="phoneNumber"
              label="Phone Number"
              type="tel"
              value={form.phoneNumber.value}
              error={form.phoneNumber.statusErr}
              errorMessage={form.phoneNumber.message}
              onChange={handleChangeForm}
              maxLength={20}
              mandatory
            />

            <InputText
              name="address"
              label="Address"
              value={form.address.value}
              error={form.address.statusErr}
              errorMessage={form.address.message}
              onChange={handleChangeForm}
              maxLength={200}
              mandatory
            />

            <InputText
              name="password"
              label="Password"
              type="password"
              value={form.password.value}
              error={form.password.statusErr}
              errorMessage={form.password.message}
              onChange={handleChangeForm}
              maxLength={100}
              mandatory
            />
          </div>

          <div className="mt-3 text-sm">
            <span className="text-primary-text/70">
              Already have an account?{" "}
            </span>

            <Link
              to="/login"
              className="font-medium text-primary-text underline-offset-4 hover:underline"
            >
              Login
            </Link>
          </div>
        </div>

        <div className="mt-8 flex items-end justify-end md:mt-0">
          <Button variant="bold" fullWidth onClick={handleRegister}>
            Register
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Register;
