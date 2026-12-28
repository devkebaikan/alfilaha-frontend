import { NavLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { IconHome, IconQuran, IconLayanan, IconDaftar } from "./BottomNavIcons";

const BottomNav = () => {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);

  // Jangan tampilkan di halaman admin / dashboard
  const isAdminOrDashboard = 
    location.pathname.startsWith("/admin") || 
    location.pathname.startsWith("/dashboard-santri");

  // Sembunyikan bottom bar saat keyboard terbuka (input/textarea fokus di mobile)
  useEffect(() => {
    const handleResize = () => {
      // Jika tinggi window mengecil secara signifikan drastis karena keyboard virtual
      if (window.innerHeight < 450) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
    };

    const handleFocusIn = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        setIsVisible(false);
      }
    };

    const handleFocusOut = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        setIsVisible(true);
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("focusin", handleFocusIn);
    window.addEventListener("focusout", handleFocusOut);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("focusin", handleFocusIn);
      window.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  if (isAdminOrDashboard || !isVisible) {
    return null;
  }

  const tabs = [
    {
      label: "Beranda",
      path: "/",
      isExternal: false,
      icon: (isActive) => (
        <IconHome
          className={`w-[22px] h-[22px] transition-all duration-150 ${
            isActive ? "text-[#0d806a]" : "text-muted"
          }`}
          style={{
            strokeWidth: isActive ? 2.2 : 1.8,
            fill: isActive ? "rgba(13, 128, 106, 0.15)" : "none",
          }}
        />
      ),
    },
    {
      label: "Al-Qur'an",
      path: "https://ecopesantren.alfilaha.id/",
      isExternal: true,
      icon: (isActive) => (
        <IconQuran
          className={`w-[22px] h-[22px] transition-all duration-150 ${
            isActive ? "text-[#0d806a]" : "text-muted"
          }`}
          style={{
            strokeWidth: isActive ? 2.2 : 1.8,
            fill: isActive ? "rgba(13, 128, 106, 0.15)" : "none",
          }}
        />
      ),
    },
    {
      label: "Donasi",
      path: "/donasi",
      isCenter: true,
      isExternal: false,
      icon: (isActive) => (
        <div className={`relative flex items-center justify-center w-[66px] h-[66px] sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-br from-[#19b394] to-[#0f7f6a] text-white shadow-[0_10px_24px_rgba(15,127,106,0.45),0_2px_6px_rgba(0,0,0,0.2)] border-[4px] sm:border-[5px] border-card transition-transform duration-150 active:scale-[0.94] ${isActive ? "ring-4 ring-[#19b394]/50" : ""}`}>
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-[28px] h-[28px] sm:w-[32px] sm:h-[32px]"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
          <span className="absolute inset-0 rounded-full border-2 border-[#19b394] animate-ping opacity-25 pointer-events-none" style={{ animationDuration: '2.5s' }} />
        </div>
      ),
    },
    {
      label: "Layanan",
      path: "/service",
      isExternal: false,
      icon: (isActive) => (
        <IconLayanan
          className={`w-[22px] h-[22px] transition-all duration-150 ${
            isActive ? "text-[#0d806a]" : "text-muted"
          }`}
          style={{
            strokeWidth: isActive ? 2.2 : 1.8,
            fill: isActive ? "rgba(13, 128, 106, 0.15)" : "none",
          }}
        />
      ),
    },
    {
      label: "Daftar",
      path: "/pendaftaran",
      isExternal: false,
      icon: (isActive) => (
        <IconDaftar
          className={`w-[22px] h-[22px] transition-all duration-150 ${
            isActive ? "text-[#0d806a]" : "text-muted"
          }`}
          style={{
            strokeWidth: isActive ? 2.2 : 1.8,
            fill: isActive ? "rgba(13, 128, 106, 0.15)" : "none",
          }}
        />
      ),
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[49] lg:hidden">
      <nav className="bg-card/95 backdrop-blur-md border-t border-line shadow-[0_-4px_20px_rgba(0,0,0,0.08)] rounded-t-2xl pb-[env(safe-area-inset-bottom)] overflow-visible">
        <div className="grid grid-cols-5 items-center h-[var(--bottom-nav-h)] px-2 overflow-visible">
          {tabs.map((tab, idx) => {
            if (tab.isCenter) {
              const isDonasiActive = location.pathname === tab.path;
              return (
                <div key={idx} className="flex flex-col items-center justify-center relative overflow-visible">
                  <div className="absolute -top-[34px] flex flex-col items-center">
                    {tab.isExternal ? (
                      <a
                        href={tab.path}
                        className="group flex flex-col items-center focus:outline-none"
                        aria-label={tab.label}
                      >
                        {tab.icon(false)}
                        <span className="text-[11px] font-semibold text-[#0d806a] mt-1">
                          {tab.label}
                        </span>
                      </a>
                    ) : (
                      <NavLink
                        to={tab.path}
                        className="group flex flex-col items-center focus:outline-none"
                        aria-label={tab.label}
                      >
                        {tab.icon(isDonasiActive)}
                        <span className="text-[11px] font-semibold text-[#0d806a] mt-1">
                          {tab.label}
                        </span>
                      </NavLink>
                    )}
                  </div>
                </div>
              );
            }

            if (tab.isExternal) {
              return (
                <a
                  key={idx}
                  href={tab.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center py-1 min-h-[48px] text-muted hover:text-[#0d806a] transition-colors duration-150 active:scale-96 focus:outline-none"
                  aria-label={tab.label}
                >
                  {tab.icon(false)}
                  <span className="text-[11px] font-medium mt-1">
                    {tab.label}
                  </span>
                </a>
              );
            }

            return (
              <NavLink
                key={idx}
                to={tab.path}
                end={tab.path === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1 min-h-[48px] transition-colors duration-150 active:scale-96 focus:outline-none relative ${
                    isActive ? "text-[#0d806a] font-semibold" : "text-muted font-medium hover:text-ink"
                  }`
                }
                aria-label={tab.label}
              >
                {({ isActive }) => (
                  <>
                    {tab.icon(isActive)}
                    <span className={`text-[11px] mt-1 ${isActive ? "font-semibold text-[#0d806a]" : "font-medium text-muted"}`}>
                      {tab.label}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 w-1 h-1 rounded-full bg-[#0d806a]" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default BottomNav;
