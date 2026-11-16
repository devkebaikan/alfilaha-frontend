import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaGraduationCap,
  FaTent,
  FaBuilding,
  FaDumbbell,
  FaUtensils,
} from "react-icons/fa6";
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
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-ink tracking-tight">Layanan & Usaha</h1>
        <p className="text-sm text-slate-400 mt-1">
          Ringkasan kunjungan rombongan per jenis layanan
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {JENIS_LIST.map(({ title, slug, jenisBackend, Icon }) => {
          const stats = statsMap[jenisBackend] || { total: 0, akanDatang: 0 };

          return (
            <button
              key={slug}
              onClick={() => navigate(`/admin/${slug}`)}
              className="lu-card group relative rounded-2xl border p-6 shadow-[0_4px_20px_-2px_rgba(16,185,129,0.12)] transition-all duration-300 text-left border-emerald-500/30 hover:border-emerald-400/70 bg-white dark:bg-[#1b242c] hover:shadow-[0_0_30px_rgba(16,185,129,0.18)]"
            >
              {/* Top Row: Icon Badge & Counter */}
              <div className="flex items-start justify-between">
                <div className="lu-icon-badge w-12 h-12 rounded-xl border flex items-center justify-center bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 group-hover:scale-105 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20 transition-all">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="block text-[11px] font-semibold tracking-wider text-gray-500 dark:text-slate-400 uppercase">TOTAL</span>
                  <span className="block text-3xl font-bold text-ink mt-0.5">{stats.total}</span>
                </div>
              </div>

              {/* Bottom Row: Service Name & Status Pill */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-ink group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                  {title}
                </h3>
                <div className="lu-pill mt-3 inline-flex items-center gap-2 px-3.5 py-1 rounded-full border bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300 text-xs font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  <span>{stats.akanDatang} akan datang</span>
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
