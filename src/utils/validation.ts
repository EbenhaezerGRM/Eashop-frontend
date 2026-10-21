import { MESSAGE } from "../../config";

export interface FormField {
  value: string;
  statusErr: boolean;
  message: string;
}

// Validate Required Field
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

// Validate Email Field
export const validateEmail = (field: FormField): FormField => {
  const requiredField = validateRequired(field);

  if (requiredField.statusErr) {
    return requiredField;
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

// Validate Length Field
type LengthValidationOptions = {
  min?: number;
  max?: number;
};

export const validateLength = (
  field: FormField,
  options: LengthValidationOptions,
): FormField => {
  if (field.statusErr) {
    return field;
  }

  const { min, max } = options;
  const length = field.value.length;

  if (min !== undefined && length < min) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.MIN_LENGTH(min),
    };
  }

  if (max !== undefined && length > max) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.MAX_LENGTH(max),
    };
  }

  return {
    ...field,
    statusErr: false,
    message: "",
  };
};

// Validate Value Field
type ValueValidationOptions = {
  min?: number;
  max?: number;
  type?: "number" | "price";
};

export const validateValue = (
  field: FormField,
  options: ValueValidationOptions,
): FormField => {
  if (field.statusErr) {
    return field;
  }

  if (!field.value.trim() || !Number.isFinite(Number(field.value))) {
    return {
      ...field,
      statusErr: true,
      message: MESSAGE.INVALID_NUMBER,
    };
  }

  const value = Number(field.value);
  const { min, max, type = "number" } = options;

  if (min !== undefined && value < min) {
    return {
      ...field,
      statusErr: true,
      message:
        type === "price" ? MESSAGE.MIN_PRICE(min) : MESSAGE.MIN_VALUE(min),
    };
  }

  if (max !== undefined && value > max) {
    return {
      ...field,
      statusErr: true,
      message:
        type === "price" ? MESSAGE.MAX_PRICE(max) : MESSAGE.MAX_VALUE(max),
    };
  }

  return {
    ...field,
    statusErr: false,
    message: "",
  };
};
