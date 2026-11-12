import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Footer4 from "../Shared/Footer/Footer4";
import Navbar5 from "../Shared/Navbar/Navbar5";
import ScrollToTop from "../Shared/ScrollToTop/ScrollToTop";

const Main5 = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <Navbar5 />
      <ScrollToTop />
      <div>
        <Outlet />
      </div>
      <Footer4 />
    </>
  );
};
export default Main5;
