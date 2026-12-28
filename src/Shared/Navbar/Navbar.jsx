import { Link, NavLink, useLocation } from "react-router-dom";
import { FaBars } from "react-icons/fa6";
import { BiChevronDown } from "react-icons/bi";
// Ikon kotak Alfilaha (sama dengan ikon aplikasi PWA).
const Logo = "/icons/icon-192.png";
import { useState, useEffect, useRef } from "react";
import { IoMdClose } from "react-icons/io";
import { IoSearch } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { FiUser, FiLogOut, FiLayout, FiSun, FiMoon } from "react-icons/fi";
import { useAuth } from "../../Context/AuthContext.jsx";
import { useTheme } from "../../Context/ThemeContext.jsx";

// ── SVG Icon Component ──
const Svg = ({ children, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
    strokeLinejoin="round">{children}</svg>
);
const Icons = {
  tentang: <Svg><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></Svg>,
  layanan: <Svg><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></Svg>,
  ekosistem: <Svg><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></Svg>,
  blog: <Svg><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></Svg>,
  galeri: <Svg><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></Svg>,

  daftar: <Svg><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/></Svg>,
  donasi: <Svg><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></Svg>,
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const profileRef = useRef(null);

  // ── Auth santri — satu context autentikasi (bukan baca localStorage langsung) ─
  const { santriToken, santri: santriData, logoutSantri } = useAuth();

  // ── Tema light/dark — hanya memengaruhi tampilan, tidak logika bisnis ─
  const { isDark, toggleTheme } = useTheme();

  // Redirect: status belum diterima tidak boleh membuka dashboard-santri
  useEffect(() => {
    if (
      (santriData?.status_pendaftaran === "Menunggu Verifikasi" ||
        santriData?.status_pendaftaran === "Ditolak") &&
      location.pathname === "/dashboard-santri"
    ) {
      navigate("/status-pendaftaran");
    }
  }, [location.pathname, santriData, navigate]);

  const isLoggedIn = !!santriToken;

  const initials = (data) => {
    if (!data) return "S";
    const name = data.username || data.nama;
    return name ? name.charAt(0).toUpperCase() : "S";
  };

  // Nama tampilan = username; fallback "Santri" hanya bila username benar-benar hilang
  const namaTampilan = (data) => {
    if (data?.username) return data.username;
    const firstWord = data?.nama?.split(" ")[0];
    return firstWord || "Santri";
  };

  const handleLogout = () => {
    logoutSantri();
    setProfileOpen(false);
    navigate("/");
  };

  // Tutup dropdown profil saat klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const queryStr = searchQuery.toLowerCase().trim();

      const DIRECT_ROUTES = [
        { keywords: ["beranda", "home", "awal"], path: "/" },
        { keywords: ["tentang", "about", "profil", "sejarah"], path: "/about" },
        {
          keywords: [
            "layanan",
            "service",
            "penanaman",
            "daur ulang",
            "komposting",
          ],
          path: "/service",
        },
        { keywords: ["kubus", "program kubus"], path: "/kubus-alfilaha" },
        {
          keywords: ["wisata", "paket", "edukasi", "camping", "outbond"],
          path: "/paket-wisata",
        },
        { keywords: ["event", "kegiatan", "agenda"], path: "/event" },
        {
          keywords: ["galeri", "foto", "dokumentasi", "video", "gallery"],
          path: "/galeri",
        },
        {
          keywords: ["pesan", "reservasi", "booking", "daftar"],
          path: "/pesan-tempat",
        },
        {
          keywords: ["pertanian", "tanaman", "koleksi tanaman", "botani"],
          path: "/koleksi-tanaman",
        },
        {
          keywords: ["peternakan", "ternak", "hewan", "kandang"],
          path: "/peternakan",
        },
        {
          keywords: ["pendidikan", "kelas", "sekolah", "belajar"],
          path: "/kelas",
        },
        {
          keywords: ["cek tanaman", "pertumbuhan", "panen"],
          path: "/cek-tanaman",
        },
        {
          keywords: ["kontak", "hubungi", "lokasi", "alamat", "peta"],
          path: "/contact",
        },
        {
          keywords: ["donasi", "sumbangan"],
          path: "/donasi",
        },
        { keywords: ["blog", "artikel", "berita", "news"], path: "/blog_grid" },
        { keywords: ["admin", "dashboard", "panel"], path: "/admin" },
      ];

      const directMatch = DIRECT_ROUTES.find((route) =>
        route.keywords.some(
          (kw) =>
            kw === queryStr ||
            (queryStr.length >= 4 &&
              (kw.toLowerCase().includes(queryStr) ||
                queryStr.includes(kw.toLowerCase()))),
        ),
      );

      setIsSearchOpen(false);
      setSearchQuery("");

      if (directMatch) {
        if (directMatch.path.startsWith("http")) {
          window.location.href = directMatch.path;
        } else {
          navigate(directMatch.path);
        }
      } else {
        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

  const toggleNavbar = () => {
    setIsOpen(!isOpen);
  };

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
    setOpenDropdown(null);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);


  // `path` per item dipakai deteksi halaman aktif (garis bawah / teks teal).
  // Item dropdown tidak punya halaman induk, jadi path di-set "null".
  const navLinks = [
    {
      title: "Tentang",
      path: "null",
      submenus: [
        { title: "Tentang Alfilaha", path: "/about" },
        { title: "Kubus Alfilaha", path: "/kubus-alfilaha" },
      ],
    },
    {
      title: "Layanan",
      path: "null",
      submenus: [
        { title: "Paket Wisata", path: "/paket-wisata" },
        { title: "Event & Kegiatan", path: "/event" },
        { title: "Pesantren", path: "/service" },
        { title: "Pesan Tempat", path: "/pesan-tempat" },
      ],
    },
    {
      title: "Ekosistem",
      path: "null",
      submenus: [
        { title: "Pertanian", path: "/koleksi-tanaman" },
        { title: "Peternakan", path: "/peternakan" },
        { title: "Pendidikan", path: "/kelas" },
      ],
    },
    { title: "Blog", path: "/blog_grid" },
    { title: "Galeri", path: "/galeri" },
  ];

  return (
    <>
      <nav className="safe-top w-full fixed top-0 left-0 z-[800] bg-[#141a18] dark:bg-[#0B1210] border-b border-white/10">
        <header className="header-section relative">
          {/* Lebar disamakan dengan container konten (.Container) agar logo
              sejajar awal konten & tombol Donasi sejajar tepi kanan. */}
          <div
            className="relative mx-auto w-full max-w-[1320px] px-4 sm:px-5 md:px-6 lg:px-8 xl:px-10"
            ref={searchRef}
          >
            {/* 3 zona: kiri (logo) - tengah (menu) - kanan (aksi). */}
            <div className="flex h-[68px] items-center md:h-[76px] lg:h-[76px] xl:h-[80px]">
              {/* Website Logo — zona kiri (tidak mengecil) */}
              <div className="flex items-center shrink-0 min-w-0">
                <Link
                  to="/"
                  className="group flex items-center gap-2 sm:gap-3 focus:outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <img
                    decoding="async"
                    loading="lazy"
                    draggable="false"
                    src={Logo}
                    width="192"
                    height="192"
                    className="object-contain h-9 sm:h-10 lg:h-10 xl:h-11 w-auto"
                    alt="Alfilaha Logo"
                  />
                  <span className="flex flex-col leading-none">
                    <span className="text-white font-extrabold text-base lg:text-lg xl:text-xl tracking-tight">
                      alfilaha
                    </span>
                    <span className="text-white/60 text-[11px] lg:text-xs font-medium mt-0.5">
                      ecopesantren
                    </span>
                  </span>
                </Link>
              </div>

              {/* Zona tengah — menu navigasi desktop. flex-1 agar benar-benar center. */}
              <div className="hidden lg:flex flex-1 items-center justify-center">
                <ul className="flex items-center gap-[24px] xl:gap-[28px]">
                  {navLinks.map((link, idx) => {
                    // Item dropdown memakai path khusus "null" (bukan "#" agar
                    // NavLink tidak error). Deteksi aktif hanya untuk item biasa.
                    const to = link.path === "null" ? "#" : link.path;
                    return (
                      <li key={idx} className="group relative px-0">
                        <NavLink
                          to={to}
                          end
                          className={({ isActive }) =>
                            `relative flex items-center gap-1 px-1 py-3 text-[15px] font-AlbertSans font-semibold transition-colors duration-150 focus:outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-white/60 ${
                              isActive && link.path !== "null"
                                ? "text-[#0d806a] after:absolute after:bottom-1 after:left-0 after:right-0 after:h-[2px] after:bg-[#0d806a] rounded-b-none"
                                : "text-white hover:text-[#0d806a]"
                            }`
                          }
                        >
                          {link.title}
                          {link.submenus && (
                            <BiChevronDown className="text-lg transition-transform duration-300 group-hover:-rotate-180 group-focus-within:-rotate-180" />
                          )}
                        </NavLink>

                        {/* Desktop Dropdown — panel seragam, mengikuti tema */}
                        {link.submenus && (
                          <div className="absolute left-1/2 top-full -translate-x-1/2 pt-2 opacity-0 invisible pointer-events-none transition-opacity duration-200 group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto z-50">
                            <ul
                              className="min-w-[200px] bg-card border border-line rounded-lg overflow-hidden shadow-xl hover:translate-y-0"
                              role="menu"
                            >
                              {link.submenus.map((sub, sIdx) => (
                                <li key={sIdx} role="none">
                                  <Link
                                    to={sub.path}
                                    role="menuitem"
                                    className="block px-5 py-2.5 text-sm text-ink dark:text-white hover:bg-[#0d806a]/15 hover:text-[#0d806a] transition-colors duration-150 focus:outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-[#0d806a]/60"
                                  >
                                    {sub.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Zona kanan — aksi (tidak mengecil) */}
              <div className="hidden lg:flex items-center shrink-0 min-w-0">
                <div className="flex items-center gap-2">
                  <button
                    aria-label="Search"
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className={`flex items-center justify-center w-10 h-10 rounded-full bg-transparent hover:bg-white/10 dark:hover:bg-white/[0.12] transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${isSearchOpen ? "text-[#0d806a]" : "text-white"}`}
                  >
                    <IoSearch className="w-5 h-5" />
                  </button>

                  {/* ── Toggle tema: ☀ saat gelap, 🌙 saat terang ── */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                      isDark
                        ? "Aktifkan mode terang"
                        : "Aktifkan mode gelap"
                    }
                    aria-pressed={isDark}
                    title={isDark ? "Mode terang" : "Mode gelap"}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-transparent hover:bg-white/10 dark:hover:bg-white/[0.12] transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 text-white"
                  >
                    {isDark ? (
                      <FiSun className="w-5 h-5 transition-transform duration-300 hover:rotate-45" />
                    ) : (
                      <FiMoon className="w-5 h-5 transition-transform duration-300 hover:-rotate-12" />
                    )}
                  </button>
                </div>

                {/* ── Auth: Avatar atau tombol Pendaftaran & Donasi ── */}
                <div className="flex items-center gap-2.5">
                  {isLoggedIn ? (
                    <div className="relative" ref={profileRef}>
                    <button
                      onClick={() => setProfileOpen((p) => !p)}
                      className="flex items-center gap-2 h-10 px-4 bg-white/10 dark:bg-white/[0.08] hover:bg-white/20 dark:hover:bg-white/[0.16] text-white rounded-full font-bold transition-colors duration-200 border border-white/20 hover:border-white/40 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      {/* Avatar inisial — huruf pertama username */}
                      <span className="w-7 h-7 rounded-full bg-[#0d806a] flex items-center justify-center text-white text-sm font-extrabold flex-shrink-0">
                        {initials(santriData)}
                      </span>
                      <span
                        title={namaTampilan(santriData)}
                        className="text-[13px] max-w-[90px] truncate font-extrabold"
                      >
                        {namaTampilan(santriData)}
                      </span>
                      <BiChevronDown
                        className={`text-base transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {/* Dropdown profil */}
                    {profileOpen && (
                      <div className="absolute right-0 top-full mt-3 w-56 alfilaha-card bg-card rounded-2xl overflow-hidden z-[100] animasi-modal-masuk">
                          {/* Info user */}
                          <div className="px-5 py-4 border-b border-line bg-gradient-to-r from-surface2 to-card">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0d806a] to-[#0a6658] flex items-center justify-center text-white font-extrabold text-sm shadow-md">
                                {initials(
                                  santriData?.username || santriData?.nama,
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  title={namaTampilan(santriData)}
                                  className="font-extrabold text-ink text-sm truncate"
                                >
                                  {namaTampilan(santriData)}
                                </p>
                                <p className="text-xs text-muted truncate">
                                  {santriData?.role || "Santri"}
                                </p>
                              </div>
                            </div>
                            {santriData?.status_pendaftaran ===
                              "Menunggu Verifikasi" && (
                              <div className="mt-3 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                                <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-2 py-1 rounded-full">
                                  Menunggu Verifikasi
                                </p>
                              </div>
                            )}
                            {santriData?.status_pendaftaran === "Diterima" && (
                              <div className="mt-3 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                <p className="text-[11px] font-bold text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-500/20 px-2 py-1 rounded-full">
                                  Akun Aktif
                                </p>
                              </div>
                            )}
                            {santriData?.status_pendaftaran === "Ditolak" && (
                              <div className="mt-3 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <p className="text-[11px] font-bold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-500/20 px-2 py-1 rounded-full">
                                  Pendaftaran Ditolak
                                </p>
                              </div>
                            )}
                          </div>
                          {/* Menu items */}
                          <div className="py-2">
                            {/* Halaman Saya - hanya untuk santri yang sudah diterima */}
                            {santriData?.status_pendaftaran === "Diterima" && (
                              <button
                                onClick={() => {
                                  setProfileOpen(false);
                                  navigate("/dashboard-santri");
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-ink hover:bg-green-50 dark:hover:bg-green-500/10 hover:text-green-700 dark:hover:text-green-400 transition-colors rounded-lg mx-2"
                              >
                                <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
                                  <FiLayout
                                    size={16}
                                    className="text-green-600"
                                  />
                                </div>
                                <div className="flex flex-col items-start">
                                  <span>Halaman Saya</span>
                                  <span className="text-[10px] text-muted font-normal">
                                    Akses dashboard santri
                                  </span>
                                </div>
                              </button>
                            )}

                            {/* Status Pendaftaran - hanya untuk yang masih menunggu */}
                            {santriData?.status_pendaftaran ===
                              "Menunggu Verifikasi" && (
                              <button
                                onClick={() => {
                                  setProfileOpen(false);
                                  navigate("/status-pendaftaran");
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-ink hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-400 transition-colors rounded-lg mx-2"
                              >
                                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
                                  <FiUser size={16} className="text-blue-600" />
                                </div>
                                <div className="flex flex-col items-start">
                                  <span>Status Pendaftaran</span>
                                  <span className="text-[10px] text-muted font-normal">
                                    Cek status verifikasi
                                  </span>
                                </div>
                              </button>
                            )}
                            <button
                              onClick={handleLogout}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors rounded-lg mx-2 mt-1"
                            >
                              <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-500/20 flex items-center justify-center">
                                <FiLogOut size={16} />
                              </div>
                              <span>Keluar</span>
                            </button>
                          </div>
                        </div>
                      )}
                  </div>
                ) : (
                  <>
                    <Link
                      to={"/pendaftaran"}
                      aria-label="Daftar santri baru"
                      className="inline-flex items-center justify-center whitespace-nowrap h-10 min-w-[92px] px-5 rounded-full border border-white/40 hover:border-[#0d806a] hover:bg-[#0d806a]/10 text-white hover:text-[#4ade80] text-[13px] font-bold transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      Daftar
                    </Link>
                    <Link
                      to={"/donasi"}
                      className="inline-flex items-center justify-center whitespace-nowrap h-10 min-w-[92px] px-5 rounded-full bg-[#0d806a] hover:bg-[#0a6658] text-white text-[13px] font-bold transition-colors duration-150 shadow-lg active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      Donasi
                    </Link>
                  </>
                )}
                </div>
              </div>

              {/* Zona kanan mobile — aksi (cari, tema, hamburger). ml-auto dorong ke kanan di <lg. */}
              <div className="flex lg:hidden items-center gap-2 shrink-0 ml-auto">
                <button
                  aria-label="Search"
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className={`flex items-center justify-center w-10 h-10 rounded-full bg-transparent hover:bg-white/10 dark:hover:bg-white/[0.12] transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${isSearchOpen ? "text-[#0d806a]" : "text-white"}`}
                >
                  <IoSearch className="w-5 h-5" />
                </button>
                {/* Toggle tema (mobile) */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
                  }
                  aria-pressed={isDark}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-transparent hover:bg-white/10 dark:hover:bg-white/[0.12] transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 text-white"
                >
                  {isDark ? (
                    <FiSun className="w-5 h-5" />
                  ) : (
                    <FiMoon className="w-5 h-5" />
                  )}
                </button>
                <button
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-transparent hover:bg-white/10 dark:hover:bg-white/[0.12] transition-colors duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  onClick={toggleNavbar}
                  aria-label="Buka menu"
                  aria-expanded={isOpen}
                >
                  <FaBars className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Simple Search Popover (Desktop & Mobile) */}
            {isSearchOpen && (
              <div className="absolute right-4 lg:right-0 top-full mt-2 lg:mt-0 bg-card rounded-lg p-2 w-[calc(100vw-32px)] sm:w-[360px] border border-line z-[100] animate-fade-in-up">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex relative z-10"
                >
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari halaman atau artikel..."
                    className="flex-1 bg-surface2 text-ink text-sm outline-none px-4 py-3 rounded-l-md border border-line focus:border-[#0d806a] focus:ring-1 focus:ring-[#0d806a] transition-all"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="bg-[#0d806a] hover:bg-[#0a6658] text-white px-5 rounded-r-md transition-colors flex items-center justify-center"
                  >
                    <IoSearch size={20} />
                  </button>
                </form>
              </div>
            )}
          </div>
        </header>
      </nav>

      {/* Mobile Menu Backdrop — overlay gelap di belakang drawer */}
      <div
        className={`fixed inset-0 bg-black/50 z-[810] transition-[opacity,visibility] duration-300 xl:hidden ${isOpen ? "opacity-100 visible pointer-events-auto" : "opacity-0 invisible pointer-events-none"}`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Menu Drawer — solid bg (bg-card), z di atas navbar & bottom nav */}
      <div
        className={`safe-top safe-bottom flex flex-col fixed top-0 right-0 h-full w-[85%] max-w-sm z-[820] bg-card border-l border-line transform transition-[transform,visibility] duration-300 ease-in-out xl:hidden ${isOpen ? "translate-x-0 visible pointer-events-auto shadow-2xl" : "translate-x-full invisible pointer-events-none shadow-none"}`}
        aria-hidden={!isOpen}
      >
        {/* Header drawer + tombol X kanan, garis pemisah bawah.
            Belum login: logo + tulisan alfilaha. Sudah login: profil santri
            (avatar + nama) menggantikan logo. */}
        <div className="flex items-center justify-between gap-3 px-4 py-4 border-b border-line shrink-0">
          {!isLoggedIn && (
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <img
              decoding="async"
              loading="lazy"
              draggable="false"
              src={Logo}
              width="192"
              height="192"
              className="object-contain h-10 w-auto shrink-0"
              alt="Logo Alfilaha"
            />
            <span className="flex flex-col leading-none min-w-0">
              <span className="text-ink font-extrabold text-lg tracking-tight">
                alfilaha
              </span>
              <span className="text-muted text-xs font-medium mt-0.5">
                ecopesantren
              </span>
            </span>
          </Link>
          )}
          {isLoggedIn && (
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="w-10 h-10 shrink-0 rounded-full bg-[#0d806a] flex items-center justify-center text-white font-extrabold text-base ring-2 ring-[#0d806a]/20">
                {initials(santriData)}
              </span>
              <div className="min-w-0 leading-tight">
                <p title={namaTampilan(santriData)} className="font-extrabold text-ink text-sm truncate">
                  {namaTampilan(santriData)}
                </p>
                <p className="text-xs text-muted truncate">
                  {santriData?.role || "Santri"}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Tutup menu"
            className="flex items-center justify-center w-10 h-10 shrink-0 rounded-full border border-line text-ink hover:bg-surface2 hover:border-line transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d806a]/60"
          >
            <IoMdClose size={20} />
          </button>
        </div>

        {/* Isi menu: discroll, pb-24 agar tak tertutup bottom navbar */}
        <div className="flex-1 overflow-y-auto p-4 pb-24 overscroll-contain">
          <nav className="flex flex-col gap-2" aria-label="Navigasi utama">
            {navLinks.map((link) => {
              const iconMap = {
                Tentang: Icons.tentang,
                Layanan: Icons.layanan,
                Ekosistem: Icons.ekosistem,
                Blog: Icons.blog,
                Galeri: Icons.galeri,
              };
              const icn = iconMap[link.title] || Icons.blog;
              const isSubOpen = openDropdown === link.title;
              const isActive =
                link.path !== "null" && location.pathname === link.path;

              return (
                <div key={link.title} className="flex flex-col">
                  {link.submenus ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleDropdown(link.title)}
                        aria-expanded={isSubOpen}
                        className={`flex items-center gap-3 min-h-[48px] px-3 py-3 rounded-xl text-left font-semibold text-[15px] transition-colors duration-150 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d806a]/60 ${
                          isSubOpen
                            ? "text-[#0d806a] bg-[#0d806a]/10"
                            : "text-ink hover:bg-surface2"
                        }`}
                      >
                        <span className="text-[#0d806a] shrink-0">{icn}</span>
                        <span className="flex-1 truncate">{link.title}</span>
                        <BiChevronDown
                          size={18}
                          className={`shrink-0 text-muted transition-transform duration-300 ${isSubOpen ? "rotate-180 text-[#0d806a]" : ""}`}
                        />
                      </button>
                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                          isSubOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="flex flex-col gap-1 pl-10 mt-1 mb-2">
                            {link.submenus.map((sub) => (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                onClick={() => setIsOpen(false)}
                                className={`relative flex items-center min-h-[36px] rounded-lg text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d806a]/60 ${
                                  location.pathname === sub.path
                                    ? "text-[#0d806a] font-semibold"
                                    : "text-muted hover:text-[#0d806a] hover:bg-surface2"
                                }`}
                              >
                                <span className="absolute left-0 top-0 bottom-0 w-[10px] flex items-center">
                                <span className="w-px h-full bg-line" aria-hidden="true" />
                              </span>
                                <span className="pl-2 pr-3 py-1.5 w-full truncate">{sub.title}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-3 min-h-[48px] px-3 py-3 rounded-xl text-[15px] font-semibold transition-colors duration-150 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0d806a]/60 ${
                        isActive
                          ? "text-[#0d806a] bg-[#0d806a]/10"
                          : "text-ink hover:bg-surface2"
                      }`}
                    >
                      <span className="text-[#0d806a] shrink-0">{icn}</span>
                      <span className="flex-1 truncate">{link.title}</span>
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Footer drawer: dua tombol penuh, vertikal, gap-3 */}
          <div className="mt-5 flex flex-col gap-3">
            {isLoggedIn ? (
              <>
                {santriData?.status_pendaftaran === "Menunggu Verifikasi" && (
                  <p className="text-[11px] font-bold text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-3 py-1.5 rounded-full text-center">
                    Menunggu Verifikasi
                  </p>
                )}
                {santriData?.status_pendaftaran === "Ditolak" && (
                  <p className="text-[11px] font-bold text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-500/20 px-3 py-1.5 rounded-full text-center">
                    Pendaftaran Ditolak
                  </p>
                )}
                {santriData?.status_pendaftaran === "Diterima" && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/dashboard-santri");
                    }}
                    className="w-full h-12 rounded-xl bg-[#0d806a] hover:bg-[#0a6658] text-white font-bold flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                  >
                    <FiLayout size={18} />
                    <span>Halaman Saya</span>
                  </button>
                )}
                {santriData?.status_pendaftaran === "Menunggu Verifikasi" && (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/status-pendaftaran");
                    }}
                    className="w-full h-12 rounded-xl border border-[#0d806a]/40 hover:border-[#0d806a] text-[#0d806a] font-bold flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                  >
                    <FiUser size={18} />
                    <span>Status Pendaftaran</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full h-12 rounded-xl border border-red-500/40 text-red-600 dark:text-red-400 font-bold flex items-center justify-center gap-2 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10 active:scale-[0.99]"
                >
                  <FiLogOut size={18} />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/pendaftaran"
                  onClick={() => setIsOpen(false)}
                  className="w-full h-12 rounded-xl border border-[#0d806a]/50 text-[#0d806a] font-bold flex items-center justify-center gap-2 transition-colors hover:bg-[#0d806a]/10 active:scale-[0.99]"
                >
                  <span>{Icons.daftar}</span>
                  <span>Daftar</span>
                </Link>
                <Link
                  to="/donasi"
                  onClick={() => setIsOpen(false)}
                  className="w-full h-12 rounded-xl bg-[#0d806a] hover:bg-[#0a6658] text-white font-bold flex items-center justify-center gap-2 transition-colors shadow-lg active:scale-[0.99]"
                >
                  <span>{Icons.donasi}</span>
                  <span>Donasi</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
