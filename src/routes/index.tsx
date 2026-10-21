import { BrowserRouter, Route, Routes } from "react-router";

import { MainLayout, PrivateRoute } from "../layouts";
import { PAGE_ROUTE_PATH } from "../../config";

import {
  Register,
  Login,
  Profile,
  ShopProduct,
  AddProduct,
  Home,
  Products,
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
        <Route element={<MainLayout />}>
          <Route path={PAGE_ROUTE_PATH.HOME} element={<Home />} />
          <Route path={PAGE_ROUTE_PATH.PRODUCTS} element={<Products />} />
          <Route
            path={PAGE_ROUTE_PATH.PRODUCT_DETAIL}
            element={<ProductDetail />}
          />

          <Route element={<PrivateRoute />}>
            <Route path={PAGE_ROUTE_PATH.PROFILE} element={<Profile />} />
            <Route
              path={PAGE_ROUTE_PATH.SHOP_PRODUCT}
              element={<ShopProduct />}
            />
            <Route
              path={PAGE_ROUTE_PATH.ADD_PRODUCT}
              element={<AddProduct />}
            />
            <Route path={PAGE_ROUTE_PATH.CART} element={<Cart />} />
            <Route path={PAGE_ROUTE_PATH.CHECKOUT} element={<Checkout />} />
            <Route
              path={PAGE_ROUTE_PATH.PAYMENT_SUCCESS}
              element={<PaymentSuccess />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
