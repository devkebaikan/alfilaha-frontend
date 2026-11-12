import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Footer3 from "../Shared/Footer/Footer3";
import Navbar4 from "../Shared/Navbar/Navbar4";
import ScrollToTop from "../Shared/ScrollToTop/ScrollToTop";

const Main4 = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <Navbar4 />
      <ScrollToTop />
      <div>
        <Outlet />
      </div>
      <Footer3 />
    </>
  );
};
export default Main4;
