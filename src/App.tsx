import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./features/home/pages/HomePage";
import PlaceholderPage from "./components/common/PlaceholderPage";
import ThemeProvider from "./app/ThemeProvider";

// Parts & Accessories
import PartsHomePage from "./features/parts/pages/PartsHomePage";
import PartDetailsPage from "./features/parts/pages/PartDetailsPage";

// Car Parts
import EngineMechanicalPage from "./features/parts/pages/car/EngineMechanicalPage";
import ElectricalElectronicsPage from "./features/parts/pages/car/ElectricalElectronicsPage";
import ExteriorBodyPartsPage from "./features/parts/pages/car/ExteriorBodyPartsPage";
import InteriorComfortPage from "./features/parts/pages/car/InteriorComfortPage";
import WheelsTyresPage from "./features/parts/pages/car/WheelsTyresPage";
import BrakesSuspensionPage from "./features/parts/pages/car/BrakesSuspensionPage";
import LubricantsCarePage from "./features/parts/pages/car/LubricantsCarePage";
import SafetyAccessoriesPage from "./features/parts/pages/car/SafetyAccessoriesPage";

// Motorcycle Parts
import MotorcycleEngineMechanicalPage from "./features/parts/pages/motorcycle/EngineMechanicalPage";
import MotorcycleBodyExteriorPage from "./features/parts/pages/motorcycle/BodyExteriorPage";
import MotorcycleTyresWheelsBrakesPage from "./features/parts/pages/motorcycle/TyresWheelsBrakesPage";
import MotorcycleHelmetsRidingGearPage from "./features/parts/pages/motorcycle/HelmetsRidingGearPage";
import MotorcycleElectricalLightingPage from "./features/parts/pages/motorcycle/ElectricalLightingPage";
import MotorcycleLubricantsAccessoriesPage from "./features/parts/pages/motorcycle/LubricantsAccessoriesPage";

// Bicycle Parts
import BicycleFramesForksPage from "./features/parts/pages/bicycle/FramesForksPage";
import BicycleChainsGearsPedalsPage from "./features/parts/pages/bicycle/ChainsGearsPedalsPage";
import BicycleBrakesWheelsPage from "./features/parts/pages/bicycle/BrakesWheelsPage";
import BicycleSaddlesHandlebarsPage from "./features/parts/pages/bicycle/SaddlesHandlebarsPage";
import BicycleLightsSafetyPage from "./features/parts/pages/bicycle/LightsSafetyPage";
import BicycleRepairToolsKitsPage from "./features/parts/pages/bicycle/RepairToolsKitsPage";

// Tools & Workshop
import ToolsWorkshopEquipmentPage from "./features/parts/pages/tools/ToolsWorkshopEquipmentPage";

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

// Bicycles
import NewBicyclesPage from "./features/bicycles/pages/NewBicyclesPage";
import UsedBicyclesPage from "./features/bicycles/pages/UsedBicyclesPage";
import BicycleDetailsPage from "./features/bicycles/pages/BicycleDetailsPage";
import BicycleSellPage from "./features/bicycles/pages/BicycleSellPage";
import BicycleMyListingsPage from "./features/bicycles/pages/BicycleMyListingsPage";
import BicycleEditPage from "./features/bicycles/pages/BicycleEditPage";

// Dealer and Showroom Directory
import DealerDetailsPage from "./features/dealers/pages/DealerDetailsPage";
import DealersPage from "./features/dealers/pages/DealersPage";
import ShowroomsPage from "./features/showrooms/pages/ShowroomsPage";
import ShowroomDetailsPage from "./features/showrooms/pages/ShowroomDetailsPage";
import MotorcycleShowroomsPage from "./features/showrooms/pages/MotorcycleShowroomsPage";
import BicycleShopsPage from "./features/shops/pages/BicycleShopsPage";
import BicycleShopProfilePage from "./features/shops/pages/BicycleShopProfilePage";
import PartsShopsPage from "./features/shops/pages/PartsShopsPage";
import PartsShopProfilePage from "./features/shops/pages/PartsShopProfilePage";
import MultiCategoryShopsPage from "./features/shops/pages/MultiCategoryShopsPage";
import MultiCategoryShopProfilePage from "./features/shops/pages/MultiCategoryShopProfilePage";
import ServiceProviderProfilePage from "./features/services/pages/ServiceProviderProfilePage";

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

