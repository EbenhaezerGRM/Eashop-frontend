import { BrowserRouter, Route, Routes } from "react-router";
import { MainLayout, PrivateRoute } from "../layouts";
import { PAGE_ROUTE_PATH } from "../../config";

import {
  Register,
  Login,
  Profile,
  IncomingOrderHistory,
  ManageProduct,
  AddProduct,
  ManageVoucher,
  AddVoucher,
  Home,
  SearchProduct,
  ProductDetail,
  Cart,
  Checkout,
  PaymentSuccess,
} from "../pages";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={PAGE_ROUTE_PATH.AUTHENTICATION.REGISTER}
          element={<Register />}
        />
        <Route
          path={PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN}
          element={<Login />}
        />
        <Route
          path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS}
          element={<PaymentSuccess />}
        />
        <Route element={<MainLayout />}>
          <Route path={PAGE_ROUTE_PATH.HOME} element={<Home />} />
          <Route
            path={PAGE_ROUTE_PATH.PRODUCT.SEARCH_PRODUCT}
            element={<SearchProduct />}
          />
          <Route
            path={PAGE_ROUTE_PATH.PRODUCT.PRODUCT_DETAIL}
            element={<ProductDetail />}
          />

          <Route element={<PrivateRoute />}>
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.PROFILE}
              element={<Profile />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.INCOMING_ORDER_HISTORY}
              element={<IncomingOrderHistory />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.MANAGE_PRODUCT}
              element={<ManageProduct />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.ADD_PRODUCT}
              element={<AddProduct />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.MANAGE_VOUCHER}
              element={<ManageVoucher />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PROFILE.ADD_VOUCHER}
              element={<AddVoucher />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART}
              element={<Cart />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CHECKOUT}
              element={<Checkout />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
