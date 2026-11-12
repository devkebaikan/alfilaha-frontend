import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaArrowRightLong } from "react-icons/fa6";
import { FiInfo } from "react-icons/fi";
import { optimizeImage } from "../../../utils/cloudinary";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

// Ubah deskripsi (bisa berisi HTML) menjadi teks singkat satu baris.
const teksDeskripsi = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const LayananGrid = () => {
  const [layanan, setLayanan] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLayanan = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API}/api/layanan-usaha`);
        if (!response.ok) throw new Error("Gagal mengambil data");
        const data = await response.json();
        setLayanan(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch layanan-usaha error:", err);
        setError("Layanan belum bisa dimuat. Coba lagi.");
        setLayanan([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLayanan();
  }, []);

  const fotoUrl = (nama) =>
    nama ? optimizeImage(nama, { w: 400 }) : "";

  return (
    <>
      }bgImage="/images/service-banner.jpg"
      />

      <section className="page-top-spacing pb-16 sm:py-20 lg:py-28 bg-surface2">
        <div className="Container">
          {isLoading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin h-10 w-10 border-4 border-PrimaryColor-0 rounded-full border-t-transparent" />
            </div>
          )}

          {error && !isLoading && (
            <div className="max-w-2xl mx-auto mb-8 bg-red-50 dark:bg-red-500/10 border-2 border-red-200 dark:border-red-500/30 text-red-800 dark:text-red-300 rounded-2xl p-6">
              <p className="font-bold text-base mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!isLoading && !error && layanan.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {layanan.map((item) => (
                <div
                  key={item.id}
                  className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-line group flex flex-col"
                >
                  <div className="relative h-48 sm:h-56 overflow-hidden shrink-0 bg-gradient-to-br from-green-800 to-green-950 flex items-center justify-center">
                    {item.foto ? (
                      <img
                        loading="lazy"
                        decoding="async"
                        src={fotoUrl(item.foto)}
                        alt={item.nama}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.parentElement.innerHTML =
                        '<div class="w-full h-full flex items-center justify-center text-muted text-sm">Foto tidak tersedia</div>';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiInfo className="text-green-300 group-hover:scale-110 transition-transform duration-700" size={80} />
                      </div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <h3 className="text-xl sm:text-2xl font-bold text-ink mb-2 group-hover:text-PrimaryColor-0 transition-colors line-clamp-1 capitalize">
                      {item.nama}
                    </h3>
                    {/* Informasi & Ringkasan */}
                    <div className="mb-5 sm:mb-6 rounded-xl border border-line bg-surface2 px-5 py-3">
                      <h4 className="flex items-center text-[11px] font-bold uppercase tracking-wide text-ink mb-1.5">
                        <FiInfo className="mr-1.5 text-green-500" size={14} />
                        Informasi &amp; Ringkasan
                      </h4>
                      {teksDeskripsi(item.ringkasan) ? (
                        <p className="text-xs sm:text-[13px] leading-relaxed text-muted line-clamp-3">
                          {teksDeskripsi(item.ringkasan)}
                        </p>
                      ) : (
                        <p className="text-xs sm:text-[13px] leading-relaxed text-muted">
                          Belum ada ringkasan untuk layanan ini.
                        </p>
                      )}
                    </div>
                    <div className="mt-auto">
                      <Link
                        to={`/layanan/${item.slug}`}
                        className="flex items-center justify-center w-full gap-4 font-bold transition-all duration-300 py-3 border rounded-xl text-PrimaryColor-0 border-green-200 dark:border-green-500/30 hover:bg-PrimaryColor-0 hover:text-white hover:border-PrimaryColor-0 hover:shadow-md active:bg-PrimaryColor-0 active:text-white active:border-PrimaryColor-0 active:shadow-md"
                      >
                        Detail <FaArrowRightLong />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && layanan.length === 0 && (
            <div className="text-center py-20 text-muted text-lg">
              Belum ada layanan yang dipublikasikan.
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default LayananGrid;
