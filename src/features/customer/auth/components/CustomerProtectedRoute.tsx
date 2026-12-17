import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

interface CustomerProtectedRouteProps {
  children: ReactNode;
}

const CustomerProtectedRoute = ({ children }: CustomerProtectedRouteProps) => {
  const location = useLocation();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAuthenticated = useDealerAuthStore(
    (state) => state.isAuthenticated,
  );

  // Prevent dealer sessions from accessing customer-only pages.
  if (currentDealer && isDealerAuthenticated()) {
    return <Navigate to="/dealer/dashboard" replace />;
  }

  // Require a valid active customer session.
  if (!currentCustomer || !isCustomerAuthenticated()) {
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
