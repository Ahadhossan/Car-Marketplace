import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAdminAuthStore } from "../../../../store/adminAuthStore";

function ProtectedAdminRoute() {
  const location = useLocation();

  const currentAdmin = useAdminAuthStore((state) => state.currentAdmin);
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated);

  // Require both an active session and an admin account.
  if (!isAuthenticated || !currentAdmin?.id || !currentAdmin?.email) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;