// Authorized Dealer Authentication
import DealerLoginPage from "./features/dealer/auth/pages/DealerLoginPage";
import DealerRegisterPage from "./features/dealer/auth/pages/DealerRegisterPage";
import DealerChangePasswordPage from "./features/dealer/auth/pages/DealerChangePasswordPage";

// Registered Showroom Authentication
import ShowroomLoginPage from "./features/dealer/auth/pages/ShowroomLoginPage";
import ShowroomRegisterPage from "./features/dealer/auth/pages/ShowroomRegisterPage";

// Dealer / Showroom Dashboard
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
// Services

import ServicesHomePage from "./features/services/pages/ServicesHomePage";
import VehicleInspectionPage from "./features/services/pages/VehicleInspectionPage";
import VehicleRepairPage from "./features/services/pages/VehicleRepairPage";
import EngineDiagnosticsPage from "./features/services/pages/EngineDiagnosticsPage";
import ElectricalServicesPage from "./features/services/pages/ElectricalServicesPage";
import ACServicesPage from "./features/services/pages/ACServicesPage";
import BodyPaintPage from "./features/services/pages/BodyPaintPage";
import DetailingPage from "./features/services/pages/DetailingPage";
import CarWashPage from "./features/services/pages/CarWashPage";
import TyreWheelServicesPage from "./features/services/pages/TyreWheelServicesPage";
import BatteryServicesPage from "./features/services/pages/BatteryServicesPage";
import GlassServicesPage from "./features/services/pages/GlassServicesPage";
import VehicleMaintenancePage from "./features/services/pages/VehicleMaintenancePage";
import AccessoriesInstallationPage from "./features/services/pages/AccessoriesInstallationPage";
import MotorcycleServicesPage from "./features/services/pages/MotorcycleServicesPage";
import BicycleServicesPage from "./features/services/pages/BicycleServicesPage";
import ServiceDetailsPage from "./features/services/pages/ServiceDetailsPage";
function App() {
  return (
    <ThemeProvider>
      <Routes>
        {/* =====================================================
            PUBLIC WEBSITE
        ===================================================== */}

        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />

          {/* CARS */}
          <Route path="/new-cars" element={<NewCarsPage />} />
          <Route path="/new-cars/:slug" element={<NewCarDetailsPage />} />
          <Route path="/new-cars/:slug/book" element={<BookingPage />} />

          <Route
            path="/new-cars/:slug/test-drive"
            element={<TestDrivePage />}
          />

          <Route path="/cars" element={<UsedCarsPage />} />
          <Route path="/cars/:slug" element={<UsedCarDetailsPage />} />

          {/* MOTORCYCLES */}
          <Route path="/new-motorcycles" element={<NewMotorcyclesPage />} />
          <Route path="/motorcycles" element={<UsedMotorcyclesPage />} />

          <Route
            path="/new-motorcycles/:slug"
            element={<MotorcycleDetailsPage />}
          />

          <Route
            path="/motorcycles/:slug"
            element={<MotorcycleDetailsPage />}
          />

          <Route
            path="/new-motorcycles/:slug/edit"
            element={<MotorcycleEditPage />}
          />

          <Route
            path="/motorcycles/:slug/edit"
            element={<MotorcycleEditPage />}
          />

          <Route path="/sell-motorcycle" element={<MotorcycleSellPage />} />

          {/* BICYCLES */}
          <Route path="/new-bicycles" element={<NewBicyclesPage />} />
          <Route path="/new-bicycles/:slug" element={<BicycleDetailsPage />} />

          <Route
            path="/new-bicycles/:slug/edit"
            element={<BicycleEditPage />}
          />

          <Route path="/bicycles" element={<UsedBicyclesPage />} />
          <Route path="/bicycles/:slug" element={<BicycleDetailsPage />} />

          <Route path="/bicycles/:slug/edit" element={<BicycleEditPage />} />

          <Route path="/sell-bicycle" element={<BicycleSellPage />} />

          {/* =====================================================
              PARTS & ACCESSORIES
          ===================================================== */}

          <Route path="/parts" element={<PartsHomePage />} />

          {/* CAR PARTS */}
          <Route
            path="/parts/car/engine-mechanical"
            element={<EngineMechanicalPage />}
          />

          <Route
            path="/parts/car/electrical-electronics"
            element={<ElectricalElectronicsPage />}
          />

          <Route
            path="/parts/car/exterior-body-parts"
            element={<ExteriorBodyPartsPage />}
          />

          <Route
            path="/parts/car/interior-comfort"
            element={<InteriorComfortPage />}
          />

          <Route path="/parts/car/wheels-tyres" element={<WheelsTyresPage />} />

          <Route
            path="/parts/car/brakes-suspension"
            element={<BrakesSuspensionPage />}
          />

          <Route
            path="/parts/car/lubricants-care"
            element={<LubricantsCarePage />}
          />

          <Route
            path="/parts/car/safety-accessories"
            element={<SafetyAccessoriesPage />}
          />

          {/* MOTORCYCLE PARTS */}
          <Route
            path="/parts/motorcycle/engine-mechanical"
            element={<MotorcycleEngineMechanicalPage />}
          />

          <Route
            path="/parts/motorcycle/body-exterior"
            element={<MotorcycleBodyExteriorPage />}
          />

          <Route
            path="/parts/motorcycle/tyres-wheels-brakes"
            element={<MotorcycleTyresWheelsBrakesPage />}
          />

          <Route
            path="/parts/motorcycle/helmets-riding-gear"
            element={<MotorcycleHelmetsRidingGearPage />}
          />

          <Route
            path="/parts/motorcycle/electrical-electronics"
            element={<MotorcycleElectricalLightingPage />}
          />

          <Route
            path="/parts/motorcycle/lubricants-accessories"
            element={<MotorcycleLubricantsAccessoriesPage />}
          />

          {/* BICYCLE PARTS */}
          <Route
            path="/parts/bicycle/frames-forks"
            element={<BicycleFramesForksPage />}
          />

          <Route
            path="/parts/bicycle/chains-gears-pedals"
            element={<BicycleChainsGearsPedalsPage />}
          />

          <Route
            path="/parts/bicycle/brakes-wheels"
            element={<BicycleBrakesWheelsPage />}
          />

          <Route
            path="/parts/bicycle/saddles-handlebars"
            element={<BicycleSaddlesHandlebarsPage />}
          />

          <Route
            path="/parts/bicycle/lights-safety"
            element={<BicycleLightsSafetyPage />}
          />

          <Route
            path="/parts/bicycle/repair-tools-kits"
            element={<BicycleRepairToolsKitsPage />}
          />

          {/* TOOLS & WORKSHOP */}
          <Route path="/parts/tools" element={<ToolsWorkshopEquipmentPage />} />

          {/* PRODUCT DETAILS */}
          <Route path="/products/:slug" element={<PartDetailsPage />} />

          {/* SHOWROOMS & SHOPS */}
          <Route path="/showrooms" element={<ShowroomsPage />} />
          <Route path="/showrooms/:slug" element={<ShowroomDetailsPage />} />

          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/dealers/:slug" element={<DealerDetailsPage />} />

          <Route
            path="/shops"
            element={<PlaceholderPage title="Showrooms & Shops" />}
          />

          <Route
            path="/shops/motorcycle-showrooms"
            element={<MotorcycleShowroomsPage />}
          />

          <Route path="/shops/bicycle-shops" element={<BicycleShopsPage />} />
          <Route
            path="/shops/bicycle/:slug"
            element={<BicycleShopProfilePage />}
          />
          <Route path="/shops/bicycle" element={<BicycleShopsPage />} />
          <Route path="/shops/parts" element={<PartsShopsPage />} />

          <Route path="/shops/parts/:slug" element={<PartsShopProfilePage />} />

          <Route
            path="/shops/multi-category"
            element={<MultiCategoryShopsPage />}
          />

          <Route
            path="/shops/multi-category/:slug"
            element={<MultiCategoryShopProfilePage />}
          />

          <Route
            path="/shops/:slug"
            element={<PlaceholderPage title="Shop Profile" />}
          />

          {/* SERVICES */}
          <Route path="/services" element={<ServicesHomePage />} />

          {/* SERVICE CATEGORY PAGES */}
          <Route
            path="/services/vehicle-inspection"
            element={<VehicleInspectionPage />}
          />

          <Route
            path="/services/vehicle-repair"
            element={<VehicleRepairPage />}
          />

          <Route
            path="/services/engine-diagnostics"
            element={<EngineDiagnosticsPage />}
          />

          <Route
            path="/services/electrical-services"
            element={<ElectricalServicesPage />}
          />

          <Route path="/services/ac-services" element={<ACServicesPage />} />
          <Route path="/services/body-paint" element={<BodyPaintPage />} />
          <Route path="/services/detailing" element={<DetailingPage />} />
          <Route path="/services/car-wash" element={<CarWashPage />} />
          <Route
            path="/services/tyre-wheel-services"
            element={<TyreWheelServicesPage />}
          />
          <Route
            path="/services/battery-services"
            element={<BatteryServicesPage />}
          />
          <Route
            path="/services/glass-services"
            element={<GlassServicesPage />}
          />
          <Route
            path="/services/vehicle-maintenance"
            element={<VehicleMaintenancePage />}
          />
          <Route
            path="/services/accessories-installation"
            element={<AccessoriesInstallationPage />}
          />
          <Route
            path="/services/motorcycle-services"
            element={<MotorcycleServicesPage />}
          />
          <Route
            path="/services/bicycle-services"
            element={<BicycleServicesPage />}
          />
          {/* Other category pages will be added individually. */}
          <Route
            path="/services/:category"
            element={<PlaceholderPage title="Service Category" />}
          />

          {/* SERVICE DETAILS */}
          <Route
            path="/services/details/:slug"
            element={<ServiceDetailsPage />}
          />

          {/* SERVICE PROVIDER PROFILE */}
          <Route
            path="/services/provider/:slug"
            element={<ServiceProviderProfilePage />}
          />

          {/* BOOKINGS & CUSTOMER ACTIONS */}
          <Route
            path="/booking/confirmation/:reference"
            element={<BookingConfirmationPage />}
          />

          <Route
            path="/my-bookings"
            element={<Navigate to="/account" replace />}
          />

          <Route
            path="/my-inquiries"
            element={<Navigate to="/account" replace />}
          />

          {/* DISCOVERY TOOLS */}
          <Route path="/compare" element={<ComparisonPage />} />

          <Route
            path="/wishlist"
            element={
              <CustomerProtectedRoute>
                <WishlistPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/saved-searches"
            element={<Navigate to="/account/saved-searches" replace />}
          />

          <Route path="/promotions" element={<PromotionsPage />} />

          {/* CUSTOMER AUTHENTICATION */}
          <Route path="/customer/login" element={<CustomerLoginPage />} />

          <Route path="/customer/register" element={<CustomerRegisterPage />} />

          <Route
            path="/customer/change-password"
            element={<CustomerChangePasswordPage />}
          />

          {/* CUSTOMER ACCOUNT */}
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <CustomerAccountPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/saved-searches"
            element={
              <CustomerProtectedRoute>
                <SavedSearchesPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/my-listings"
            element={
              <CustomerProtectedRoute>
                <MyCarListingsPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/my-motorcycle-listings"
            element={
              <CustomerProtectedRoute>
                <MotorcycleMyListingsPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/my-bicycle-listings"
            element={
              <CustomerProtectedRoute>
                <BicycleMyListingsPage />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/orders"
            element={
              <CustomerProtectedRoute>
                <PlaceholderPage title="My Orders" />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/service-appointments"
            element={
              <CustomerProtectedRoute>
                <PlaceholderPage title="My Service Appointments" />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/account/notifications"
            element={
              <CustomerProtectedRoute>
                <PlaceholderPage title="My Notifications" />
              </CustomerProtectedRoute>
            }
          />

          <Route
            path="/seller/offers"
            element={
              <CustomerProtectedRoute>
                <DealerOffersPage />
              </CustomerProtectedRoute>
            }
          />

          {/* CAR SELLING */}
          <Route path="/sell-car" element={<SellCarPage />} />

          <Route
            path="/sell-car/create"
            element={
              <CustomerProtectedRoute>
                <CreateCarListingPage />
              </CustomerProtectedRoute>
            }
          />

          {/* GENERAL PAGES */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* =====================================================
            AUTHENTICATION
        ===================================================== */}

        {/* AUTHORIZED DEALER */}
        <Route path="/dealer/login" element={<DealerLoginPage />} />
        <Route path="/dealer/register" element={<DealerRegisterPage />} />

        <Route
          path="/dealer/change-password"
          element={<DealerChangePasswordPage />}
        />

        {/* REGISTERED SHOWROOM */}
        <Route path="/showroom/login" element={<ShowroomLoginPage />} />
        <Route path="/showroom/register" element={<ShowroomRegisterPage />} />

        {/* ADMIN AUTHENTICATION */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* =====================================================
            PROTECTED ADMIN PANEL
        ===================================================== */}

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

        {/* =====================================================
            SHARED DEALER / SHOWROOM DASHBOARD
        ===================================================== */}

        <Route path="/dealer/dashboard" element={<DealerDashboardLayout />}>
          <Route index element={<DealerDashboardPage />} />

          {/* CAR INVENTORY */}
          <Route path="add-new-car" element={<AddNewCarPage />} />

          {/* MOTORCYCLE INVENTORY */}
          <Route path="add-motorcycle" element={<MotorcycleSellPage />} />

          {/* BICYCLE INVENTORY */}
          <Route path="add-bicycle" element={<BicycleSellPage />} />

          {/* LEGACY ROUTE */}
          <Route
            path="add-car"
            element={<Navigate to="/dealer/dashboard/add-new-car" replace />}
          />

          {/* BUSINESS MANAGEMENT */}
          <Route path="authorization" element={<BrandAuthorizationPage />} />
          <Route path="promotions" element={<OffersPromotionsPage />} />
          <Route path="documents" element={<BusinessDocumentsPage />} />
          <Route path="inventory" element={<DealerInventoryPage />} />
          <Route path="bookings" element={<DealerBookingsPage />} />
          <Route path="inquiries" element={<DealerInquiriesPage />} />

          {/* MOTORCYCLE LISTINGS */}
          <Route path="motorcycles" element={<MotorcycleMyListingsPage />} />

          {/* BICYCLE LISTINGS */}
          <Route path="bicycles" element={<BicycleMyListingsPage />} />

          {/* OFFERS & TEST DRIVES */}
          <Route path="car-offers" element={<DealerOffersPage />} />
          <Route path="test-drives" element={<DealerTestDrivesPage />} />

          {/* BUSINESS PROFILES */}
          <Route path="profile" element={<DealerProfilePage />} />
          <Route path="showroom-profile" element={<ShowroomProfilePage />} />

          {/* REGISTRATION COMPLETION */}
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

        {/* 404 */}
        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
