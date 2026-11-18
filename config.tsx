import { formatPrice } from "./src/utils/formatPrice";

export const APP_VERSION = 1;
export const APP_VERSION_NAME = import.meta.env.VITE_APP_VERSION || "1.0.0";
export const APP_BUILD_NAME =
  import.meta.env.VITE_APP_BUILD_NAME || "development";

export const IS_DEBUG_SESSION = APP_BUILD_NAME === "development";
export const IS_DEBUG = IS_DEBUG_SESSION;
export const APPLICATION_HOST = import.meta.env.VITE_API_URL;

//API
export const API_ACTION = {
  AUTHENTICATION: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    GET_CURRENT_USER: "/auth/me",
  },

  PRODUCT: {
    GET_PRODUCT_LIST: "/products/get-all",
    SEARCH_PRODUCT: "/products/search",
    GET_PRODUCT_DETAIL: "/products/search",
  },

  CART: {
    ADD_ITEM: "carts/add-item",
  },
};

// Routes
export const PAGE_ROUTE_PATH = {
  //Authentication
  REGISTER: "/register",
  LOGIN: "/login",

  //Profile
  PROFILE: "/Profile",
  INCOMING_ORDER_HISTORY: "/Profile/IncomingOrderHistory",

  //Profile - Product
  MANAGE_PRODUCT: "/Profile/ManageProduct",
  ADD_PRODUCT: "/Profile/AddProduct",

  //Profile - Voucher
  MANAGE_VOUCHER: "/Profile/ManageVoucher",
  ADD_VOUCHER: "/Profile/AddVoucher",

  //Home Public
  HOME: "/",

  //Product
  SEARCH_PRODUCT: "/Product",
  PRODUCT_DETAIL: "/Product/Detail/:id",

  //Payment Process
  CART: "/Cart",
  CHECKOUT: "/Checkout",
  PAYMENT_SUCCESS: "/PaymentSuccess",
};

//Validation & application messages
export const MESSAGE = {
  // General validation
  REQUIRED: "This field is required",
  INVALID_NUMBER: "Please enter a valid number",

  MIN_LENGTH: (minLength: number) =>
    `Minimum length is ${minLength} characters`,
  MAX_LENGTH: (maxLength: number) =>
    `Maximum length is ${maxLength} characters`,

  //Numeric value validation
  MIN_VALUE: (min: number) => `Minimum value is ${min}`,
  MAX_VALUE: (max: number) => `Maximum value is ${max}`,

  //Price validation (Rupiah)
  MIN_PRICE: (min: number) => `Minimum price is ${formatPrice(min)}`,
  MAX_PRICE: (max: number) => `Maximum price is ${formatPrice(max)}`,

  //Authentication validation
  INVALID_EMAIL: "Please enter a valid email address",
  PASSWORD_CONFIRMATION: "Password confirmation does not match",

  //Authentication responses
  REGISTER_FAILED: "Email is already registered",
  LOGIN_FAILED: "Invalid email or password. Please try again",

  //API & HTTP error responses
  DEFAULT_ERROR: "Something went wrong. Please try again later.",
  UNAUTHORIZED: "Your session has expired. Please login again.",
  FORBIDDEN: "You do not have permission to access this resource.",
  NOT_FOUND: "The requested resource was not found.",
  CONNECTION_ERROR:
    "Unable to connect to the server. Please check your internet connection.",
};

//Modal titles
export const MODAL_TITLE = {
  //General & API
  INFORMATION: "Information",
  ERROR: "Error",
  UNAUTHORIZED: "Unauthorized",
  ACCESS_DENIED: "Access Denied",
  NOT_FOUND: "Not Found",
  SERVER_ERROR: "Server Error",
  CONNECTION_ERROR: "Connection Error",

  //Authentication
  REGISTER_FAILED: "Register Failed",
  LOGIN_FAILED: "Login Failed",
};

//HTTP response status codes
export const RESULT_STATUS = {
  OK: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};

//Initial form field values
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

//Product categories
export const CATEGORY = [
  "Fashion",
  "Accessories",
  "Electronics",
  "Healthcare",
  "Other",
];
