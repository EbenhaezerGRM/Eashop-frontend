import { Navigate, Outlet } from "react-router";
import { PAGE_ROUTE_PATH } from "../../config";
import { useAuth } from "../contexts/AuthContext";

function SellerRoute() {
  const { user } = useAuth();

  if (!user?.sellerId || user.sellerId <= 0) {
    return <Navigate to={PAGE_ROUTE_PATH.PROFILE.PROFILE} replace />;
  }

  return <Outlet />;
}

export default SellerRoute;
