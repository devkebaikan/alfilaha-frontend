import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { adminFetch } from "../../../../adminAuth";

const JENIS_LIST = [
  { title: "Eduwisata", slug: "layanan-usaha-eduwisata", kategori: "Kunjungan Eduwisata", icon: "🎓" },
  { title: "Kamping", slug: "layanan-usaha-kamping", kategori: "Kunjungan Kamping", icon: "⛺" },
  { title: "Studi Banding", slug: "layanan-usaha-studi-banding", kategori: "Kunjungan Studi Banding", icon: "📚" },
  { title: "Olahraga", slug: "layanan-usaha-olahraga", kategori: "Kunjungan Olahraga", icon: "⚽" },
  { title: "Resto", slug: "layanan-usaha-resto", kategori: "Kunjungan Resto", icon: "🍽️" },
];

const LayananUsahaSemua = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await adminFetch(
          `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan-usaha`
        );
        if (!response.ok) throw new Error("Gagal mengambil data");
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStatsForJenis = (kategori) => {
    const filtered = data.filter((item) => item.kategori === kategori);
    const akanDatang = filtered.filter((item) => {
      const tanggal = new Date(item.tanggal_kunjungan);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return tanggal >= now && (item.status === "Baru" || item.status === "Dikonfirmasi");
    }).length;
    
    return {
      total: filtered.length,
      akanDatang,
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-10 w-10 border-4 border-teal-500 rounded-full border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Layanan & Usaha</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Ringkasan kunjungan rombongan per jenis layanan
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {JENIS_LIST.map((jenis) => {
          const stats = getStatsForJenis(jenis.kategori);
          
          return (
            <button
              key={jenis.slug}
              onClick={() => navigate(`/admin/${jenis.slug}`)}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl hover:scale-105 transition-all duration-200 text-left"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl">{jenis.icon}</span>
                <div className="text-right">
                  <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</div>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {jenis.title}
              </h3>
              
              <div className="flex items-center gap-2 text-sm">
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full font-medium">
                  {stats.akanDatang} akan datang
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LayananUsahaSemua;
