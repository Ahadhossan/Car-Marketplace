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

// Motorcycles
import NewMotorcyclesPage from "./features/motorcycles/pages/NewMotorcyclesPage";
import UsedMotorcyclesPage from "./features/motorcycles/pages/UsedMotorcyclesPage";
import MotorcycleDetailsPage from "./features/motorcycles/pages/MotorcycleDetailsPage";
import MotorcycleSellPage from "./features/motorcycles/pages/MotorcycleSellPage";
import MotorcycleMyListingsPage from "./features/motorcycles/pages/MotorcycleMyListingsPage";
import MotorcycleEditPage from "./features/motorcycles/pages/MotorcycleEditPage";

// Dealer and Showroom Directory
import DealerDetailsPage from "./features/dealers/pages/DealerDetailsPage";
import DealersPage from "./features/dealers/pages/DealersPage";
import ShowroomsPage from "./features/dealers/pages/ShowroomsPage";
import ShowroomDetailsPage from "./features/dealers/pages/ShowroomDetailsPage";

// Public Promotions
import PromotionsPage from "./features/promotions/pages/PromotionsPage";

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
import MyCarListingsPage from "./features/customer/account/pages/MyCarListingsPage";
import SavedSearchesPage from "./features/customer/account/pages/SavedSearchesPage";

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
import DealerProfilePage from "./features/dealer/dashboard/pages/DealerProfilePage";
import ShowroomProfilePage from "./features/dealer/dashboard/pages/ShowroomProfilePage";

// Car Offers Management
import DealerOffersPage from "./features/offer/pages/DealerOffersPage";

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
        {/* Main Website Layout */}
        <Route element={<MainLayout />}>
          {/* Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* New Cars Marketplace */}
          <Route path="/new-cars" element={<NewCarsPage />} />
          <Route path="/new-cars/:slug" element={<NewCarDetailsPage />} />
          <Route path="/new-cars/:slug/book" element={<BookingPage />} />

          {/* Test Drive */}
          <Route
            path="/new-cars/:slug/test-drive"
            element={<TestDrivePage />}
          />

          {/* Used Cars Marketplace */}
          <Route path="/cars" element={<UsedCarsPage />} />
          <Route path="/cars/:slug" element={<UsedCarDetailsPage />} />

          {/* New Motorcycles Marketplace */}
          <Route path="/new-motorcycles" element={<NewMotorcyclesPage />} />

          {/* Used Motorcycles Marketplace */}
          <Route path="/motorcycles" element={<UsedMotorcyclesPage />} />

          {/* Motorcycle Details */}
          <Route
            path="/new-motorcycles/:slug"
            element={<MotorcycleDetailsPage />}
          />
          <Route
            path="/motorcycles/:slug"
            element={<MotorcycleDetailsPage />}
          />

          {/* Motorcycle Listing Edit */}
          <Route
            path="/new-motorcycles/:slug/edit"
            element={<MotorcycleEditPage />}
          />
          <Route
            path="/motorcycles/:slug/edit"
            element={<MotorcycleEditPage />}
          />

          {/* Motorcycle Selling */}
          <Route path="/sell-motorcycle" element={<MotorcycleSellPage />} />

          {/* Motorcycle My Listings */}
          <Route
            path="/account/my-motorcycle-listings"
            element={<MotorcycleMyListingsPage />}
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

          {/* Car and Motorcycle Comparison */}
          <Route path="/compare" element={<ComparisonPage />} />

          {/* Customer Wishlist */}
          <Route
            path="/wishlist"
            element={
              <CustomerProtectedRoute>
                <WishlistPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Dealer Directory and Profiles */}
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/dealers/:slug" element={<DealerDetailsPage />} />

          {/* Showroom Directory and Profiles */}
          <Route path="/showrooms" element={<ShowroomsPage />} />
          <Route path="/showrooms/:slug" element={<ShowroomDetailsPage />} />

          {/* Public Promotions */}
          <Route path="/promotions" element={<PromotionsPage />} />

          {/* Customer Authentication */}
          <Route path="/customer/login" element={<CustomerLoginPage />} />
          <Route path="/customer/register" element={<CustomerRegisterPage />} />
          <Route
            path="/customer/change-password"
            element={<CustomerChangePasswordPage />}
          />

          {/* Customer Account */}
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <CustomerAccountPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Customer Saved Searches */}
          <Route
            path="/account/saved-searches"
            element={
              <CustomerProtectedRoute>
                <SavedSearchesPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Customer Used Car Listings */}
          <Route
            path="/account/my-listings"
            element={
              <CustomerProtectedRoute>
                <MyCarListingsPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Individual Seller Car Offers */}
          <Route
            path="/seller/offers"
            element={
              <CustomerProtectedRoute>
                <DealerOffersPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Dealer Authentication */}
          <Route path="/dealer/login" element={<DealerLoginPage />} />
          <Route path="/dealer/register" element={<DealerRegisterPage />} />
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

          {/* General Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Admin Authentication */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Panel */}
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />

            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="bookings" element={<AdminBookingManagementPage />} />
            <Route
              path="promotions"
              element={<AdminPromotionManagementPage />}
            />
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
            <Route
              path="password-reset-history"
              element={<AdminPasswordResetHistoryPage />}
            />
            <Route
              path="dealer-applications"
              element={<AdminDealerApplicationsPage />}
            />
            <Route path="dealers" element={<AdminDealersPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        {/* Dealer Portal Layout */}
        <Route path="/dealer/dashboard" element={<DealerDashboardLayout />}>
          <Route index element={<DealerDashboardPage />} />

          {/* Add New Car */}
          <Route path="add-new-car" element={<AddNewCarPage />} />

          {/* Add New Motorcycle */}
          <Route path="add-motorcycle" element={<MotorcycleSellPage />} />

          {/* Legacy Route */}
          <Route
            path="add-car"
            element={<Navigate to="/dealer/dashboard/add-new-car" replace />}
          />

          {/* Dealer Business Management */}
          <Route path="authorization" element={<BrandAuthorizationPage />} />
          <Route path="promotions" element={<OffersPromotionsPage />} />
          <Route path="documents" element={<BusinessDocumentsPage />} />
          <Route path="inventory" element={<DealerInventoryPage />} />
          <Route path="bookings" element={<DealerBookingsPage />} />
          <Route path="inquiries" element={<DealerInquiriesPage />} />

          {/* Motorcycle Listings */}
          <Route path="motorcycles" element={<MotorcycleMyListingsPage />} />

          {/* Car Offers Management */}
          <Route path="car-offers" element={<DealerOffersPage />} />

          <Route path="test-drives" element={<DealerTestDrivesPage />} />

          {/* Dealer Profile Settings */}
          <Route path="profile" element={<DealerProfilePage />} />

          {/* Showroom Profile Settings */}
          <Route path="showroom-profile" element={<ShowroomProfilePage />} />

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
