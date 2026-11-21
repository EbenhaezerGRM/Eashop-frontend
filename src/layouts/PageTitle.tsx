import { useEffect } from "react";
import { matchPath, useLocation } from "react-router";
import { PAGE_ROUTE_PATH } from "../../config";

const APP_NAME = "Eashop";

const ROUTE_TITLES: { path: string; title: string }[] = [
  //Authentication
  { path: PAGE_ROUTE_PATH.AUTHENTICATION.REGISTER, title: "Register" },
  { path: PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN, title: "Login" },

  //Profile
  { path: PAGE_ROUTE_PATH.PROFILE.PROFILE, title: "My Profile" },

  //Seller
  {
    path: PAGE_ROUTE_PATH.SELLER.SELLER_DASHBOARD,
    title: "Seller Dashboard",
  },
  { path: PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT, title: "Manage Products" },
  { path: PAGE_ROUTE_PATH.SELLER.ADD_PRODUCT, title: "Add Product" },
  { path: PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER, title: "Manage Vouchers" },
  { path: PAGE_ROUTE_PATH.SELLER.ADD_VOUCHER, title: "Add Voucher" },

  //Home
  {
    path: PAGE_ROUTE_PATH.HOME,
    title: "Your Trusted Online Shopping Destination",
  },

  //Product
  { path: PAGE_ROUTE_PATH.PRODUCT.SEARCH_PRODUCT, title: "Search Products" },
  { path: PAGE_ROUTE_PATH.PRODUCT.PRODUCT_DETAIL, title: "Product Detail" },

  //Payment Process
  { path: PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART, title: "Shopping Cart" },
  { path: PAGE_ROUTE_PATH.PAYMENT_PROCESS.CHECKOUT, title: "Checkout" },
  { path: PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT, title: "Payment" },
  {
    path: PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS,
    title: "Payment Success",
  },
];

function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matchedRoute = ROUTE_TITLES.find((route) =>
      matchPath({ path: route.path, end: true }, pathname),
    );

    document.title = matchedRoute
      ? `${matchedRoute.title} | ${APP_NAME}`
      : APP_NAME;
  }, [pathname]);

  return null;
}

export default PageTitle;
