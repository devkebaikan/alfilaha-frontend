import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiExternalLink,
  FiInfo,
  FiClock,
  FiMapPin,
} from "react-icons/fi";
import { motion } from "framer-motion";
import { optimizeImage } from "../../../utils/cloudinary";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";
const fotoUrl = (nama) => (nama ? optimizeImage(nama, { w: 1200 }) : null);

// Ubah deskripsi (bisa berisi HTML) menjadi teks singkat satu baris.
const teksDeskripsi = (html) =>
  String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatRupiah = (num) => {
  if (!num) return "";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
};

const bukaWhatsApp = (nomorWa, namaLayanan) => {
  if (!nomorWa) return;
  const pesan = `Halo, saya ingin mengajukan ${namaLayanan}.`;
  const url = `https://wa.me/${nomorWa}?text=${encodeURIComponent(pesan)}`;
  window.open(url, "_blank", "noopener,noreferrer");
};

const LayananDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [layanan, setLayanan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    const fetchLayanan = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`${API}/api/layanan-usaha/${slug}`);
        if (!response.ok) {
          if (response.status === 404) {
            setError("Layanan tidak ditemukan");
          } else {
            setError("Gagal mengambil data layanan");
          }
          setLayanan(null);
          return;
        }
        const data = await response.json();
        setLayanan(data);
        document.title = `${data.nama} | Alfilaha`;
      } catch (err) {
        console.error("Fetch layanan detail error:", err);
        setError("Gagal mengambil data layanan");
        setLayanan(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLayanan();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface2">
        <div className="animate-spin h-10 w-10 border-4 border-PrimaryColor-0 rounded-full border-t-transparent" />
      </div>
    );
  }

  if (error || !layanan) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-surface2">
        <div className="text-center max-w-md">
          <h1 className="text-3xl font-bold mb-4 text-ink">
            Layanan tidak ditemukan
          </h1>
          <p className="mb-8 text-muted text-base leading-relaxed">
            Layanan yang Anda cari tidak ada atau masih dalam tahap draft.
          </p>
          <button
            onClick={() => navigate("/layanan")}
            className="inline-flex items-center gap-4 px-6 py-3 bg-PrimaryColor-0 hover:bg-green-700 text-white font-semibold rounded-lg transition"
          >
            <FiArrowLeft size={18} />
            Kembali ke layanan
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      }bgImage="/images/service-banner.jpg"
      />

      <div className="min-h-screen bg-surface2 pt-[100px] lg:pt-[140px] pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <Link
            to="/layanan"
            className="group inline-flex items-center gap-4.5 w-fit px-5 py-2.5 rounded-full bg-card border border-line text-sm font-bold text-ink shadow-sm transition-all duration-200 hover:shadow-md hover:border-green-300 hover:text-green-600 hover:-translate-y-0.5 mb-6"
          >
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400 transition-colors group-hover:bg-green-100 dark:group-hover:bg-green-500/25">
              <FiArrowLeft size={14} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            </span>
            Kembali ke Layanan
          </Link>

          <div className="bg-card rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-line flex flex-col md:flex-row">
            {/* Kolom Kiri */}
            <div className="md:w-1/2 flex flex-col border-b md:border-b-0 md:border-r border-line">
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-green-800 to-green-950">
                {layanan.foto ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={fotoUrl(layanan.foto)}
                    alt={layanan.nama}
                    className="w-full h-full object-cover opacity-85"
                    onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement.innerHTML =
                    '<div class="w-full h-full flex items-center justify-center text-green-100"><FiInfo size={72} /></div>';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-green-100">
                    <FiInfo size={72} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block px-5 py-1 bg-green-500 text-white text-xs font-bold rounded-full mb-2 shadow-sm">
                    {layanan.judul_blok || "Layanan"}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-[1.25] break-words">
                    {layanan.nama}
                  </h1>
                </div>
              </div>

              <div className="p-6 sm:p-8 flex-1">
                {/* Ringkasan */}
                {layanan.ringkasan && (
                  <div className="mb-6 p-4 rounded-xl border border-line bg-surface2">
                    <h3 className="flex items-center text-sm font-bold text-ink mb-2">
                      <FiInfo className="mr-2 text-green-500" /> Ringkasan
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {layanan.ringkasan}
                    </p>
                  </div>
                )}

                {/* Deskripsi */}
                {layanan.deskripsi && (
                  <div className="mb-6">
                    <h3 className="flex items-center text-lg font-bold text-ink mb-3">
                      <FiInfo className="mr-2 text-green-500" /> Informasi & Deskripsi
                    </h3>
                    <div
                      className="text-muted leading-relaxed text-sm sm:text-base prose prose-green prose-sm max-w-none bg-surface2 p-5 rounded-xl border border-line min-h-[150px]"
                      dangerouslySetInnerHTML={{ __html: layanan.deskripsi }}
                    />
                  </div>
                )}

                {/* Items / Paket Kegiatan */}
                {layanan.items && layanan.items.length > 0 && (
                  <div className="mb-6">
                    <h3 className="flex items-center text-lg font-bold text-ink mb-3">
                      <FiInfo className="mr-2 text-green-500" />{" "}
                      {layanan.judul_blok || "Paket Kegiatan"}
                    </h3>
                    <div className="space-y-3 bg-surface2 p-4 rounded-xl border border-line">
                      {layanan.items
                        .sort((a, b) => (a.urutan || 0) - (b.urutan || 0))
                        .map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-3 border-b border-line last:border-b-0 last:pb-0"
                          >
                            <span className="font-semibold text-ink text-sm sm:text-base">
                              {item.nama}
                            </span>
                            {item.keterangan && (
                              <span className="text-muted text-sm">
                                {item.keterangan}
                              </span>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Harga */}
                {layanan.harga_mulai && (
                  <div className="mb-6 p-4 rounded-xl border border-line bg-surface2">
                    <h3 className="flex items-center text-sm font-bold text-ink mb-1">
                      <FiInfo className="mr-2 text-green-500" /> Harga
                    </h3>
                    <p className="text-ink font-bold text-lg">
                      {formatRupiah(layanan.harga_mulai)}
                    </p>
                    {layanan.satuan_harga && (
                      <p className="text-muted text-sm mt-1">
                        {layanan.satuan_harga}
                      </p>
                    )}
                  </div>
                )}

                {/* Fasilitas */}
                {layanan.fasilitas && layanan.fasilitas.length > 0 && (
                  <div className="mb-6">
                    <h3 className="flex items-center text-lg font-bold text-ink mb-3">
                      <FiInfo className="mr-2 text-green-500" /> Fasilitas
                    </h3>
                    <div className="flex flex-wrap gap-4">
                      {layanan.fasilitas
                        .sort((a, b) => (a.urutan || 0) - (b.urutan || 0))
                        .map((fas) => (
                          <span
                            key={fas.id}
                            className="inline-flex items-center px-5 py-1.5 rounded-lg bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-300 text-xs font-medium border border-green-200 dark:border-green-500/20"
                          >
                            {fas.teks}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Kolom Kanan: Kartu Pengajuan */}
            <div className="md:w-1/2 p-6 sm:p-8 flex flex-col">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col h-full"
              >
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-500/5 dark:to-emerald-500/10 rounded-2xl border border-green-200 dark:border-green-500/20 p-6 flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center text-white">
                      <FiClock size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-ink">
                        {layanan.label_tombol || "Ajukan Kunjungan"}
                      </h2>
                      <p className="text-xs text-muted">
                        Hubungi admin untuk informasi lebih lanjut
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="flex items-center gap-4 text-sm text-muted">
                      <FiInfo className="text-green-500 shrink-0" />
                      <span>
                        {layanan.ringkasan || "Hubungi admin untuk info lengkap"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {layanan.nomor_wa ? (
                      <button
                        onClick={() => bukaWhatsApp(layanan.nomor_wa, layanan.nama)}
                        className="w-full py-3.5 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-4 shadow-md hover:shadow-lg"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        {layanan.label_tombol || "Ajukan Kunjungan"}
                      </button>
                    ) : (
                      <div className="w-full py-3.5 px-4 bg-surface2 text-muted text-sm font-medium rounded-xl border border-line text-center">
                        Kontak belum tersedia
                      </div>
                    )}

                    {layanan.url_eksternal && layanan.teks_tombol_eksternal && (
                      <a
                        href={layanan.url_eksternal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3.5 px-4 border-2 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300 font-bold rounded-xl transition flex items-center justify-center gap-4 hover:bg-green-50 dark:hover:bg-green-500/10"
                      >
                        {layanan.teks_tombol_eksternal}
                        <FiExternalLink size={16} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Info tambahan */}
                <div className="mt-4 p-4 rounded-xl border border-line bg-surface2">
                  <div className="flex items-start gap-4">
                    <FiInfo className="text-green-500 shrink-0 mt-0.5" size={18} />
                    <div>
                      <p className="text-xs text-muted leading-relaxed">
                        Klik tombol di atas untuk menghubungi admin melalui WhatsApp.
                        Tim kami akan membantu Anda mengatur jadwal kunjungan.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LayananDetail;
