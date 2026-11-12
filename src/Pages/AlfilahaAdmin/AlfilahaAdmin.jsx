import { useState, useEffect, useRef, memo, lazy, Suspense } from "react";
import { createPortal } from "react-dom";
import "react-quill/dist/quill.snow.css";
import { useNavigate, useParams } from "react-router-dom";
import { adminFetch } from "../../adminAuth";
import {
  FiMenu,
  FiHome,
  FiSettings,
  FiLogOut,
  FiAlertTriangle,
  FiArrowLeft,
  FiTrash2,
  FiMap,
  FiCalendar,
  FiMessageSquare,
  FiUsers,
  FiX,
  FiEye,
  FiEyeOff,
  FiGrid,
  FiBell,
  FiFileText,
  FiCheckCircle,
  FiChevronLeft,
  FiBookOpen,
  FiSun,
  FiMoon,
  FiHeart,
  FiPackage,
  FiBriefcase,
} from "react-icons/fi";
import { useTheme } from "../../Context/ThemeContext.jsx";
import { useNotifikasi } from "../../Context/NotifikasiContext.jsx";
// Tiap tab dimuat lazy: hanya tab yang benar-benar dibuka yang diunduh,
// sehingga bundel awal admin (dan library berat seperti chart/editor) tetap
// ringan. Semua dibungkus satu <Suspense> di area konten.
const Beranda = lazy(() => import("./Tabs/Beranda/Beranda"));
const BlogGrid = lazy(() => import("./Tabs/BlogGrid/BlogGrid"));
const Event = lazy(() => import("./Tabs/Event/Event"));
const PaketWisata = lazy(() => import("./Tabs/PaketWisata/PaketWisata"));
const Reservasi = lazy(() => import("./Tabs/Reservasi/Reservasi"));
const BlogForm = lazy(() => import("./Tabs/BlogForm/BlogForm"));
const EventForm = lazy(() => import("./Tabs/EventForm/EventForm"));
const WisataForm = lazy(() => import("./Tabs/WisataForm/WisataForm"));
const GaleriManager = lazy(() => import("./Tabs/Galeri/GaleriManager"));
const Appointment = lazy(() => import("./Tabs/Appointment/Appointment"));
const PendaftaranManager = lazy(
  () => import("./Tabs/PendaftaranManager/PendaftaranManager"),
);
const LayananManager = lazy(() => import("./Tabs/Layanan/LayananManager"));
const LayananForm = lazy(() => import("./Tabs/Layanan/LayananForm"));
const TanamanManager = lazy(
  () => import("./Tabs/TanamanManager/TanamanManager"),
);
const PeternakanManager = lazy(
  () => import("./Tabs/PeternakanManager/PeternakanManager"),
);
const KelasManager = lazy(
  () => import("./Tabs/KelasManager/KelasManager"),
);
const TahunAjaranManager = lazy(
  () => import("./Tabs/TahunAjaran/TahunAjaranManager"),
);
const UserManager = lazy(() => import("./Tabs/UserManager/UserManager"));
const JadwalManager = lazy(() => import("./Tabs/JadwalManager/JadwalManager"));
const LokasiManager = lazy(() => import("./Tabs/LokasiManager/LokasiManager"));
// const LayananUsahaManager = lazy(() => import("./Tabs/LayananUsaha/LayananUsahaManager"));
const DonasiManager = lazy(() => import("./Tabs/Donasi/DonasiManager"));
const InventarisManager = lazy(() => import("./Tabs/Inventaris/InventarisManager"));
const LayananUsahaManager = lazy(() => import("./Tabs/LayananUsaha/LayananUsahaManager"));
const LayananUsahaSemua = lazy(() => import("./Tabs/LayananUsaha/LayananUsahaSemua"));
const LayananUsahaJenis = lazy(() => import("./Tabs/LayananUsaha/LayananUsahaJenis"));

