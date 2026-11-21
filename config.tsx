import { formatPrice } from "./src/utils/helper";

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
    GET_MY_CART: "/carts/me",
    ADD_ITEM: "/carts/add-item",
    UPDATE_ITEM: "/carts/update-item",
    DELETE_ITEM: "/carts/delete-item",
  },

  CHECKOUT: {
    GET_CHECKOUT_PREVIEW: "/checkout/preview",

    GET_SELLER_VOUCHER: "/promos/seller",
    GET_PLATFORM_VOUCHER: "/promos/platform",
    VALIDATE_VOUCHER: "/checkout/validate-promos",

    CREATE_CHECKOUT: "/checkout/create",
    PAYMENT: "/payments/dummy/pay",
  },

  ORDERS: {
    GET_MY_ORDERS: "orders/me",
    CANCEL_ORDER: (orderId: number | string) => `/orders/${orderId}/cancel`,
  },

  SELLER: {
    REGISTER: "sellers/register",
    PROFILE_ME: "/sellers/me/profile",

    GET_SELLER_PRODUCT: "/sellers/me/products",
    ADD_SELLER_PRODUCT: "/products/create",
    DELETE_SELLER_PRODUCT: "/sellers/me/products",

    GET_SELLER_VOUCHER: "/sellers/me/promos",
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

    MANAGE_PRODUCT: "/Profile/SellerDashboard/ManageProduct",
    ADD_PRODUCT: "/Profile/SellerDashboard/AddProduct",

    MANAGE_VOUCHER: "/Profile/SellerDashboard/ManageVoucher",
    ADD_VOUCHER: "/Profile/SellerDashboard/AddVoucher",
  },

  HOME: "/",

  PRODUCT: {
    SEARCH_PRODUCT: "/Product",
    PRODUCT_DETAIL: "/Product/Detail/:id",
  },

  PAYMENT_PROCESS: {
    CART: "/Cart",
    CHECKOUT: "/Checkout",

    PAYMENT: "/checkout/payment/:orderId",
    GET_PAYMENT_URL: (orderId: number | string) =>
      `/checkout/payment/${orderId}`,

    PAYMENT_SUCCESS: "/PaymentSuccess",
  },
};

export const MESSAGE = {
  //HTTP response status codes
  UNAUTHORIZED: "Your session has expired. Please login again.",
  NOT_FOUND: "The requested resource was not found.",
  FORBIDDEN: "You do not have permission to access this resource.",
  SERVER_ERROR: "An unexpected error occurred on the server.",

  //Authentication
  REGISTER_SUCCESS: "Your account has been successfully created. Please login.",
  REGISTER_FAILED: "Account registration failed.",
  LOGIN_SUCCESS: "You have successfully logged in.",
  LOGIN_FAILED: "Invalid email or password. Please try again",
  TOKEN_NOT_FOUND: "Access token was not found.",

  //Default
  DEFAULT_SUCCESS: "Operation completed successfully.",
  DEFAULT_ERROR: "Something went wrong. Please try again later.",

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

  //Date validation
  END_DATE_BEFORE_START_DATE: "End date can't be before the start date",
  START_DATE_IN_THE_PAST: "Start date can't be in the past",

  //Email validation
  INVALID_EMAIL: "Please enter a valid email address",

  //App responses - Get Data
  RETRIEVE_DATA_SUCCESS: "Data retrieved successfully.",
  RETREVE_DATA_FAILED: "Failed to retrieve data.",

  //App responses - Product
  ADD_PRODUCT_SUCCESS: "Product added successfully.",
  ADD_OWN_PRODUCT_FAILED: "You can't add your own products to the cart.",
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

  VOUCHER_STACKABLE: "Can be combined with other vouchers",
  VOUCHER_UNSTACKABLE: "Cannot be combined with other vouchers",

  //App responses - Me
  GET_ADDRESS_FAILED: "Failed to retrieve address.",

  //App responses - Checkout
  CREATE_CHECKOUT_FAILED:
    "Order ID was not successfully created, checkout failed.",
  PAYMENT_FAILED: "Something went wrong, payment failed.",

  CANCEL_ORDER_SUCCESS: "Order has been cancelled successfully.",
  CANCEL_ORDER_FAILED: "Failed to cancel orders.",
  CANCEL_ORDER_CONFIRMATION:
    "Are you sure you want to cancel this order? This action cannot be undone.",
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

export const DEFAULT_VALUE = {
  HOME: {
    MAX_ITEMS_PER_CATEGORY: 25,
  },

  AUTHENTICATION: {
    NAME_MAX_LENGTH: 30,
    EMAIL_MAX_LENGTH: 50,
    PHONE_NUMBER_MIN_LENGTH: 10,
    PHONE_NUMBER_MAX_LENGTH: 14,
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 50,
  },

  ADD_VOUCHER: {
    MIN_AMOUNT: 1,
    MAX_AMOUNT: 100_000_000,
    MAX_VOUCHER_AMOUNT: 1_000,
  },

  ADD_PRODUCT: {
    MIN_PRICE: 1,
    MAX_PRICE: 100_000_000,
    MIN_PRODUCT_AMOUNT: 1,
    MAX_PRODUCT_AMOUNT: 1_000,
  },
};

export const CATEGORY = [
  "Fashion",
  "Accessories",
  "Electronics",
  "Healthcare",
  "Other",
];
