import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuthStore } from "../../../../store/adminAuthStore";

function ProtectedAdminRoute() {
  const location = useLocation();
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;
