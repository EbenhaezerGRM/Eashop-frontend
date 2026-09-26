import { MESSAGE } from "../../config";

export interface FormField {
  value: string;
  statusErr: boolean;
  message: string;
}

export const validateRequired = (field: FormField): FormField => {
  if (!field.value.trim()) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.REQUIRED,
    };
  }

  return {
    ...field,
    statusErr: false,
    message: "",
  };
};

export const validateEmail = (field: FormField): FormField => {
  if (!field.value.trim()) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.REQUIRED,
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(field.value)) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.INVALID_EMAIL,
    };
  }

  return {
    ...field,
    statusErr: false,
    message: "",
  };
};

export const validateMinLength = (
  field: FormField,
  minLength: number,
): FormField => {
  if (field.value.length < minLength) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.MIN_LENGTH(minLength),
    };
  }

  return {
    ...field,
    statusErr: false,
    message: "",
  };
};
