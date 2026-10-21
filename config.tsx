import { formatPrice } from "./src/utils/formatPrice";

// API
export const API_ACTION = {
  PRODUCT: {
    // PRODUCT_LIST: "product/product-list",
  },
};

// Routes
export const PAGE_ROUTE_PATH = {
  // Authentication
  REGISTER: "/register",
  LOGIN: "/login",

  // Public
  HOME: "/",

  // Product
  PRODUCTS: "/product",
  PRODUCT_DETAIL: "/product/detail",

  // Cart & checkout
  CART: "/cart",
  CHECKOUT: "/checkout",
  PAYMENT_SUCCESS: "/payment-success",

  // Profile
  PROFILE: "/profile",

  // Shop
  ADD_PRODUCT: "/profile/add-product",
  SHOP_PRODUCT: "/profile/shop-product",
  SHOP_ORDER: "/profile/shop-order",

  ADD_VOUCHER: "/profile/add-voucher",
  SHOP_VOUCHER: "/profile/shop-voucher",
};

// Product categories
export const CATEGORY = [
  "Fashion",
  "Accessories",
  "Electronics",
  "Healthcare",
  "Other",
];

// Validation & application messages
export const MESSAGE = {
  // General validation
  REQUIRED: "This field is required",
  INVALID_NUMBER: "Please enter a valid number",

  MIN_LENGTH: (minLength: number) =>
    `Minimum length is ${minLength} characters`,
  MAX_LENGTH: (maxLength: number) =>
    `Maximum length is ${maxLength} characters`,

  // Numeric value validation
  MIN_VALUE: (min: number) => `Minimum value is ${min}`,
  MAX_VALUE: (max: number) => `Maximum value is ${max}`,

  // Price validation (Rupiah)
  MIN_PRICE: (min: number) => `Minimum price is ${formatPrice(min)}`,
  MAX_PRICE: (max: number) => `Maximum price is ${formatPrice(max)}`,

  // Authentication validation
  INVALID_EMAIL: "Please enter a valid email address",
  PASSWORD_CONFIRMATION: "Password confirmation does not match",

  // Authentication responses
  REGISTER_FAILED: "Email is already registered",
  LOGIN_FAILED: "Invalid email or password. Please try again",
};

// Modal titles
export const MODAL_TITLE = {
  REGISTER_FAILED: "Register Failed",
  LOGIN_FAILED: "Login Failed",
};

// Initial form field values
export const INIT_FIELD = {
  inputText: {
    value: "",
    statusErr: false,
    message: "",
  },

  inputDateTime: {
    value: "",
    statusErr: false,
    message: "",
  },
};

// HTTP response status codes
export const RESULT_STATUS = {
  OK: 200,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};
