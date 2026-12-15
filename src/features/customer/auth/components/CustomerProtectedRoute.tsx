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

  const isAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  // Require a valid active customer session.
  if (!currentCustomer || !isAuthenticated()) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: location,
          accountType: "customer",
        }}
      />
    );
  }

  // Force customers to change temporary passwords.
  if (currentCustomer.mustChangePassword) {
    return (
      <Navigate
        to="/customer/change-password"
        replace
        state={{
          from: location,
          accountType: "customer",
        }}
      />
    );
  }

  return <>{children}</>;
};

export default CustomerProtectedRoute;
