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
        <Route path={PAGE_ROUTE_PATH.REGISTER} element={<Register />} />
        <Route path={PAGE_ROUTE_PATH.LOGIN} element={<Login />} />
        <Route
          path={PAGE_ROUTE_PATH.PAYMENT_SUCCESS}
          element={<PaymentSuccess />}
        />
        <Route element={<MainLayout />}>
          <Route path={PAGE_ROUTE_PATH.HOME} element={<Home />} />
          <Route
            path={PAGE_ROUTE_PATH.SEARCH_PRODUCT}
            element={<SearchProduct />}
          />
          <Route
            path={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
            element={<ProductDetail />}
          />

          <Route element={<PrivateRoute />}>
            <Route path={PAGE_ROUTE_PATH.PROFILE} element={<Profile />} />
            <Route
              path={PAGE_ROUTE_PATH.INCOMING_ORDER_HISTORY}
              element={<IncomingOrderHistory />}
            />
            <Route
              path={PAGE_ROUTE_PATH.MANAGE_PRODUCT}
              element={<ManageProduct />}
            />
            <Route
              path={PAGE_ROUTE_PATH.ADD_PRODUCT}
              element={<AddProduct />}
            />
            <Route
              path={PAGE_ROUTE_PATH.MANAGE_VOUCHER}
              element={<ManageVoucher />}
            />
            <Route
              path={PAGE_ROUTE_PATH.ADD_VOUCHER}
              element={<AddVoucher />}
            />
            <Route path={PAGE_ROUTE_PATH.CART} element={<Cart />} />
            <Route path={PAGE_ROUTE_PATH.CHECKOUT} element={<Checkout />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
