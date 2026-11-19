import { Navigate, Outlet, useLocation } from "react-router";
import { PAGE_ROUTE_PATH } from "../../config";
import { useAuth } from "../contexts/AuthContext";

function PrivateRoute() {
  const location = useLocation();
  const { isAuthenticated, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-primary-text/60">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={PAGE_ROUTE_PATH.AUTHENTICATION.LOGIN}
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export default PrivateRoute;
