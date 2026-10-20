export const API_ACTION = {
  PRODUCT: {
    // PRODUCT_LIST: "product/product-list",
  },
};

export const PAGE_ROUTE_PATH = {
  //Authentication
  REGISTER: "/register",
  LOGIN: "/login",

  //Public
  HOME: "/",

  //Product
  PRODUCTS: "/product",
  PRODUCT_DETAIL: "/product/detail",

  //Cart
  CART: "/cart",

  //CHECKOUT
  CHECKOUT: "/checkout",

  //Profile
  PROFILE: "/profile",
  ADD_PRODUCT: "/profile/add-product",
  SHOP_PRODUCT: "/profile/shop-product",
  SHOP_ORDER: "/profile/shop-order",
  SHOP_VOUCHER: "/profile/shop-voucher",
};

export const CATEGORY = [
  "Fashion",
  "Accessories",
  "Electronics",
  "Healthcare",
  "Other",
];

export const MESSAGE = {
  REQUIRED: "This field is required",
  MIN_LENGTH: (minLength: number) =>
    `Minimum length is ${minLength} characters`,
  MAX_LENGTH: (maxLength: number) =>
    `Maximum length is ${maxLength} characters`,

  INVALID_EMAIL: "Please enter a valid email address",
  PASSWORD_CONFIRMATION: "Password confirmation does not match",

  REGISTER_FAILED: "Email is already registered",
  LOGIN_FAILED: "Invalid email or password. Please try again",
};

export const MODAL_TITLE = {
  REGISTER_FAILED: "Register Failed",
  LOGIN_FAILED: "Login Failed",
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

export const MAX_PHOTO_SIZE = 1 * 1024 * 1024;
export const TYPE_PHOTO_UPLOAD = "jpeg,jpg,png";

export const RESULT_STATUS = {
  OK: 200,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};
