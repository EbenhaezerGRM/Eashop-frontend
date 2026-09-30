import { BrowserRouter, Route, Routes } from "react-router";

import {
  Home,
  Register,
  Login,
  Products,
  ProductDetail,
  Cart,
  Checkout,
} from "../pages";
import { MainLayout, PrivateRoute } from "../layouts";
import { PAGE_ROUTE_PATH } from "../../config";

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
            <Route path={PAGE_ROUTE_PATH.CART} element={<Cart />} />
            <Route path={PAGE_ROUTE_PATH.CHECKOUT} element={<Checkout />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
