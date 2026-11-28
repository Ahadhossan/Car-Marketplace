import { Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import HomePage from "./features/home/HomePage";
import PlaceholderPage from "./components/common/PlaceholderPage";
import ThemeProvider from "./app/ThemeProvider";
import NewCarsPage from "./features/new-cars/pages/NewCarsPage";
import UsedCarsPage from "./features/used-cars/pages/UsedCarsPage";
import UsedCarDetailsPage from "./features/used-cars/pages/UsedCarDetailsPage";
import NewCarDetailsPage from "./features/new-cars/pages/NewCarDetailsPage";
import DealerDetailsPage from "./features/dealers/pages/DealerDetailsPage";
import BookingPage from "./features/new-cars/pages/BookingPage";
import BookingConfirmationPage from "./features/new-cars/pages/BookingConfirmationPage";
import MyBookingsPage from "./features/new-cars/pages/MyBookingsPage";
import WishlistPage from "./features/wishlist/pages/WishlistPage";
import ComparisonPage from "./features/comparison/pages/ComparisonPage";
import DealersPage from "./features/dealers/pages/DealersPage";
import SellCarPage from "./features/sell-car/pages/SellCarPage";
import AboutPage from "./features/About/pages/AboutPage";
import ContactPage from "./features/contact/pages/ContactPage";

function App() {
  return (
    <ThemeProvider>
      <Routes>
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

          {/* Dealer Portal */}
          <Route
            path="/dealer/register"
            element={<PlaceholderPage title="Dealer Registration" />}
          />
          <Route
            path="/dealer/dashboard"
            element={<PlaceholderPage title="Dealer Dashboard" />}
          />
          <Route
            path="/dealer/dashboard/add-car"
            element={<PlaceholderPage title="Add New Car" />}
          />
          <Route
            path="/dealer/dashboard/inventory"
            element={<PlaceholderPage title="Dealer Inventory" />}
          />
          <Route
            path="/dealer/dashboard/inquiries"
            element={<PlaceholderPage title="Dealer Inquiries" />}
          />
          <Route
            path="/dealer/dashboard/test-drives"
            element={<PlaceholderPage title="Test Drive Requests" />}
          />
          <Route
            path="/dealer/dashboard/profile"
            element={<PlaceholderPage title="Dealer Profile Settings" />}
          />

          {/* Other pages */}
          <Route path="/sell-car" element={<SellCarPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="*" element={<PlaceholderPage title="Page Not Found" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
