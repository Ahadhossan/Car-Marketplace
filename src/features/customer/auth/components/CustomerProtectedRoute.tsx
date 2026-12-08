import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";

interface CustomerProtectedRouteProps {
  children: ReactNode;
}

const CustomerProtectedRoute = ({ children }: CustomerProtectedRouteProps) => {
  const location = useLocation();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  if (!currentCustomer) {
    return <Navigate to="/customer/login" replace state={{ from: location }} />;
  }

  if (currentCustomer.mustChangePassword) {
    return <Navigate to="/customer/change-password" replace />;
  }

  return <>{children}</>;
};

export default CustomerProtectedRoute;
