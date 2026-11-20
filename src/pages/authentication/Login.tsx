import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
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
import { useAuth } from "../../contexts/AuthContext";
import { useApi } from "../../api/useApi";
import { logo, lowPolyBg } from "../../assets";
import {
  validateEmail,
  validateRequired,
  type FormField,
} from "../../utils/validation";

interface LoginForm {
  email: FormField;
  password: FormField;
}

function LoginPage() {
  const { handleLoginSuccess } = useAuth();
  const { request } = useApi();
  const navigate = useNavigate();
  const location = useLocation();
  const { handleOpenModalAlert } = useModal();

  const [form, setForm] = useState<LoginForm>({
    email: { ...INIT_FIELD.inputText },
    password: { ...INIT_FIELD.inputText },
  });

  const handleChangeForm = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: {
        ...prev[name as keyof LoginForm],
        value,
        statusErr: false,
        message: "",
      },
    }));
  };

  const validateForm = () => {
    const newForm = { ...form };
    let isValid = true;

    newForm.email = validateEmail(newForm.email);
    if (newForm.email.statusErr) {
      isValid = false;
    }

    newForm.password = validateRequired(newForm.password);
    if (newForm.password.statusErr) {
      isValid = false;
    }

    setForm(newForm);

    return {
      isValid,
      form: newForm,
    };
  };

  const handleLogin = async () => {
    const { isValid, form: validatedForm } = validateForm();

    if (!isValid) {
      return;
    }

    const payload = {
      email: validatedForm.email.value.trim(),
      password: validatedForm.password.value,
    };

    const response = await request({
      method: "POST",
      endpoint: API_ACTION.AUTHENTICATION.LOGIN,
      payload,
      showModal: false,
    });

    if (!response.success) {
      handleOpenModalAlert({
        title: MODAL_TITLE.LOGIN_FAILED,
        message: MESSAGE.LOGIN_FAILED,
      });
    }

    const loginData = response.data;

    if (!loginData?.accessToken) {
      handleOpenModalAlert({
        title: MODAL_TITLE.LOGIN_FAILED,
        message: MESSAGE.TOKEN_NOT_FOUND,
      });

      return;
    }

    handleLoginSuccess(loginData.accessToken);

    const from = location.state?.from?.pathname || PAGE_ROUTE_PATH.HOME;
    navigate(from, {
      replace: true,
    });
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-cover bg-center px-6 py-10"
      style={{ backgroundImage: `url(${lowPolyBg})` }}
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-xl">
        <div className="mb-6 text-center">
          <img src={logo} alt="Eashop" className="mx-auto h-35 w-auto" />
        </div>

        <div className="space-y-4">
          <InputText
            name="email"
            label="Email"
            value={form.email.value}
            error={form.email.statusErr}
            errorMessage={form.email.message}
            onChange={handleChangeForm}
            mandatory
            maxLength={DEFAULT_VALUE.AUTHENTICATION.EMAIL_MAX_LENGTH}
          />
          <div className="relative">
            <InputText
              name="password"
              label="Password"
              type="password"
              value={form.password.value}
              error={form.password.statusErr}
              errorMessage={form.password.message}
              onChange={handleChangeForm}
              mandatory
              maxLength={DEFAULT_VALUE.AUTHENTICATION.PHONE_NUMBER_MAX_LENGTH}
            />
          </div>
        </div>

        <div className="mt-8 text-center text-sm">
          <span className="text-primary-text/70">Don't have an account? </span>
          <Link
            to={PAGE_ROUTE_PATH.AUTHENTICATION.REGISTER}
            className="font-medium text-primary-text underline-offset-4 hover:underline"
          >
            Register
          </Link>
        </div>

        <Button variant="bold" fullWidth onClick={handleLogin} className="mt-8">
          Login
        </Button>
      </div>
    </div>
  );
}

export default LoginPage;
