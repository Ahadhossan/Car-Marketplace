import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

function DealerRegistrationCategoryPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  useEffect(() => {
    if (!currentDealer) {
      navigate("/dealer/login", {
        replace: true,
        state: {
          from: location.pathname,
        },
      });
      return;
    }

    const category = currentDealer.registrationCategory;

    if (category === "authorized-dealer") {
      navigate("/dealer/dashboard/complete-registration/authorized-dealer", {
        replace: true,
      });
      return;
    }

    if (category === "registered-showroom") {
      navigate("/dealer/dashboard/complete-registration/registered-showroom", {
        replace: true,
      });
      return;
    }

    // Legacy accounts without a valid category cannot select
    // another registration category through this page.
    navigate("/dealer/login", {
      replace: true,
    });
  }, [currentDealer, navigate, location.pathname]);

  return null;
}

export default DealerRegistrationCategoryPage;
