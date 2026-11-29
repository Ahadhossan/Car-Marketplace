import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./features/home/HomePage";
import PlaceholderPage from "./components/common/PlaceholderPage";
import ThemeProvider from "./app/ThemeProvider";

import NewCarsPage from "./features/new-cars/pages/NewCarsPage";
import UsedCarsPage from "./features/used-cars/pages/UsedCarsPage";
import UsedCarDetailsPage from "./features/used-cars/pages/UsedCarDetailsPage";
import NewCarDetailsPage from "./features/new-cars/pages/NewCarDetailsPage";

import DealerDetailsPage from "./features/dealers/pages/DealerDetailsPage";
import DealersPage from "./features/dealers/pages/DealersPage";

import BookingPage from "./features/new-cars/pages/BookingPage";
import BookingConfirmationPage from "./features/new-cars/pages/BookingConfirmationPage";
import MyBookingsPage from "./features/new-cars/pages/MyBookingsPage";

import WishlistPage from "./features/wishlist/pages/WishlistPage";
import ComparisonPage from "./features/comparison/pages/ComparisonPage";

import SellCarPage from "./features/sell-car/pages/SellCarPage";
import CreateCarListingPage from "./features/sell-car/pages/CreateCarListingPage";

import AboutPage from "./features/About/pages/AboutPage";
import ContactPage from "./features/contact/pages/ContactPage";

// Customer Authentication
import CustomerLoginPage from "./features/customer/auth/pages/CustomerLoginPage";
import CustomerRegisterPage from "./features/customer/auth/pages/CustomerRegisterPage";
import CustomerAccountPage from "./features/customer/account/pages/CustomerAccountPage";

// Dealer Authentication
import DealerRegisterPage from "./features/dealer/auth/pages/DealerRegisterPage";
import DealerDashboardPage from "./features/dealer/dashboard/pages/DealerDashboardPage";
import DealerDashboardLayout from "./features/dealer/dashboard/layouts/DealerDashboardLayout";

// Dealer Registration
import DealerRegistrationCategoryPage from "./features/dealer/registration/pages/DealerRegistrationCategoryPage";

function App() {
  return (
    <ThemeProvider>
      <Routes>
        {/* Main Website Layout */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />

          {/* New Cars Marketplace */}
          <Route path="/new-cars" element={<NewCarsPage />} />
          <Route path="/new-cars/:slug" element={<NewCarDetailsPage />} />
          <Route path="/new-cars/:slug/book" element={<BookingPage />} />

          <Route
            path="/booking/confirmation/:reference"
            element={<BookingConfirmationPage />}
          />

          <Route path="/my-bookings" element={<MyBookingsPage />} />

          {/* Car Comparison */}
          <Route path="/compare" element={<ComparisonPage />} />

          {/* Wishlist */}
          <Route path="/wishlist" element={<WishlistPage />} />

          {/* Used Cars Marketplace */}
          <Route path="/cars" element={<UsedCarsPage />} />
          <Route path="/cars/:slug" element={<UsedCarDetailsPage />} />

          {/* Dealer Directory */}
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/dealers/:slug" element={<DealerDetailsPage />} />

          {/* Customer Authentication */}
          <Route path="/customer/login" element={<CustomerLoginPage />} />
          <Route path="/customer/register" element={<CustomerRegisterPage />} />

          {/* Customer Account */}
          <Route path="/account" element={<CustomerAccountPage />} />

          {/* Dealer Registration */}
          <Route path="/dealer/register" element={<DealerRegisterPage />} />

          {/* Old Dealer Login URL */}
          <Route
            path="/dealer/login"
            element={<Navigate to="/customer/login" replace />}
          />

          {/* Used Car Selling */}
          <Route path="/sell-car" element={<SellCarPage />} />
          <Route path="/sell-car/create" element={<CreateCarListingPage />} />

          {/* Other Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Dealer Portal Layout */}
        <Route path="/dealer/dashboard" element={<DealerDashboardLayout />}>
          <Route index element={<DealerDashboardPage />} />

          <Route
            path="add-car"
            element={<PlaceholderPage title="Add New Car" />}
          />

          <Route
            path="inventory"
            element={<PlaceholderPage title="Dealer Inventory" />}
          />

          <Route
            path="inquiries"
            element={<PlaceholderPage title="Dealer Inquiries" />}
          />

          <Route
            path="test-drives"
            element={<PlaceholderPage title="Test Drive Requests" />}
          />

          <Route
            path="profile"
            element={<PlaceholderPage title="Dealer Profile Settings" />}
          />

          {/* Dealer Registration */}
          <Route
            path="complete-registration"
            element={<DealerRegistrationCategoryPage />}
          />

          <Route
            path="complete-registration/authorized-dealer"
            element={<PlaceholderPage title="Authorized Dealer Registration" />}
          />

          <Route
            path="complete-registration/registered-showroom"
            element={
              <PlaceholderPage title="Registered Showroom Registration" />
            }
          />
        </Route>

        {/* 404 Page */}
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
