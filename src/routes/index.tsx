import { BrowserRouter, Route, Routes } from "react-router";
import { MainLayout, PrivateRoute, SellerRoute, PageTitle } from "../layouts";
import { PAGE_ROUTE_PATH } from "../../config";

import {
  Register,
  Login,
  Profile,
  SellerDashboard,
  ManageProduct,
  AddProduct,
  ManageVoucher,
  AddVoucher,
  Home,
  SearchProduct,
  ProductDetail,
  Cart,
  Checkout,
  Payment,
  PaymentSuccess,
} from "../pages";

function AppRoutes() {
  return (
    <BrowserRouter>
      <PageTitle />
      <Routes>
        <Route
          path={PAGE_ROUTE_PATH.AUTHENTICATION.REGISTER}
          element={<Register />}
        />
        <Route
          path={PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN}
          element={<Login />}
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
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CART}
              element={<Cart />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.CHECKOUT}
              element={<Checkout />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT}
              element={<Payment />}
            />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_PROCESS.PAYMENT_SUCCESS}
              element={<PaymentSuccess />}
            />
            <Route element={<SellerRoute />}>
              <Route
                path={PAGE_ROUTE_PATH.SELLER.SELLER_DASHBOARD}
                element={<SellerDashboard />}
              />
              <Route
                path={PAGE_ROUTE_PATH.SELLER.MANAGE_PRODUCT}
                element={<ManageProduct />}
              />
              <Route
                path={PAGE_ROUTE_PATH.SELLER.ADD_PRODUCT}
                element={<AddProduct />}
              />
              <Route
                path={PAGE_ROUTE_PATH.SELLER.MANAGE_VOUCHER}
                element={<ManageVoucher />}
              />
              <Route
                path={PAGE_ROUTE_PATH.SELLER.ADD_VOUCHER}
                element={<AddVoucher />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
