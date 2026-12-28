import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Footer from "../Shared/Footer/Footer";
import Navbar from "../Shared/Navbar/Navbar";
import BottomNav from "../Shared/Navbar/BottomNav";
import ScrollToTop from "../Shared/ScrollToTop/ScrollToTop";
import InstallPrompt from "../Components/PWA/InstallPrompt";

const Main = () => {
  const { pathname } = useLocation();

  // Auto scroll ke atas setiap kali halaman berubah
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant", // Langsung ke atas tanpa smooth scroll
    });
  }, [pathname]);

  return (
    <>
      <Navbar />
      <BottomNav />
      <ScrollToTop />
      <div>
        <Outlet />
      </div>
      <Footer />
      <InstallPrompt />
    </>
  );
};
export default Main;
