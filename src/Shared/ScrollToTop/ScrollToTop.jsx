import { useState, useEffect } from "react";
import { FaArrowUpLong } from "react-icons/fa6";

// Selaras dengan breakpoint bottom navigation (≤768px).
const MOBILE_QUERY = "(max-width: 768px)";

const cekModeMobile = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(MOBILE_QUERY).matches;

const ScrollToTop = () => {
  const [showScroll, setShowScroll] = useState(false);
  // Di mobile tombol tidak dirender sama sekali (bukan sekadar disembunyikan)
  // agar tidak menimpa bottom navigation.
  const [isMobile, setIsMobile] = useState(cekModeMobile);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mql = window.matchMedia(MOBILE_QUERY);
    const handleChange = (e) => setIsMobile(e.matches);
    setIsMobile(mql.matches);

    // Safari lama belum mendukung addEventListener pada MediaQueryList.
    if (mql.addEventListener) {
      mql.addEventListener("change", handleChange);
    } else {
      mql.addListener(handleChange);
    }

    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener("change", handleChange);
      } else {
        mql.removeListener(handleChange);
      }
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isMobile) return null;

  return (
    <div className="relative">
      {showScroll && (
        <div
          className="scroll-to-top-btn fixed bottom-20 text-white right-6 z-50 bg-PrimaryColor-0 border-2 border-white rounded-full h-12 w-12 cursor-pointer animate-movebtn flex justify-center items-center hover:border-PrimaryColor-0 hover:bg-white hover:text-PrimaryColor-0 dark:hover:bg-white/15 dark:hover:text-[#0d5c2e] hover:animate-none"
          onClick={scrollToTop}
          aria-label="Kembali ke atas"
          role="button"
        >
          <FaArrowUpLong size={"24"} />
        </div>
      )}
    </div>
  );
};

export default ScrollToTop;