// ── Pemetaan Menu Admin ke Halaman Web Utama ──────────────────────────────────
// Setiap menu admin dipetakan ke halaman web utama (sesuai navbar publik).
// halamanWeb: nama section di website utama (Beranda, Tentang, Layanan, dst)
// order: urutan tampil di sidebar (mengikuti urutan navbar web utama)
const MENU_CONFIG = [
  // BERANDA - Dashboard internal
  { menu: "beranda", label: "Beranda", icon: "FiHome", halamanWeb: "Beranda", order: 1, route: "/admin/beranda", isPublic: false },
  
  // TENTANG - Informasi profil
  // (Tidak ada menu admin khusus untuk halaman Tentang saat ini)
  
  // LAYANAN - Paket wisata, layanan pesantren, event
  { menu: "wisata", label: "Eduwisata", icon: "FiMap", halamanWeb: "Layanan", order: 2, route: "/admin/wisata", isPublic: true },
  { menu: "wisata-form", label: "Form Eduwisata", icon: "FiMap", halamanWeb: "Layanan", order: 2, route: "/admin/wisata-form", isPublic: true, hidden: true },
  { menu: "layanan", label: "Layanan Kami", icon: "FiCheckCircle", halamanWeb: "Layanan", order: 2, route: "/admin/layanan", isPublic: true },
  { menu: "layanan-form", label: "Form Layanan", icon: "FiCheckCircle", halamanWeb: "Layanan", order: 2, route: "/admin/layanan-form", isPublic: true, hidden: true },
  { menu: "event", label: "Event", icon: "FiCalendar", halamanWeb: "Layanan", order: 2, route: "/admin/event", isPublic: true },
  { menu: "event-form", label: "Form Event", icon: "FiCalendar", halamanWeb: "Layanan", order: 2, route: "/admin/event-form", isPublic: true, hidden: true },
  { menu: "reservasi", label: "Reservasi", icon: "FiBell", halamanWeb: "Layanan", order: 2, route: "/admin/reservasi", isPublic: false },
  
  // EKOSISTEM - Pertanian, Peternakan, Pendidikan
  { menu: "tanaman", label: "Manajemen Object", icon: "FiMap", halamanWeb: "Ekosistem", order: 3, route: "/admin/tanaman", isPublic: false },
  { menu: "peternakan", label: "Manajemen Peternakan", icon: "FiCheckCircle", halamanWeb: "Ekosistem", order: 3, route: "/admin/peternakan", isPublic: false },
  { menu: "kelas", label: "Manajemen Kelas", icon: "FiBookOpen", halamanWeb: "Ekosistem", order: 3, route: "/admin/kelas", isPublic: false },
  { menu: "tahun-ajaran", label: "Jadwal Pelajaran", icon: "FiCalendar", halamanWeb: "Ekosistem", order: 3, route: "/admin/tahun-ajaran", isPublic: false },
  { menu: "jadwal", label: "Jadwal Aktivitas", icon: "FiCalendar", halamanWeb: "Ekosistem", order: 3, route: "/admin/jadwal", isPublic: false },
  { menu: "lokasi", label: "Lokasi & Area", icon: "FiMap", halamanWeb: "Ekosistem", order: 3, route: "/admin/lokasi", isPublic: false },
  
  // BLOG / ARTIKEL
  { menu: "blog-grid", label: "Artikel", icon: "FiFileText", halamanWeb: "Blog", order: 4, route: "/admin/blog-grid", isPublic: true },
  { menu: "blog-form", label: "Form Artikel", icon: "FiFileText", halamanWeb: "Blog", order: 4, route: "/admin/blog-form", isPublic: true, hidden: true },
  
  // GALERI
  { menu: "galeri-semua", label: "Galeri - Semua", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-semua", isPublic: true },
  { menu: "galeri-lahan-pertanian", label: "Galeri - Lahan Pertanian", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-lahan-pertanian", isPublic: true, hidden: true },
  { menu: "galeri-kegiatan-santri", label: "Galeri - Kegiatan Santri", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-kegiatan-santri", isPublic: true, hidden: true },
  { menu: "galeri-edukasi", label: "Galeri - Edukasi", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-edukasi", isPublic: true, hidden: true },
  { menu: "galeri-panen", label: "Galeri - Panen", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-panen", isPublic: true, hidden: true },
  { menu: "galeri-camping", label: "Galeri - Camping", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-camping", isPublic: true, hidden: true },
  { menu: "galeri-kegiatan-masyarakat", label: "Galeri - Kegiatan Masyarakat", icon: "FiGrid", halamanWeb: "Galeri", order: 5, route: "/admin/galeri-kegiatan-masyarakat", isPublic: true, hidden: true },
  
  // KONTAK / KOMUNIKASI
  { menu: "appointment", label: "Pesan Masuk", icon: "FiMessageSquare", halamanWeb: "Kontak", order: 6, route: "/admin/appointment", isPublic: false },
  
  // DONASI - Halaman donasi di web utama
  { menu: "donasi", label: "Donasi", icon: "FiHeart", halamanWeb: "Donasi", order: 7, route: "/admin/donasi", isPublic: true },
  
  // INTERNAL - Menu khusus admin (tidak ada di navbar web utama)
  { menu: "pendaftaran", label: "Pendaftaran", icon: "FiUsers", halamanWeb: "Internal", order: 8, route: "/admin/pendaftaran", isPublic: false },
  { menu: "users", label: "Manajemen Akun", icon: "FiUsers", halamanWeb: "Internal", order: 8, route: "/admin/users", isPublic: false },
  { menu: "inventaris", label: "Inventaris", icon: "FiPackage", halamanWeb: "Internal", order: 8, route: "/admin/inventaris", isPublic: false },
  
  // Layanan & Usaha - submenu dropdown
  { menu: "layanan-usaha-semua", label: "Layanan & Usaha - Semua", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha", isPublic: false },
  { menu: "layanan-usaha-eduwisata", label: "Eduwisata", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha/eduwisata", isPublic: false, hidden: true },
  { menu: "layanan-usaha-kamping", label: "Kamping", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha/kamping", isPublic: false, hidden: true },
  { menu: "layanan-usaha-studi-banding", label: "Studi Banding", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha/studi-banding", isPublic: false, hidden: true },
  { menu: "layanan-usaha-olahraga", label: "Olahraga", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha/olahraga", isPublic: false, hidden: true },
  { menu: "layanan-usaha-resto", label: "Resto", icon: "FiBriefcase", halamanWeb: "Internal", order: 8, route: "/admin/layanan-usaha/resto", isPublic: false, hidden: true },
];

// Helper: dapatkan komponen ikon berdasarkan nama string
const getIconComponent = (iconName) => {
  const icons = {
    FiHome, FiMap, FiCheckCircle, FiBookOpen, FiCalendar, FiBell, 
    FiMessageSquare, FiFileText, FiUsers, FiHeart, FiPackage, FiGrid, FiBriefcase
  };
  return icons[iconName] || FiHome;
};

// Helper: kelompokkan menu berdasarkan halamanWeb
const groupMenusByPage = (menus) => {
  const groups = {};
  menus.forEach(m => {
    if (!groups[m.halamanWeb]) {
      groups[m.halamanWeb] = { page: m.halamanWeb, order: m.order, menus: [] };
    }
    groups[m.halamanWeb].menus.push(m);
  });
  return Object.values(groups).sort((a, b) => a.order - b.order);
};

const NAMA_TAB = Object.fromEntries(
  MENU_CONFIG.map(m => [m.menu, m.label])
);

const namaTab = (tab) =>
  NAMA_TAB[tab] || (tab && tab.startsWith("galeri-") ? "Galeri" : tab || "Admin");

const WAKTU_PESAN = {
  success: { ikon: FiCheckCircle, wadah: "bg-green-100 dark:bg-green-500/20", warna: "text-green-700 dark:text-green-300" },
  error: { ikon: FiAlertTriangle, wadah: "bg-red-100 dark:bg-red-500/20", warna: "text-red-700 dark:text-red-300" },
  warning: { ikon: FiAlertTriangle, wadah: "bg-amber-100 dark:bg-amber-500/20", warna: "text-amber-700 dark:text-amber-300" },
  info: { ikon: FiBell, wadah: "bg-sky-100 dark:bg-sky-500/20", warna: "text-sky-700 dark:text-sky-300" },
};

const SIDEBAR_LG = 992; // breakpoint `lg` (lihat tailwind.config.js)

/**
 * Label grup halaman web - ditampilkan di atas setiap kelompok menu.
 * Mode collapsed: label disembunyikan, diganti garis pemisah tipis.
 */
const GroupLabel = ({ label, collapsed = false }) => {
  if (collapsed) {
    return (
      <div className="my-3 px-3">
        <div className="h-[1px] bg-white/10"></div>
      </div>
    );
  }
  
  return (
    <div className="flex items-center gap-3 px-5 py-3 mt-[18px] mb-2 first:mt-0">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-green-300 whitespace-nowrap">
        {label}
      </span>
      <div className="flex-1 h-[1px] bg-gradient-to-r from-green-700/50 to-transparent"></div>
    </div>
  );
};

/**
 * Satu baris menu sidebar admin. Saat sidebar dalam mode ikon (collapsed),
 * label & lencana disembunyikan dan nama menu muncul sebagai tooltip yang
 * dirender lewat portal supaya tidak terpotong oleh overflow sidebar.
 */
const SidebarItem = ({
  Icon,
  label,
  onClick,
  active = false,
  badge,
  badgeClass = "bg-orange-500",
  collapsed = false,
  bottom = false,
  tone = "",
  trailing = null,
}) => {
  const btnRef = useRef(null);
  const [tip, setTip] = useState(null);

  const showTip = () => {
    if (!collapsed || !btnRef.current) return;
    if (typeof window !== "undefined" && window.innerWidth < SIDEBAR_LG) return;
    const r = btnRef.current.getBoundingClientRect();
    setTip({ top: r.top + r.height / 2, left: r.right + 12 });
  };
  const hideTip = () => setTip(null);

  const baseClass = bottom ? "admin-bottom-btn" : "admin-menu-item";
  const colorClass = bottom
    ? tone
    : active
      ? "bg-white/10 dark:bg-white/[0.06] text-white font-bold shadow-lg ring-1 ring-white/20"
      : "text-green-100/70 hover:bg-white/5 dark:bg-white/[0.06] hover:text-white font-medium";
  const iconClass = bottom
    ? "text-current"
    : active
      ? "bg-teal-500 text-white shadow-md"
      : "bg-white/5 dark:bg-white/[0.06] text-teal-200/70 group-hover:bg-white/10 dark:group-hover:bg-white/[0.12] group-hover:text-white";

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={onClick}
        onMouseEnter={showTip}
        onMouseLeave={hideTip}
        onFocus={showTip}
        onBlur={hideTip}
        aria-current={active ? "page" : undefined}
        className={`${baseClass} ${colorClass} group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/70 transition-colors duration-300`}
      >
        <span
          className={`admin-menu-icon rounded-xl transition-colors duration-300 ${iconClass}`}
        >
          <Icon size={20} />
        </span>
        <span className="admin-menu-label">
          <span className="admin-menu-text text-sm md:text-base tracking-wide">
            {label}
          </span>
          {trailing}
          {badge != null && badge > 0 && (
            <span className={`admin-badge ${badgeClass}`}>{badge}</span>
          )}
        </span>
      </button>

      {collapsed &&
        tip &&
        createPortal(
          <div
            className="admin-tooltip"
            role="tooltip"
            style={{ top: tip.top, left: tip.left }}
          >
            {label}
          </div>,
          document.body,
        )}
    </>
  );
};

/**
 * Sidebar admin (brand + daftar menu + tombol bawah).
 *
 * Sengaja dipisah sebagai komponen `memo` yang mengelola state sendiri
 * (mode ikon `collapsed`, submenu Galeri, dan preferensi tersimpan). Dengan
 * begitu, membuka/menutup sidebar TIDAK memicu render ulang konten tab di
 * sebelahnya (tabel/chart berat) — animasi lebar jadi mulus dan hemat.
 */
const AdminSidebar = memo(function AdminSidebar({
  activeTab,
  onTabChange,
  onLogout,
  reservasiBadge = 0,
  appointmentBadge = 0,
  isSidebarOpen = false,
  onMobileClose,
}) {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Mode ikon (collapsed) khusus desktop; preferensi terakhir disimpan.
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("alfilaha_admin_sidebar_collapsed") === "true";
    } catch {
      // localStorage bisa diblokir (mode privat) — abaikan.
      return false;
    }
  });
  const [isGaleriOpen, setIsGaleriOpen] = useState(false); // Submenu Galeri
  const [isLayananUsahaOpen, setIsLayananUsahaOpen] = useState(false); // Submenu Layanan & Usaha

  // Auto-open dropdowns when route is active
  useEffect(() => {
    if (activeTab.startsWith("galeri-")) {
      setIsGaleriOpen(true);
    }
    if (activeTab.startsWith("layanan-usaha")) {
      setIsLayananUsahaOpen(true);
    }
  }, [activeTab]);

  const simpanPreferensiSidebar = (value) => {
    try {
      localStorage.setItem("alfilaha_admin_sidebar_collapsed", String(value));
    } catch {
      // Gagal menyimpan bukan masalah fatal — abaikan.
    }
  };

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      simpanPreferensiSidebar(next);
      return next;
    });
  };

  // Submenu (Galeri) saat mode ikon: buka sidebar dulu, baru tampilkan anak.
  const bukaGaleri = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      simpanPreferensiSidebar(false);
      setIsGaleriOpen(true);
    } else {
      setIsGaleriOpen((v) => !v);
    }
  };

  // Submenu Layanan & Usaha
  const bukaLayananUsaha = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      simpanPreferensiSidebar(false);
      setIsLayananUsahaOpen(true);
    } else {
      setIsLayananUsahaOpen((v) => !v);
    }
  };

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-teal-950/80 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onMobileClose}
        ></div>
      )}
      <aside
        className={`admin-sidebar ${
          isSidebarCollapsed ? "is-collapsed" : ""
        } fixed lg:relative top-0 left-0 h-screen bg-gradient-to-b from-green-950 to-emerald-950 flex flex-col shadow-2xl z-50 overflow-hidden lg:overflow-visible ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* BRAND / LOGO + TOMBOL BUKA-TUTUP */}
        <div className="admin-brand">
          <div className="admin-brand-full">
            <img
              decoding="async"
              loading="lazy"
              src="/images/logo.png"
              width="1241"
              height="529"
              alt="Alfilaha Eco Pesantren"
              className="h-12 w-auto max-w-[160px] object-contain drop-shadow-lg"
            />
            <p className="text-green-300 text-[10px] uppercase tracking-[0.2em] font-bold">
              Admin Workspace
            </p>
          </div>
          <div className="admin-brand-icon" aria-hidden="true">
            <img
              decoding="async"
              loading="lazy"
              src="/images/iconalfilaha.png"
              width="650"
              height="651"
              alt=""
              className="h-10 w-10 object-contain drop-shadow-lg"
            />
          </div>
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={isSidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            title={isSidebarCollapsed ? "Buka sidebar" : "Tutup sidebar"}
            aria-expanded={!isSidebarCollapsed}
            aria-controls="admin-sidebar-nav"
            className="admin-toggle-btn hidden lg:grid place-items-center absolute top-1/2 -translate-y-1/2 -right-3 z-[60] w-7 h-7 rounded-full bg-teal-950 text-teal-100 border border-white/20 shadow-lg hover:bg-teal-700 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <FiChevronLeft className="admin-toggle-arrow w-4 h-4" />
          </button>
        </div>

        {/* DAFTAR MENU - DIKELOMPOKKAN BERDASARKAN HALAMAN WEB */}
        <nav
          id="admin-sidebar-nav"
          className="admin-nav sidebar-scroll-hidden flex-1 overflow-y-auto overflow-x-hidden pb-4"
        >
          {groupMenusByPage(MENU_CONFIG.filter(m => !m.hidden)).map((group) => (
            <div key={group.page}>
              <GroupLabel label={group.page} collapsed={isSidebarCollapsed} />
              <div className="space-y-1 px-3">
                {group.menus.map((menuItem) => {
                  const IconComp = getIconComponent(menuItem.icon);
                  const isActive = activeTab === menuItem.menu || 
                    (menuItem.menu.startsWith("galeri-") && activeTab.startsWith("galeri-"));
                  
                  // Handle Galeri submenu khusus
                  if (menuItem.menu === "galeri-semua") {
                    return (
                      <div key={menuItem.menu}>
                        <SidebarItem
                          collapsed={isSidebarCollapsed}
                          Icon={IconComp}
                          label="Galeri"
                          active={isActive}
                          onClick={bukaGaleri}
                          trailing={
                            <span
                              className={`admin-submenu-arrow text-green-200/60 ${
                                isGaleriOpen ? "rotate-180 text-white" : ""
                              }`}
                            >
                              ▼
                            </span>
                          }
                        />
                        {isGaleriOpen && !isSidebarCollapsed && (
                          <div className="mt-2 pl-12 space-y-1">
                            {[
                              { title: "Semua", slug: "galeri-semua" },
                              { title: "Lahan Pertanian", slug: "galeri-lahan-pertanian" },
                              { title: "Kegiatan Santri", slug: "galeri-kegiatan-santri" },
                              { title: "Edukasi", slug: "galeri-edukasi" },
                              { title: "Panen", slug: "galeri-panen" },
                              { title: "Camping", slug: "galeri-camping" },
                              { title: "Kegiatan Masyarakat", slug: "galeri-kegiatan-masyarakat" },
                            ].map((cat) => (
                              <button
                                key={cat.slug}
                                type="button"
                                onClick={() => onTabChange(cat.slug)}
                                className={`block w-full text-left py-2.5 px-4 rounded-xl text-sm transition-colors truncate ${
                                  activeTab === cat.slug
                                    ? "bg-teal-500/20 text-teal-300 font-bold"
                                    : "text-teal-100/60 hover:bg-white/5 dark:bg-white/[0.06] hover:text-white"
                                }`}
                              >
                                {cat.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  
                  // Handle Layanan & Usaha submenu khusus
                  if (menuItem.menu === "layanan-usaha-semua") {
                    return (
                      <div key={menuItem.menu}>
                        <SidebarItem
                          collapsed={isSidebarCollapsed}
                          Icon={IconComp}
                          label="Layanan & Usaha"
                          active={activeTab.startsWith("layanan-usaha")}
                          onClick={bukaLayananUsaha}
                          trailing={
                            <span
                              className={`admin-submenu-arrow text-green-200/60 ${
                                isLayananUsahaOpen ? "rotate-180 text-white" : ""
                              }`}
                            >
                              ▼
                            </span>
                          }
                        />
                        {isLayananUsahaOpen && !isSidebarCollapsed && (
                          <div className="mt-2 pl-12 space-y-1">
                            {[
                              { title: "Semua", slug: "layanan-usaha-semua" },
                              { title: "Eduwisata", slug: "layanan-usaha-eduwisata" },
                              { title: "Kamping", slug: "layanan-usaha-kamping" },
                              { title: "Studi Banding", slug: "layanan-usaha-studi-banding" },
                              { title: "Olahraga", slug: "layanan-usaha-olahraga" },
                              { title: "Resto", slug: "layanan-usaha-resto" },
                            ].map((cat) => (
                              <button
                                key={cat.slug}
                                type="button"
                                onClick={() => onTabChange(cat.slug)}
                                className={`block w-full text-left py-2.5 px-4 rounded-xl text-sm transition-colors truncate ${
                                  activeTab === cat.slug
                                    ? "bg-teal-500/20 text-teal-300 font-bold"
                                    : "text-teal-100/60 hover:bg-white/5 dark:bg-white/[0.06] hover:text-white"
                                }`}
                              >
                                {cat.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                  
                  // Menu biasa dengan badge notifikasi jika ada
                  let badge = null;
                  let badgeClass = "";
                  if (menuItem.menu === "reservasi") {
                    badge = reservasiBadge;
                    badgeClass = "bg-orange-500";
                  } else if (menuItem.menu === "appointment") {
                    badge = appointmentBadge;
                    badgeClass = "bg-rose-500";
                  }
                  
                  return (
                    <SidebarItem
                      key={menuItem.menu}
                      collapsed={isSidebarCollapsed}
                      Icon={IconComp}
                      label={menuItem.label}
                      active={isActive}
                      onClick={() => onTabChange(menuItem.menu)}
                      badge={badge}
                      badgeClass={badgeClass}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* TOMBOL BAWAH */}
        <div className="admin-bottom-nav shrink-0 border-t border-white/10 space-y-2 bg-teal-950/30">
          <SidebarItem
            bottom
            collapsed={isSidebarCollapsed}
            Icon={FiArrowLeft}
            label="Website Utama"
            tone="bg-white/5 dark:bg-white/[0.06] hover:bg-white/10 dark:hover:bg-white/[0.12] text-green-100/70 hover:text-white border border-white/10"
            onClick={() => navigate("/")}
          />
          <SidebarItem
            bottom
            collapsed={isSidebarCollapsed}
            Icon={isDark ? FiSun : FiMoon}
            label={isDark ? "Mode Terang" : "Mode Gelap"}
            tone="bg-white/5 dark:bg-white/[0.06] hover:bg-white/10 dark:hover:bg-white/[0.12] text-green-100/70 hover:text-white border border-white/10"
            onClick={toggleTheme}
          />
          <SidebarItem
            bottom
            collapsed={isSidebarCollapsed}
            Icon={FiLogOut}
            label="Keluar"
            tone="bg-rose-500/10 text-rose-400 hover:text-white hover:bg-rose-500 border border-rose-400/20 hover:border-rose-500"
            onClick={onLogout}
          />
        </div>
      </aside>
    </>
  );
});

// Fallback ringan saat chunk tab admin sedang diunduh.
const TabFallback = () => (
  <div className="flex items-center justify-center py-24">
    <div className="animate-spin h-8 w-8 border-4 border-green-500 rounded-full border-t-transparent" />
  </div>
);

const AlfilahaAdmin = () => {
  const navigate = useNavigate();
  // Preferensi tampilan milik admin sendiri: bisa pilih mode terang / gelap
  const { isDark, toggleTheme } = useTheme();
  const notif = useNotifikasi();
  const [notifOpen, setNotifOpen] = useState(false);

  // STATE LOGIN
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("alfilaha_admin_token"),
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [logoutModal, setLogoutModal] = useState(false);

  // STATE DASHBOARD
  const { tab } = useParams();
  const [activeTab, setActiveTab] = useState(tab || "beranda");

  useEffect(() => {
    if (tab) {
      setActiveTab(tab);
    } else {
      setActiveTab("beranda");
    }
  }, [tab]);

  // Notifikasi panel lonceng HANYA berisi peristiwa dari luar panel admin:
  // data yang masuk dari website publik dan tugas yang selesai dikerjakan
  // Santri. Aksi admin sendiri (kirim tugas, tambah/ubah data) cukup tampil
  // sebagai toast — kalau ikut dicatat, daftar notifikasi cepat menumpuk.
  // Satu poller ringan ke /api/notifikasi/masuk mengurus keempat sumber
  // sekaligus supaya tidak ada angka yang terhitung dua kali.
  useEffect(() => {
    if (!isLoggedIn) return;
    let batal = false;

    const cekMasuk = async () => {
      try {
        const response = await adminFetch(
          `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/notifikasi/masuk`,
          { cache: "no-store" },
        );
        if (!response.ok) return;
        const data = await response.json();
        if (batal) return;
        notif.pantauPesanMasuk({
          key: "reservasi",
          tab: "reservasi",
          nama: "Ada reservasi baru dari website.",
          satuan: "reservasi",
          total: data.reservasi,
        });
        notif.pantauPesanMasuk({
          key: "appointment",
          tab: "appointment",
          nama: "Ada pesan baru dari website.",
          satuan: "pesan",
          total: data.appointment,
        });
        notif.pantauPesanMasuk({
          key: "pendaftar",
          tab: "pendaftaran",
          nama: "Ada pendaftar santri baru.",
          satuan: "pendaftar",
          total: data.pendaftar,
        });
        notif.pantauPesanMasuk({
          key: "tugas_selesai",
          tab: "jadwal",
          nama: "Ada tugas yang selesai dikerjakan Santri.",
          satuan: "tugas selesai",
          total: data.tugas_selesai,
        });
      } catch (error) {
        // Backend belum siap — coba lagi pada interval berikutnya.
      }
    };

    cekMasuk();
    const timer = setInterval(cekMasuk, 15000);
    return () => {
      batal = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // If not logged in and accessing a specific tab, redirect to /admin
  useEffect(() => {
    if (!isLoggedIn && tab) {
      navigate("/admin", { replace: true });
    }
  }, [isLoggedIn, tab, navigate]);

  const handleTabChange = (tabName) => {
    navigate(`/admin/${tabName}`);
    if (window.innerWidth < 1024) setIsSidebarOpen(false); // Close sidebar on mobile after clicking
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  const [blogs, setBlogs] = useState([]);
  const [editingBlog, setEditingBlog] = useState(null);
  const [deleteBlogModal, setDeleteBlogModal] = useState({
    show: false,
    id: null,
    title: "",
  });

  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);

  const [deleteEventModal, setDeleteEventModal] = useState({
    show: false,
    id: null,
    title: "",
  });

  const [layanan, setLayanan] = useState([]);
  const [editingLayanan, setEditingLayanan] = useState(null);
  const [deleteLayananModal, setDeleteLayananModal] = useState({
    show: false,
    id: null,
    title: "",
  });
  const [wisata, setWisata] = useState([]);

  const [editingWisata, setEditingWisata] = useState(null);
  const [deletePaketModal, setDeletePaketModal] = useState({
    show: false,
    id: null,
    nama_paket: "",
  });

  const [galeri, setGaleri] = useState([]);

  const fetchGaleri = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/galeri`,
      );
      if (!response.ok) {
        throw new Error(`Server merespons ${response.status}`);
      }
      const data = await response.json();
      setGaleri(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Gagal menarik data Galeri", err);
      // Teruskan error agar pemanggil (mis. setelah Edit/Hapus) bisa memberi tahu pengguna
      throw err;
    }
  };

  const [reservasi, setReservasi] = useState([]);
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    id: null,
    nama: "",
  });
  const [rejectModal, setRejectModal] = useState({
    show: false,
    id: null,
    nama: "",
  });

  const [appointments, setAppointments] = useState([]);
  const [deleteAppointmentModal, setDeleteAppointmentModal] = useState({
    show: false,
    id: null,
    type: "",
  });

  const fetchAppointments = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/appointments`,
      );
      if (!response.ok) throw new Error("Gagal mengambil data appointments");
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Backend MySQL offline:", error);
    }
  };

  const fetchReservasi = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/reservasi`,
      );
      if (!response.ok) throw new Error("Gagal mengambil data MySQL");
      const data = await response.json();
      setReservasi(data);
    } catch (error) {
      console.error("Backend MySQL offline:", error);
    }
  };

  const fetchLayanan = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan`,
      );
      if (response.ok) {
        const data = await response.json();
        setLayanan(data);
      }
    } catch (err) {
      console.error("Backend MySQL offline:", err);
    }
  };

  const handleOpenLayananForm = (item = null) => {
    setEditingLayanan(item);
    setActiveTab("layanan-form");
  };

  const saveLayanan = async (formData, id = null) => {
    try {
      const url = id
        ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan/${id}`
        : `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan`;
      const method = id ? "PUT" : "POST";

      const response = await adminFetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        showToast(`Layanan berhasil ${id ? "diperbarui" : "ditambahkan"}!`);
        fetchLayanan();
        setActiveTab("layanan");
      } else {
        showToast(`Gagal ${id ? "memperbarui" : "menambahkan"} Layanan.`);
      }
    } catch (err) {
      console.error("Save Layanan Error:", err);
      showToast("Koneksi ke server gagal.");
    }
  };

  const confirmHapusLayanan = async (id) => {
    setDeleteLayananModal({ show: false, id: null, title: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchLayanan();
        showToast("Layanan berhasil dihapus!");
      } else {
        showToast("Gagal menghapus Layanan dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  const fetchWisata = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/paket`,
      );
      if (response.ok) {
        const data = await response.json();
        setWisata(data);
      }
    } catch (err) {
      console.error("Backend MySQL offline:", err);
    }
  };

  const saveWisata = async (formData, id = null) => {
    try {
      const url = id
        ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/paket/${id}`
        : `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/paket`;
      const method = id ? "PUT" : "POST";

      const response = await adminFetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        showToast(
          `Data paket wisata berhasil ${id ? "diperbarui" : "ditambahkan"}!`,
        );
        fetchWisata();
        setActiveTab("wisata");
      } else {
        showToast(`Gagal ${id ? "memperbarui" : "menambahkan"} paket.`);
      }
    } catch (err) {
      console.error("Save Wisata Error:", err);
      showToast("Koneksi ke server gagal.");
    }
  };

  const confirmHapusWisata = async (id) => {
    setDeletePaketModal({ show: false, id: null, nama_paket: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/paket/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchWisata();
        showToast("Data paket wisata berhasil dihapus!");
      } else {
        showToast("Gagal menghapus data dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/events`,
      );
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (err) {
      console.error("Backend MySQL offline:", err);
    }
  };

  const saveEvent = async (formData, id = null) => {
    try {
      const url = id
        ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/events/${id}`
        : `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/events`;
      const method = id ? "PUT" : "POST";

      const response = await adminFetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        showToast(`Event berhasil ${id ? "diperbarui" : "ditambahkan"}!`);
        fetchEvents();
        setActiveTab("event");
      } else {
        showToast(`Gagal ${id ? "memperbarui" : "menambahkan"} Event.`);
      }
    } catch (err) {
      console.error("Save Event Error:", err);
      showToast("Koneksi ke server gagal.");
    }
  };

  const confirmHapusEvent = async (id) => {
    setDeleteEventModal({ show: false, id: null, title: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/events/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchEvents();
        showToast("Event berhasil dihapus!");
      } else {
        showToast("Gagal menghapus Event dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  const fetchBlogs = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/blogs`,
      );
      if (response.ok) {
        const data = await response.json();
        setBlogs(data);
      }
    } catch (err) {
      console.error("Backend MySQL offline:", err);
    }
  };

  const handleOpenBlogForm = (blog = null) => {
    setEditingBlog(blog);
    setActiveTab("blog-form");
  };

  const saveBlog = async (formData, id = null) => {
    try {
      const url = id
        ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/blogs/${id}`
        : `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/blogs`;

      const method = id ? "PUT" : "POST";

      const response = await adminFetch(url, {
        method,
        body: formData,
      });

      if (response.ok) {
        showToast(`Blog berhasil ${id ? "diperbarui" : "ditambahkan"}!`);
        fetchBlogs();
        setActiveTab("blog-grid");
      } else {
        showToast(`Gagal ${id ? "memperbarui" : "menambahkan"} Blog.`);
      }
    } catch (err) {
      console.error("Save Blog Error:", err);
      showToast("Koneksi ke server gagal.");
    }
  };

  const confirmHapusBlog = async (id) => {
    setDeleteBlogModal({ show: false, id: null, title: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/blogs/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchBlogs();
        showToast("Blog berhasil dihapus!");
      } else {
        showToast("Gagal menghapus Blog dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchReservasi();
      fetchWisata();
      fetchEvents();
      fetchBlogs();
      fetchAppointments();
      fetchGaleri().catch(() => {});
      fetchLayanan();
      // Auto refresh tiap 2 detik untuk update otomatis dari form
      const interval = setInterval(() => {
        fetchReservasi();
        fetchAppointments();
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const updateStatusReservasi = async (id, status) => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/reservasi/${id}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );

      if (response.ok) {
        fetchReservasi();
        showToast(
          `Reservasi berhasil ${status === "Diterima" ? "diterima" : "ditolak"}!`,
          true,
        );
      } else {
        showToast("Gagal memperbarui status di MySQL!");
      }
    } catch (error) {
      console.error("Backend Error:", error);
      showToast("Koneksi ke database MySQL terputus.");
    }
  };

  const confirmHapusReservasi = async (id) => {
    setDeleteModal({ show: false, id: null, nama: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/reservasi/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchReservasi();
        showToast("Data berhasil dihapus!");
      } else {
        showToast("Gagal menghapus data dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  const updateStatusAppointment = async (id, status) => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/appointments/${id}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );

      if (response.ok) {
        fetchAppointments();
        showToast(
          `Appointment berhasil ${status === "Diterima" ? "diterima" : "ditolak"}!`,
          true,
        );
      } else {
        showToast("Gagal memperbarui status di MySQL!");
      }
    } catch (error) {
      console.error("Backend Error:", error);
      showToast("Koneksi ke database MySQL terputus.");
    }
  };

  const confirmHapusAppointment = async (id) => {
    setDeleteAppointmentModal({ show: false, id: null, type: "" });
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/appointments/${id}`,
        { method: "DELETE" },
      );
      if (response.ok) {
        fetchAppointments();
        showToast("Data appointment berhasil dihapus!");
      } else {
        showToast("Gagal menghapus data dari server!");
      }
    } catch (err) {
      console.error("Backend Error:", err);
      showToast("Gagal terhubung ke database.");
    }
  };

  // HANDLER LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    // Animasi proses (delay 1.5 detik)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/admin/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        },
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("alfilaha_admin_token", data.token);
        setIsLoggedIn(true);
        showToast("Login Berhasil! Selamat datang di Dashboard.");
      } else {
        setLoginError(data.error || "Username atau Password salah!");
      }
    } catch (err) {
      setLoginError("Koneksi ke server gagal. Pastikan backend menyala.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setLogoutModal(true);
  };

  // Toast umpan balik aksi admin — tidak pernah masuk ke pusat notifikasi
  // (lonceng hanya untuk peristiwa dari luar panel admin).
  const showToast = (msg) => {
    const gagal = /gagal|terputus|koneksi|error|tidak bisa/i.test(msg || "");
    notif[gagal ? "error" : "success"](msg);
  };

  // ==========================================
  // RENDER LOGIN SCREEN
  // ==========================================
  if (!isLoggedIn) {
    return (
      <div className="admin-shell min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-teal-950 via-teal-900 to-cyan-900">
        {/* Subtle animated background shapes */}
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-teal-500/20 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-md w-full relative z-10">
          <div className="bg-white/10 dark:bg-white/[0.06] backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] overflow-hidden">
            <div className="p-8 sm:p-10 pb-6 text-center flex flex-col items-center">
              <img decoding="async"
                loading="lazy"
                src="/images/logo.png"
                alt="Alfilaha Logo"
                className="h-20 mb-4 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              />
              <h2 className="text-2xl font-bold text-white tracking-wide">
                Administrator Panel
              </h2>
              <p className="mt-2 text-green-100/70 text-sm font-medium">
                Masuk untuk mengelola sistem Alfilaha
              </p>
            </div>

            <div className="px-6 sm:px-8 pb-8 sm:pb-10">
              {loginError && (
                <div className="bg-red-500/20 text-red-200 p-4 rounded-xl text-sm mb-6 text-center font-bold border border-red-500/30 flex items-center justify-center space-x-2">
                  <FiX className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-green-50 mb-1.5 ml-1">
                    Username
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiUsers className="h-5 w-5 text-green-200/50 group-focus-within:text-white transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3.5 rounded-xl border border-white/10 focus:ring-2 focus:ring-white/30 focus:border-white/40 outline-none transition-all bg-white/5 dark:bg-white/[0.06] focus:bg-white/10 dark:bg-white/[0.06] text-white placeholder-green-100/30 font-medium"
                      placeholder="Masukkan Username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-green-50 mb-1.5 ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FiSettings className="h-5 w-5 text-green-200/50 group-focus-within:text-white transition-colors" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-11 pr-12 py-3.5 rounded-xl border border-white/10 focus:ring-2 focus:ring-white/30 focus:border-white/40 outline-none transition-all bg-white/5 dark:bg-white/[0.06] focus:bg-white/10 dark:bg-white/[0.06] text-white placeholder-green-100/30 font-medium"
                      placeholder="Masukkan Password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-green-200/50 hover:text-white focus:outline-none transition-colors"
                    >
                      {showPassword ? (
                        <FiEyeOff className="w-5 h-5" />
                      ) : (
                        <FiEye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className={`relative w-full overflow-hidden rounded-xl text-green-950 font-bold text-lg py-3.5 shadow-lg transition-all flex items-center justify-center space-x-2 group ${
                      loginLoading
                        ? "bg-white/50 dark:bg-white/[0.06] cursor-wait"
                        : "bg-white hover:bg-teal-50 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(255,255,255,0.2)]"
                    }`}
                  >
                    <div className="relative flex items-center justify-center space-x-2">
                      {loginLoading ? (
                        <>
                          <svg
                            className="animate-spin h-5 w-5 text-green-900"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          <span>Memproses...</span>
                        </>
                      ) : (
                        <>
                          <span>Masuk Dashboard</span>
                          <FiArrowLeft className="w-5 h-5 rotate-180 transform group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </form>

              <div className="mt-8 text-center pt-6 border-t border-white/10">
                <button
                  onClick={() => navigate("/")}
                  className="inline-flex justify-center items-center space-x-2 text-sm font-medium text-teal-100/60 hover:text-white transition-colors group"
                >
                  <FiArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                  <span>Kembali ke Website Utama</span>
                </button>
              </div>
            </div>
          </div>
          <div className="text-center mt-6 text-green-100/40 text-xs tracking-wide">
            &copy; {new Date().getFullYear()} Alfilaha. All rights reserved.
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER DASHBOARD SCREEN
  // ==========================================
  return (
    <div className="admin-shell min-h-screen bg-surface2 flex font-sans text-ink selection:bg-teal-200">
      {/* SIDEBAR & MOBILE OVERLAY */}
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onLogout={handleLogout}
        reservasiBadge={reservasi.filter((r) => r.status === "Pending").length}
        appointmentBadge={appointments.filter((r) => r.status === "Pending").length}
        isSidebarOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-[#F4F7F6] dark:bg-[#0B1210]">
        {/* HEADER */}
        <header className="h-20 sm:h-24 bg-white dark:bg-[#0E1A16] border-b border-gray-200/80 dark:border-line flex items-center justify-between px-4 sm:px-6 md:px-10 shadow-[0_4px_30px_rgba(0,0,0,0.03)] shrink-0 relative z-40">
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-muted hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:text-teal-600 dark:text-teal-300 rounded-xl mr-3 transition-colors"
            > 
              <FiMenu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-black text-ink tracking-tight truncate max-w-[160px] sm:max-w-none">
                {activeTab === "beranda" && "Dashboard Overview"}
                {activeTab === "wisata" && "Manajemen Eduwisata"}
                {(activeTab === "layanan" || activeTab === "layanan-form") &&
                  "Manajemen Layanan"}
                {activeTab === "reservasi" && "Daftar Reservasi"}
                {activeTab === "appointment" && "Pesan & Pertanyaan"}
                {(activeTab === "blog-grid" || activeTab === "blog-form") &&
                  "Manajemen Artikel"}
                {activeTab === "event" && "Manajemen Event"}
                {activeTab === "pendaftaran" && "Pendaftaran Santri"}
                {activeTab === "donasi" && "Manajemen Donasi"}
                {activeTab === "tanaman" && "Manajemen Object"}
                {activeTab === "peternakan" && "Manajemen Peternakan"}
                {activeTab === "kelas" && "Manajemen Kelas"}
                {activeTab === "tahun-ajaran" && "Jadwal Pelajaran"}

                {activeTab === "jadwal" && "Jadwal Aktivitas Pondok"}
                {activeTab === "lokasi" && "Manajemen Lokasi & Area"}
                {activeTab === "users" && "Manajemen Akun Internal"}
                {activeTab.startsWith("galeri-") && "Galeri Alfilaha"}
              </h2>
              <p className="text-xs font-semibold text-muted mt-0.5 hidden sm:block">
                {new Date().toLocaleDateString("id-ID", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 md:space-x-6">
            {/* Toggle tema — admin bebas memilih mode terang / gelap */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
              }
              aria-pressed={isDark}
              title={isDark ? "Mode terang" : "Mode gelap"}
              className="group flex items-center justify-center w-11 h-11 rounded-full bg-surface2 text-ink border border-line hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:text-green-600 dark:hover:text-green-300 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 shrink-0"
            >
              {isDark ? (
                <FiSun className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" />
              ) : (
                <FiMoon className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12" />
              )}
            </button>

            {/* NOTIFIKASI ADMIN — ikon lonceng + panel pesan */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Pusat notifikasi"
                aria-expanded={notifOpen}
                className={`relative flex items-center justify-center w-11 h-11 rounded-full bg-surface2 text-ink border border-line hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:text-green-600 dark:hover:text-green-300 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 ${notifOpen ? "text-teal-600 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/15" : ""}`}
              >
                <FiBell className="w-5 h-5" />
                {notif.belumDibaca > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-md ring-2 ring-card">
                    {notif.belumDibaca > 99 ? "99+" : notif.belumDibaca}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="fixed left-3 right-3 top-20 sm:left-auto sm:right-4 sm:top-24 sm:w-[380px] lg:absolute lg:right-0 lg:top-auto lg:mt-2 lg:w-[380px] z-50 bg-card rounded-2xl border border-line shadow-2xl shadow-black/20 overflow-hidden overscroll-contain">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-surface2/60">
                      <div className="flex items-center gap-2">
                        <FiBell className="text-green-600 dark:text-green-300 w-5 h-5" />
                        <h3 className="font-bold text-ink text-sm">
                          Notifikasi
                        </h3>
                        {notif.belumDibaca > 0 && (
                          <span className="text-[10px] font-black bg-red-500 text-white px-2 py-0.5 rounded-full">
                            {notif.belumDibaca} baru
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {notif.belumDibaca > 0 && (
                          <button
                            type="button"
                            onClick={notif.bacaSemua}
                            className="text-[11px] font-bold text-green-600 dark:text-green-300 hover:text-green-700 px-2 py-1 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-500/10 transition"
                          >
                            Tandai dibaca
                          </button>
                        )}
                        {notif.adminPesan.length > 0 && (
                          <button
                            type="button"
                            onClick={notif.hapusSemuaPesan}
                            title="Hapus semua"
                            aria-label="Hapus semua notifikasi"
                            className="text-muted hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                          >
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain">
                      {notif.adminPesan.length === 0 ? (
                        <div className="px-4 py-10 text-center">
                          <FiBell className="w-10 h-10 text-muted mx-auto mb-3" />
                          <p className="text-sm font-bold text-ink">
                            Belum ada notifikasi
                          </p>
                          <p className="text-xs text-muted mt-1">
                            Reservasi, pesan, pendaftaran, dan tugas yang selesai
                            dikerjakan Santri akan muncul di sini.
                          </p>
                        </div>
                      ) : (
                        notif.adminPesan.slice(0, 30).map((p) => {
                          const gaya = WAKTU_PESAN[p.tipe] || WAKTU_PESAN.info;
                          const Ikon = gaya.ikon;
                          const waktu = p.waktu
                            ? new Date(p.waktu).getTime()
                            : null;
                          const selisih = waktu
                            ? Date.now() - waktu
                            : Infinity;
                          const rel = selisih < 60000
                            ? "Baru saja"
                            : selisih < 3600000
                              ? `${Math.round(selisih / 60000)} mnt lalu`
                              : selisih < 86400000
                                ? `${Math.round(selisih / 3600000)} jam lalu`
                                : `${Math.round(selisih / 86400000)} hari lalu`;
                          return (
                            <button
                              type="button"
                              key={p.id}
                              onClick={() => {
                                handleTabChange(p.tab);
                                notif.bacaPesan(p.id);
                                setNotifOpen(false);
                              }}
                              className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-surface2 transition border-b border-line/60 last:border-b-0 ${p.dibaca ? "" : "bg-green-50/50 dark:bg-green-500/[0.06]"}`}
                            >
                              <span
                                className={`mt-0.5 w-9 h-9 rounded-full grid place-items-center shrink-0 ${gaya.wadah} ${gaya.warna}`}
                              >
                                <Ikon size={16} />
                              </span>
                              <span className="flex-1 min-w-0">
                                <span className="block text-sm font-semibold text-ink leading-snug">
                                  {p.pesan}
                                </span>
                                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">
                                    {namaTab(p.tab)}
                                  </span>
                                  {p.jumlah > 1 && (
                                    <span className="inline-flex items-center text-[10px] font-black bg-red-500 text-white px-2 py-0.5 rounded-full">
                                      {p.jumlah}×
                                    </span>
                                  )}
                                  <span className="text-[11px] text-muted font-medium">
                                    {rel}
                                  </span>
                                </span>
                              </span>
                              {!p.dibaca && (
                                <span className="w-2 h-2 rounded-full bg-green-500 shrink-0 mt-2"></span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center space-x-4 bg-card py-2 px-4 rounded-full border border-line shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-ink">Admin</p>
                <div className="flex items-center justify-end space-x-1.5">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <p className="text-[10px] text-green-600 dark:text-green-300 font-bold uppercase tracking-wider">
                    Online
                  </p>
                </div>
              </div>
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-green-600 to-emerald-400 text-white flex items-center justify-center font-bold text-lg shadow-sm border-2 border-white ring-2 ring-line">
                A
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10">
          <div className="max-w-7xl mx-auto">
            <Suspense fallback={<TabFallback />}>
            {activeTab === "tanaman" && <TanamanManager />}
            {activeTab === "peternakan" && <PeternakanManager />}
            {activeTab === "kelas" && <KelasManager />}
            {activeTab === "tahun-ajaran" && <TahunAjaranManager />}
            {activeTab === "jadwal" && <JadwalManager />}
            {activeTab === "lokasi" && <LokasiManager />}
            {activeTab === "users" && <UserManager />}
            {activeTab === "beranda" && (
              <Beranda
                reservasi={reservasi}
                blogs={blogs}
                events={events}
                appointments={appointments}
                handleTabChange={handleTabChange}
              />
            )}
            {activeTab === "blog-grid" && (
              <BlogGrid
                blogs={blogs}
                onAddClick={() => handleOpenBlogForm()}
                onEditClick={handleOpenBlogForm}
                setDeleteBlogModal={setDeleteBlogModal}
              />
            )}
            {activeTab === "appointment" && (
              <Appointment
                appointments={appointments}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                updateStatusAppointment={updateStatusAppointment}
                setDeleteModal={setDeleteAppointmentModal}
              />
            )}
            {activeTab === "blog-form" && (
              <BlogForm
                initialData={editingBlog}
                onSave={saveBlog}
                onCancel={() => setActiveTab("blog-grid")}
                showToast={showToast}
              />
            )}
            {activeTab === "event" && (
              <Event
                events={events}
                onAdd={() => {
                  setEditingEvent(null);
                  setActiveTab("event-form");
                }}
                onEdit={(event) => {
                  setEditingEvent(event);
                  setActiveTab("event-form");
                }}
                onDelete={(event) =>
                  setDeleteEventModal({
                    show: true,
                    id: event.id,
                    title: event.title,
                  })
                }
              />
            )}
            {activeTab === "event-form" && (
              <EventForm
                initialData={editingEvent}
                onSave={saveEvent}
                onCancel={() => setActiveTab("event")}
              />
            )}
            {activeTab === "pendaftaran" && <PendaftaranManager />}
            {activeTab === "donasi" && <DonasiManager />}
            {activeTab === "inventaris" && <InventarisManager />}
            {activeTab === "layanan-usaha-semua" && <LayananUsahaSemua />}
            {activeTab === "layanan-usaha-eduwisata" && <LayananUsahaJenis jenis="eduwisata" />}
            {activeTab === "layanan-usaha-kamping" && <LayananUsahaJenis jenis="kamping" />}
            {activeTab === "layanan-usaha-studi-banding" && <LayananUsahaJenis jenis="studi-banding" />}
            {activeTab === "layanan-usaha-olahraga" && <LayananUsahaJenis jenis="olahraga" />}
            {activeTab === "layanan-usaha-resto" && <LayananUsahaJenis jenis="resto" />}

            {activeTab.startsWith("galeri-") && (
              <GaleriManager
                galeriList={galeri}
                activeCategory={
                  activeTab === "galeri-semua"
                    ? "Semua"
                    : activeTab
                        .replace("galeri-", "")
                        .split("-")
                        .map(
                          (word) =>
                            word.charAt(0).toUpperCase() + word.slice(1),
                        )
                        .join(" ")
                }
                fetchGaleri={fetchGaleri}
              />
            )}

            {activeTab === "layanan" && (
              <LayananManager
                layanan={layanan}
                onAdd={() => handleOpenLayananForm()}
                onEdit={handleOpenLayananForm}
                setDeleteLayananModal={setDeleteLayananModal}
              />
            )}
            {activeTab === "layanan-form" && (
              <LayananForm
                initialData={editingLayanan}
                onSave={saveLayanan}
                onCancel={() => setActiveTab("layanan")}
              />
            )}
            {activeTab === "wisata" && (
              <PaketWisata
                wisata={wisata}
                onAdd={() => {
                  setEditingWisata(null);
                  setActiveTab("wisata-form");
                }}
                onEdit={(paket) => {
                  setEditingWisata(paket);
                  setActiveTab("wisata-form");
                }}
                setDeletePaketModal={setDeletePaketModal}
              />
            )}
            {activeTab === "wisata-form" && (
              <WisataForm
                initialData={editingWisata}
                onSave={saveWisata}
                onCancel={() => setActiveTab("wisata")}
              />
            )}
            {activeTab === "reservasi" && (
              <Reservasi
                reservasi={reservasi}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                updateStatusReservasi={updateStatusReservasi}
                setRejectModal={setRejectModal}
                setDeleteModal={setDeleteModal}
              />
            )}
            </Suspense>
          </div>
        </div>
      </main>

      {/* REJECT MODAL */}
      {rejectModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setRejectModal({ show: false, id: null, nama: "" })}
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-orange-50 dark:bg-orange-500/15 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-orange-100 dark:border-orange-500/30">
              <FiX className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Tolak Reservasi?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Apakah Anda yakin ingin menolak permohonan reservasi atas nama{" "}
              <span className="font-bold text-ink">
                "{rejectModal.nama}"
              </span>
              ? Status pesanan akan diubah menjadi{" "}
              <span className="font-bold text-orange-500 uppercase tracking-wider">
                Ditolak
              </span>{" "}
              dan tidak dapat dikembalikan ke status Pending.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setRejectModal({ show: false, id: null, nama: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  updateStatusReservasi(rejectModal.id, "Ditolak");
                  setRejectModal({ show: false, id: null, nama: "" });
                }}
                className="flex-1 px-4 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Tolak
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE LAYANAN MODAL */}
      {deleteLayananModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              setDeleteLayananModal({ show: false, id: null, title: "" })
            }
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Layanan?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Data layanan{" "}
              <span className="font-bold text-ink">
                "{deleteLayananModal.title}"
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeleteLayananModal({ show: false, id: null, title: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmHapusLayanan(deleteLayananModal.id)}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setDeleteModal({ show: false, id: null, nama: "" })}
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Reservasi?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Data atas nama{" "}
              <span className="font-bold text-ink">
                "{deleteModal.nama}"
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeleteModal({ show: false, id: null, nama: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmHapusReservasi(deleteModal.id)}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE APPOINTMENT MODAL */}
      {deleteAppointmentModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              setDeleteAppointmentModal({ show: false, id: null, type: "" })
            }
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Appointment?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Data appointment ini akan dihapus permanen.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeleteAppointmentModal({ show: false, id: null, type: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() =>
                  confirmHapusAppointment(deleteAppointmentModal.id)
                }
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE PAKET WISATA MODAL */}
      {deletePaketModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              setDeletePaketModal({ show: false, id: null, nama_paket: "" })
            }
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Paket?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Paket{" "}
              <span className="font-bold text-ink">
                "{deletePaketModal.nama_paket}"
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeletePaketModal({ show: false, id: null, nama_paket: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmHapusWisata(deletePaketModal.id)}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE EVENT MODAL */}
      {deleteEventModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              setDeleteEventModal({ show: false, id: null, title: "" })
            }
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Event?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Data event{" "}
              <span className="font-bold text-ink">
                "{deleteEventModal.title}"
              </span>{" "}
              akan dihapus permanen.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() =>
                  setDeleteEventModal({ show: false, id: null, title: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmHapusEvent(deleteEventModal.id)}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT MODAL */}
      {logoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setLogoutModal(false)}
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiLogOut className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Keluar Dashboard?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Sesi Anda akan diakhiri dan Anda perlu masuk kembali menggunakan
              Username dan Password.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setLogoutModal(false)}
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setLogoutModal(false);
                  localStorage.removeItem("alfilaha_admin_token");
                  setIsLoggedIn(false);
                  setUsername("");
                  setPassword("");
                }}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE BLOG MODAL */}
      {deleteBlogModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() =>
              setDeleteBlogModal({ show: false, id: null, title: "" })
            }
          ></div>
          <div className="bg-card rounded-[2rem] p-8 max-w-sm w-full relative z-10 shadow-2xl transform transition-all animate-fade-in-up">
            <div className="w-16 h-16 bg-red-50 dark:bg-red-500/15 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-red-100 dark:border-red-500/30">
              <FiTrash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-ink text-center mb-2">
              Hapus Blog?
            </h3>
            <p className="text-muted text-center text-sm font-medium mb-8">
              Artikel blog{" "}
              <span className="font-bold text-ink">
                "{deleteBlogModal.title}"
              </span>{" "}
              akan dihapus permanen. Apakah Anda yakin?
            </p>
            <div className="flex space-x-3 border-t border-line pt-5">
              <button
                onClick={() =>
                  setDeleteBlogModal({ show: false, id: null, title: "" })
                }
                className="flex-1 px-4 py-3 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.12] text-ink font-bold rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={() => confirmHapusBlog(deleteBlogModal.id)}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION — kini memakai sistem notifikasi global */}
    </div>
  );
};

export default AlfilahaAdmin;
