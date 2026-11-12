import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Footer from "../Shared/Footer/Footer";
import Navbar from "../Shared/Navbar/Navbar";
import ScrollToTop from "../Shared/ScrollToTop/ScrollToTop";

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
      <ScrollToTop />
      <div>
        <Outlet />
      </div>
      <Footer />
    </>
  );
};
export default Main;
