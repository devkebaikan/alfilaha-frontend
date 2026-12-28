import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaGraduationCap,
  FaTent,
  FaBuilding,
  FaDumbbell,
  FaUtensils,
} from "react-icons/fa6";
import { FiChevronRight } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";

const API = import.meta.env.VITE_PUBLIC_API;

const JENIS_LIST = [
  { title: "Eduwisata", slug: "layanan-usaha-eduwisata", jenisBackend: "eduwisata", Icon: FaGraduationCap },
  { title: "Kamping", slug: "layanan-usaha-kamping", jenisBackend: "kamping", Icon: FaTent },
  { title: "Studi Banding", slug: "layanan-usaha-studi-banding", jenisBackend: "studi_banding", Icon: FaBuilding },
  { title: "Olahraga", slug: "layanan-usaha-olahraga", jenisBackend: "olahraga", Icon: FaDumbbell },
  { title: "Resto", slug: "layanan-usaha-resto", jenisBackend: "resto", Icon: FaUtensils },
];

const LayananUsahaSemua = () => {
  const [statsMap, setStatsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllStats = async () => {
      try {
        const results = {};
        await Promise.all(
          JENIS_LIST.map(async (item) => {
            try {
              const res = await adminFetch(`${API}/api/admin/kunjungan/ringkasan?jenis=${item.jenisBackend}`);
              if (res.ok) {
                const json = await res.json();
                results[item.jenisBackend] = {
                  total: json.per_status?.semua || 0,
                  akanDatang: json.akan_datang || 0,
                };
              } else {
                results[item.jenisBackend] = { total: 0, akanDatang: 0 };
              }
            } catch {
              results[item.jenisBackend] = { total: 0, akanDatang: 0 };
            }
          })
        );
        setStatsMap(results);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-10 w-10 border-4 border-emerald-500 rounded-full border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
          Layanan & Usaha
        </h1>
        <p className="text-sm text-muted mt-1">
          Ringkasan kunjungan rombongan per jenis layanan
        </p>
      </div>

      {/* Grid kartu — 5 jenis selalu memenuhi baris (tanpa kartu "yatim"):
          - HP (<576px): 2 kolom, kartu terakhir selebar penuh.
          - Tablet & laptop: 3 kartu di atas + 2 kartu lebih lebar di bawah.
          - Layar lebar (≥1600px): 5 kartu dalam satu baris. */}
      <div className="grid grid-cols-2 sm:grid-cols-6 3xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
        {JENIS_LIST.map(({ title, slug, jenisBackend, Icon }, idx) => {
          const stats = statsMap[jenisBackend] || { total: 0, akanDatang: 0 };
          const span =
            idx < 3
              ? "sm:col-span-2 3xl:col-span-1"
              : idx === JENIS_LIST.length - 1
                ? "col-span-2 sm:col-span-3 3xl:col-span-1"
                : "sm:col-span-3 3xl:col-span-1";

          return (
            <button
              key={slug}
              type="button"
              onClick={() => navigate(`/admin/${slug}`)}
              aria-label={`${title}: ${stats.total} kunjungan, ${stats.akanDatang} akan datang. Buka detail`}
              className={`lu-card group relative flex flex-col justify-between gap-4 sm:gap-5 min-w-0 rounded-2xl border p-4 sm:p-5 lg:p-6 text-left transition-all duration-300 border-emerald-500/30 hover:border-emerald-400/70 bg-white dark:bg-[#1b242c] shadow-[0_4px_20px_-2px_rgba(16,185,129,0.12)] hover:shadow-[0_0_30px_rgba(16,185,129,0.18)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${span}`}
            >
              {/* Atas: ikon + panah, lalu nama layanan selebar kartu
                  (agar nama panjang seperti "Studi Banding" tidak terpotong) */}
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="lu-icon-badge w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl border flex items-center justify-center bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 group-hover:scale-105 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20 transition-all">
                    <Icon className="w-5 h-5" />
                  </div>
                  <FiChevronRight
                    aria-hidden="true"
                    className="w-5 h-5 shrink-0 text-muted group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <h3 className="mt-3 sm:mt-4 leading-snug text-[15px] sm:text-base lg:text-lg font-semibold text-ink group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                  {title}
                </h3>
              </div>

              {/* Bawah: total + status akan datang */}
              <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
                <div className="leading-none">
                  <span className="block text-[10px] sm:text-[11px] font-semibold tracking-wider text-muted uppercase">
                    Total
                  </span>
                  <span className="block text-2xl sm:text-3xl font-bold text-ink mt-1.5 tabular-nums">
                    {stats.total}
                  </span>
                </div>
                <div className="lu-pill inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300 text-[11px] sm:text-xs font-medium whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  {stats.akanDatang} akan datang
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LayananUsahaSemua;
