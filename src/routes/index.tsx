import { BrowserRouter, Route, Routes } from "react-router";

import { Home, Register, Login, Search } from "../pages";
import { PAGE_ROUTE_PATH } from "../../config";
import MainLayout from "../layouts/MainLayout";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={PAGE_ROUTE_PATH.REGISTER} element={<Register />} />
        <Route path={PAGE_ROUTE_PATH.LOGIN} element={<Login />} />
        <Route element={<MainLayout />}>
          <Route path={PAGE_ROUTE_PATH.HOME} element={<Home />} />
          <Route path={PAGE_ROUTE_PATH.SEARCH} element={<Search />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
