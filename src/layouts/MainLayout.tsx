import { Outlet } from "react-router-dom";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import FloatingCompareBar from "../features/comparison/components/FloatingCompareBar";

function MainLayout() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)] transition-colors duration-300">
      <Navbar />

      <main className="min-h-[70vh]">
        <Outlet />
      </main>

      <Footer />

      <FloatingCompareBar />
    </div>
  );
}

export default MainLayout;
