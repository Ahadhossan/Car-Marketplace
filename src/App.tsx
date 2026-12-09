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
import ShowroomsPage from "./features/dealers/pages/ShowroomsPage";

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
import CustomerChangePasswordPage from "./features/customer/auth/pages/CustomerChangePasswordPage";
import CustomerProtectedRoute from "./features/customer/auth/components/CustomerProtectedRoute";
import CustomerAccountPage from "./features/customer/account/pages/CustomerAccountPage";

// Dealer Authentication
import DealerLoginPage from "./features/dealer/auth/pages/DealerLoginPage";
import DealerRegisterPage from "./features/dealer/auth/pages/DealerRegisterPage";
import DealerChangePasswordPage from "./features/dealer/auth/pages/DealerChangePasswordPage";

// Dealer Dashboard
import DealerDashboardPage from "./features/dealer/dashboard/pages/DealerDashboardPage";
import DealerDashboardLayout from "./features/dealer/dashboard/layouts/DealerDashboardLayout";
import AddNewCarPage from "./features/dealer/dashboard/pages/AddNewCarPage";
import BrandAuthorizationPage from "./features/dealer/dashboard/pages/BrandAuthorizationPage";
import OffersPromotionsPage from "./features/dealer/dashboard/pages/OffersPromotionsPage";
import BusinessDocumentsPage from "./features/dealer/dashboard/pages/BusinessDocumentsPage";
import DealerInventoryPage from "./features/dealer/dashboard/pages/DealerInventoryPage";
import DealerBookingsPage from "./features/dealer/dashboard/pages/DealerBookingsPage";

// Dealer Registration
import DealerRegistrationCategoryPage from "./features/dealer/registration/pages/DealerRegistrationCategoryPage";
import AuthorizedDealerRegistrationPage from "./features/dealer/registration/pages/AuthorizedDealerRegistrationPage";
import RegisteredShowroomRegistrationPage from "./features/dealer/registration/pages/RegisteredShowroomRegistrationPage";

// Admin
import AdminLoginPage from "./features/admin/auth/pages/AdminLoginPage";
import ProtectedAdminRoute from "./features/admin/auth/components/ProtectedAdminRoute";
import AdminLayout from "./features/admin/layouts/AdminLayout";
import AdminDashboardPage from "./features/admin/pages/AdminDashboardPage";
import AdminBookingManagementPage from "./features/admin/pages/AdminBookingManagementPage";
import AdminPromotionManagementPage from "./features/admin/pages/AdminPromotionManagementPage";
import AdminDealerApplicationsPage from "./features/admin/pages/AdminDealerApplicationsPage";
import AdminDealersPage from "./features/admin/pages/AdminDealersPage";
import AdminProfilePage from "./features/admin/pages/AdminProfilePage";
import AdminCustomerAccountsPage from "./features/admin/pages/AdminCustomerAccountsPage";
import AdminAuthorizedDealerAccountsPage from "./features/admin/pages/AdminAuthorizedDealerAccountsPage";
import AdminShowroomAccountsPage from "./features/admin/pages/AdminShowroomAccountsPage";
import AdminPasswordResetHistoryPage from "./features/admin/pages/AdminPasswordResetHistoryPage";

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

          {/* Protected Customer Bookings */}
          <Route
            path="/my-bookings"
            element={
              <CustomerProtectedRoute>
                <MyBookingsPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Car Comparison */}
          <Route path="/compare" element={<ComparisonPage />} />

          {/* Wishlist */}
          <Route path="/wishlist" element={<WishlistPage />} />

          {/* Used Cars Marketplace */}
          <Route path="/cars" element={<UsedCarsPage />} />
          <Route path="/cars/:slug" element={<UsedCarDetailsPage />} />

          {/* Dealer and Showroom Directory */}
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/dealers/:slug" element={<DealerDetailsPage />} />
          <Route path="/showrooms" element={<ShowroomsPage />} />

          {/* Customer Authentication */}
          <Route path="/customer/login" element={<CustomerLoginPage />} />
          <Route path="/customer/register" element={<CustomerRegisterPage />} />

          <Route
            path="/customer/change-password"
            element={<CustomerChangePasswordPage />}
          />

          {/* Protected Customer Account */}
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <CustomerAccountPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Dealer Authentication */}
          <Route path="/dealer/login" element={<DealerLoginPage />} />
          <Route path="/dealer/register" element={<DealerRegisterPage />} />

          {/* Dealer Forced Password Change */}
          <Route
            path="/dealer/change-password"
            element={<DealerChangePasswordPage />}
          />

          {/* Used Car Selling */}
          <Route path="/sell-car" element={<SellCarPage />} />

          <Route
            path="/sell-car/create"
            element={
              <CustomerProtectedRoute>
                <CreateCarListingPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Other Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Panel */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />

            {/* Admin Dashboard */}
            <Route path="dashboard" element={<AdminDashboardPage />} />

            {/* Booking Management */}
            <Route path="bookings" element={<AdminBookingManagementPage />} />

            {/* Promotion Management */}
            <Route
              path="promotions"
              element={<AdminPromotionManagementPage />}
            />

            {/* Accounts Overview */}
            <Route
              path="accounts/customers"
              element={<AdminCustomerAccountsPage />}
            />

            <Route
              path="accounts/authorized-dealers"
              element={<AdminAuthorizedDealerAccountsPage />}
            />

            <Route
              path="accounts/showrooms"
              element={<AdminShowroomAccountsPage />}
            />

            {/* Password Reset History */}
            <Route
              path="password-reset-history"
              element={<AdminPasswordResetHistoryPage />}
            />

            {/* Dealer Applications */}
            <Route
              path="dealer-applications"
              element={<AdminDealerApplicationsPage />}
            />

            {/* Approved Dealers */}
            <Route path="dealers" element={<AdminDealersPage />} />

            {/* Admin Profile */}
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        {/* Dealer Portal Layout */}
        <Route path="/dealer/dashboard" element={<DealerDashboardLayout />}>
          <Route index element={<DealerDashboardPage />} />

          <Route path="add-car" element={<AddNewCarPage />} />

          <Route path="authorization" element={<BrandAuthorizationPage />} />

          {/* Dealer Promotions */}
          <Route path="promotions" element={<OffersPromotionsPage />} />

          <Route path="documents" element={<BusinessDocumentsPage />} />

          <Route path="inventory" element={<DealerInventoryPage />} />

          {/* Dealer / Showroom Bookings */}
          <Route path="bookings" element={<DealerBookingsPage />} />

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
            element={<AuthorizedDealerRegistrationPage />}
          />

          <Route
            path="complete-registration/registered-showroom"
            element={<RegisteredShowroomRegistrationPage />}
          />
        </Route>

        {/* 404 Page */}
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
