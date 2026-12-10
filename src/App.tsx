import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./features/home/pages/HomePage";
import PlaceholderPage from "./components/common/PlaceholderPage";
import ThemeProvider from "./app/ThemeProvider";

// New Cars
import NewCarsPage from "./features/new-cars/pages/NewCarsPage";
import NewCarDetailsPage from "./features/new-cars/pages/NewCarDetailsPage";
import BookingPage from "./features/new-cars/pages/NewCarBookingPage";
import BookingConfirmationPage from "./features/new-cars/pages/BookingConfirmationPage";

// Test Drive
import TestDrivePage from "./features/test-drive/pages/TestDrivePage";

// Used Cars
import UsedCarsPage from "./features/used-cars/pages/UsedCarsPage";
import UsedCarDetailsPage from "./features/used-cars/pages/UsedCarDetailsPage";

// Dealer and Showroom Directory
import DealerDetailsPage from "./features/dealers/pages/DealerDetailsPage";
import DealersPage from "./features/dealers/pages/DealersPage";
import ShowroomsPage from "./features/dealers/pages/ShowroomsPage";
import ShowroomDetailsPage from "./features/dealers/pages/ShowroomDetailsPage";

// Wishlist and Comparison
import WishlistPage from "./features/wishlist/pages/WishlistPage";
import ComparisonPage from "./features/comparison/pages/ComparisonPage";

// Sell Car
import SellCarPage from "./features/sell-car/pages/SellCarPage";
import CreateCarListingPage from "./features/sell-car/pages/CreateCarListingPage";

// General Pages
import AboutPage from "./features/About/pages/AboutPage";
import ContactPage from "./features/contact/pages/ContactPage";

// Customer Authentication
import CustomerLoginPage from "./features/customer/auth/pages/CustomerLoginPage";
import CustomerRegisterPage from "./features/customer/auth/pages/CustomerRegisterPage";
import CustomerChangePasswordPage from "./features/customer/auth/pages/CustomerChangePasswordPage";
import CustomerProtectedRoute from "./features/customer/auth/components/CustomerProtectedRoute";

// Customer Account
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
import DealerTestDrivesPage from "./features/dealer/dashboard/pages/DealerTestDrivesPage";
import DealerInquiriesPage from "./features/dealer/dashboard/pages/DealerInquiriesPage";
// Dealer Registration
import DealerRegistrationCategoryPage from "./features/dealer/registration/pages/DealerRegistrationCategoryPage";
import AuthorizedDealerRegistrationPage from "./features/dealer/registration/pages/AuthorizedDealerRegistrationPage";
import RegisteredShowroomRegistrationPage from "./features/dealer/registration/pages/RegisteredShowroomRegistrationPage";

// Admin Authentication
import AdminLoginPage from "./features/admin/auth/pages/AdminLoginPage";
import ProtectedAdminRoute from "./features/admin/auth/components/ProtectedAdminRoute";

// Admin Panel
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
        {/* =========================================
            Main Website Layout
        ========================================= */}
        <Route element={<MainLayout />}>
          {/* Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* =========================================
              New Cars Marketplace
          ========================================= */}
          <Route path="/new-cars" element={<NewCarsPage />} />

          <Route path="/new-cars/:slug" element={<NewCarDetailsPage />} />

          <Route path="/new-cars/:slug/book" element={<BookingPage />} />

          {/* Test Drive Request */}
          <Route
            path="/new-cars/:slug/test-drive"
            element={<TestDrivePage />}
          />

          {/* Booking Confirmation */}
          <Route
            path="/booking/confirmation/:reference"
            element={<BookingConfirmationPage />}
          />

          {/* Old Customer Dashboard URLs */}
          <Route
            path="/my-bookings"
            element={<Navigate to="/account" replace />}
          />

          <Route
            path="/my-inquiries"
            element={<Navigate to="/account" replace />}
          />

          {/* =========================================
              Car Comparison and Wishlist
          ========================================= */}
          <Route path="/compare" element={<ComparisonPage />} />

          <Route path="/wishlist" element={<WishlistPage />} />

          {/* =========================================
              Used Cars Marketplace
          ========================================= */}
          <Route path="/cars" element={<UsedCarsPage />} />

          <Route path="/cars/:slug" element={<UsedCarDetailsPage />} />

          {/* =========================================
              Dealer Directory and Profiles
          ========================================= */}
          <Route path="/dealers" element={<DealersPage />} />

          <Route path="/dealers/:slug" element={<DealerDetailsPage />} />

          {/* =========================================
              Showroom Directory and Profiles
          ========================================= */}
          <Route path="/showrooms" element={<ShowroomsPage />} />

          <Route path="/showrooms/:slug" element={<ShowroomDetailsPage />} />

          {/* =========================================
              Customer Authentication
          ========================================= */}
          <Route path="/customer/login" element={<CustomerLoginPage />} />

          <Route path="/customer/register" element={<CustomerRegisterPage />} />

          <Route
            path="/customer/change-password"
            element={<CustomerChangePasswordPage />}
          />

          {/* =========================================
              Customer Account
          ========================================= */}
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <CustomerAccountPage />
              </CustomerProtectedRoute>
            }
          />

          {/* =========================================
              Dealer Authentication
          ========================================= */}
          <Route path="/dealer/login" element={<DealerLoginPage />} />

          <Route path="/dealer/register" element={<DealerRegisterPage />} />

          <Route
            path="/dealer/change-password"
            element={<DealerChangePasswordPage />}
          />

          {/* =========================================
              Used Car Selling
          ========================================= */}
          <Route path="/sell-car" element={<SellCarPage />} />

          <Route
            path="/sell-car/create"
            element={
              <CustomerProtectedRoute>
                <CreateCarListingPage />
              </CustomerProtectedRoute>
            }
          />

          {/* =========================================
              General Pages
          ========================================= */}
          <Route path="/about" element={<AboutPage />} />

          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* =========================================
            Admin Authentication
        ========================================= */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* =========================================
            Protected Admin Panel
        ========================================= */}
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

            {/* Customer Accounts */}
            <Route
              path="accounts/customers"
              element={<AdminCustomerAccountsPage />}
            />

            {/* Authorized Dealer Accounts */}
            <Route
              path="accounts/authorized-dealers"
              element={<AdminAuthorizedDealerAccountsPage />}
            />

            {/* Showroom Accounts */}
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

        {/* =========================================
            Dealer Portal Layout
        ========================================= */}
        <Route path="/dealer/dashboard" element={<DealerDashboardLayout />}>
          <Route index element={<DealerDashboardPage />} />

          {/* New Car Management */}
          <Route path="add-new-car" element={<AddNewCarPage />} />

          {/* Legacy Route */}
          <Route
            path="add-car"
            element={<Navigate to="/dealer/dashboard/add-new-car" replace />}
          />

          {/* Brand Authorization */}
          <Route path="authorization" element={<BrandAuthorizationPage />} />

          {/* Promotions */}
          <Route path="promotions" element={<OffersPromotionsPage />} />

          {/* Business Documents */}
          <Route path="documents" element={<BusinessDocumentsPage />} />

          {/* Inventory */}
          <Route path="inventory" element={<DealerInventoryPage />} />

          {/* Bookings */}
          <Route path="bookings" element={<DealerBookingsPage />} />

          {/* Inquiries */}
          <Route path="inquiries" element={<DealerInquiriesPage />} />

          {/* Test Drives */}
          <Route path="test-drives" element={<DealerTestDrivesPage />} />

          {/* Dealer Profile Settings */}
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

        {/* =========================================
            404 Page
        ========================================= */}
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
