import { formatPrice } from "./src/utils/formatPrice";

export const APP_VERSION = 1;
export const APP_VERSION_NAME = import.meta.env.VITE_APP_VERSION || "1.0.0";
export const APP_BUILD_NAME =
  import.meta.env.VITE_APP_BUILD_NAME || "development";
export const IS_DEBUG_SESSION = APP_BUILD_NAME === "development";
export const IS_DEBUG = IS_DEBUG_SESSION;
export const APPLICATION_HOST = import.meta.env.VITE_API_URL;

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
    GET_MY_CART: "carts/me",
    ADD_ITEM: "carts/add-item",
    UPDATE_ITEM: "carts/update-item",
    DELETE_ITEM: "carts/delete-item",
  },

  CHECKOUT: {
    GET_CHECKOUT_PREVIEW: "checkout/preview",
  },

  ORDERS: {
    GET_MY_ORDERS: "orders/me",
  },

  SELLER: {
    REGISTER: "sellers/register",

    GET_SELLER_PRODUCT: "/sellers/me/products",
    ADD_SELLER_PRODUCT: "/products/create",
    DELETE_SELLER_PRODUCT: "/sellers/me/products",

    GET_SELLER_VOCUHER: "/sellers/me/promos",
    ADD_SELLER_VOUCHER: "/promos/create",
    DELETE_SELLER_VOUCHER: "/sellers/me/promos",
  },
};

export const PAGE_ROUTE_PATH = {
  AUTHENTICATION: {
    REGISTER: "/register",
    LOGIN: "/login",
  },

  PROFILE: {
    PROFILE: "/Profile",
  },

  SELLER: {
    SELLER_DASHBOARD: "/Profile/SellerDashboard",

    MANAGE_PRODUCT: "/Profile/ManageProduct",
    ADD_PRODUCT: "/Profile/AddProduct",

    MANAGE_VOUCHER: "/Profile/ManageVoucher",
    ADD_VOUCHER: "/Profile/AddVoucher",
  },

  HOME: "/",

  PRODUCT: {
    SEARCH_PRODUCT: "/Product",
    PRODUCT_DETAIL: "/Product/Detail/:id",
  },

  PAYMENT_PROCESS: {
    CART: "/Cart",
    CHECKOUT: "/Checkout",
    PAYMENT_SUCCESS: "/PaymentSuccess",
  },
};

export const MESSAGE = {
  //HTTP response status codes
  UNAUTHORIZED: "Your session has expired. Please login again.",
  NOT_FOUND: "The requested resource was not found.",
  FORBIDDEN: "You do not have permission to access this resource.",
  SERVER_ERROR: "An unexpected error occurred on the server.",
  DEFAULT_ERROR: "Something went wrong. Please try again later.",

  //Authentication
  REGISTER_SUCCESS: "Your account has been successfully created. Please login.",
  REGISTER_FAILED: "Email registration failed.",
  LOGIN_SUCCESS: "You have successfully logged in.",
  LOGIN_FAILED: "Invalid email or password. Please try again",
  TOKEN_NOT_FOUND: "Access token was not found.",

  //Required field validation
  REQUIRED: "This field is required",

  //Number validation
  INVALID_NUMBER: "Please enter a valid number",

  //Length validation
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

  //Email validation
  INVALID_EMAIL: "Please enter a valid email address",

  //App responses - Get Data
  RETRIEVE_DATA_SUCCESS: "Data retrieved successfully.",
  RETREVE_DATA_FAILED: "Failed to retrieve data.",

  //App responses - Product
  ADD_PRODUCT_SUCCESS: "Product added successfully.",
  ADD_PRODUCT_FAILED: "Failed to add product.",

  UPDATE_PRODUCT_SUCCESS: "Product updated successfully.",
  UPDATE_PRODUCT_FAILED: "Failed to update product.",

  DELETE_PRODUCT_CONFIRMATION: "Are you sure you want to delete this product?",
  DELETE_PRODUCT_SUCCESS: "Product deleted successfully.",
  DELETE_PRODUCT_FAILED: "Failed to delete product.",

  STOCK_LIMIT_REACHED:
    "You have reached the maximum available quantity for this product.",

  //App responses - Voucher
  ADD_VOUCHER_SUCCESS: "Voucher added successfully.",
  ADD_VOUCHER_FAILED: "Failed to add Voucher.",
  ADD_VOUCHER_MAX_PRICE:
    "Discount amount can't be more than the minimum payment",

  DELETE_VOUCHER_CONFIRMATION: "Are you sure you want to delete this voucher?",
  DELETE_VOUCHER_SUCCESS: "Voucher deleted successfully.",
  DELETE_VOUCHER_FAILED: "Failed to delete voucher.",
};

export const MODAL_TITLE = {
  //HTTP response status codes
  UNAUTHORIZED: "Unauthorized",
  NOT_FOUND: "Not Found",
  FORBIDDEN: "Access Denied",
  SERVER_ERROR: "Server Error",
  DEFAULT_ERROR: "Error",

  //Authentication
  REGISTER_SUCCESS: "Register Success",
  REGISTER_FAILED: "Register Failed",
  LOGIN_SUCCESS: "Login Success",
  LOGIN_FAILED: "Login Failed",

  //General
  INFORMATION: "Information",
  SUCCESS: "Success",
  FAILED: "Failed",

  STOCK_LIMIT_REACHED: "Stock Limit Reached",
};

export const RESULT_STATUS = {
  OK: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};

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

export const CATEGORY = [
  "Fashion",
  "Accessories",
  "Electronics",
  "Healthcare",
  "Other",
];
