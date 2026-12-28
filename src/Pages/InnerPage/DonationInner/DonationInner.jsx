import { useState, useEffect } from "react";
import DonationInnerCard from "./DonationInnerCard";
import { FiAlertCircle, FiRefreshCw, FiCopy, FiCheck, FiMaximize2, FiX, FiDownload } from "react-icons/fi";

const CEK_TRANSFER = [
  <>Nama pemilik rekening: <strong className="font-bold text-white">ECOPESANTREN ALFILAHA</strong></>,
  "Nomor rekening sama dengan yang tertera di halaman ini",
  "Simpan bukti transfer untuk konfirmasi",
];

const REKENING = { bank: "BSI", namaBank: "Bank Syariah Indonesia", nomor: "7371626586", atasNama: "ECOPESANTREN ALFILAHA" };
const QRIS_SRC = "/images/donasi/qris-alfilaha.jpg";

const salinTeks = async (teks) => {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    // Fallback untuk browser/HTTP tanpa Clipboard API
    const ta = document.createElement("textarea");
    ta.value = teks;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
};

const DonationInner = () => {
  const [donasi, setDonasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tersalin, setTersalin] = useState(false);
  const [qrBesar, setQrBesar] = useState(false);

  // Lightbox QRIS: kunci scroll halaman & tutup dengan Escape
  useEffect(() => {
    if (!qrBesar) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setQrBesar(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [qrBesar]);

  useEffect(() => {
    if (!tersalin) return undefined;
    const t = setTimeout(() => setTersalin(false), 2000);
    return () => clearTimeout(t);
  }, [tersalin]);

  const handleSalin = async () => {
    if (await salinTeks(REKENING.nomor)) setTersalin(true);
  };

  const fetchDonasi = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/donasi?status=aktif`
      );
      if (!response.ok) {
        throw new Error("Gagal mengambil data donasi");
      }
      const data = await response.json();
      setDonasi(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching donasi:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonasi();
  }, []);

  // Calculate percentage
  const calculatePercent = (terkumpul, target) => {
    const percent = (parseFloat(terkumpul) / parseFloat(target)) * 100;
    return Math.min(Math.round(percent), 100).toString();
  };

  return (
    <div className="page-top-spacing">
      {/* Hero Rekening Donasi */}
      <section className="relative overflow-hidden -mt-1 md:-mt-2 bg-gradient-to-br from-[#0b5d3b] via-[#16804B] to-[#1f9a5b] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="Container relative pt-8 sm:pt-10 lg:pt-12 pb-20 sm:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_230px] lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_280px] items-center gap-7 md:gap-8 lg:gap-12 xl:gap-16">
            <div className="text-center md:text-left">
              <h1 className="font-AlbertSans font-bold text-[32px] leading-[1.15] sm:text-[40px] lg:text-[44px] xl:text-[52px] tracking-tight">
                Rekening Donasi
              </h1>
              <p className="font-AlbertSans text-white/90 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto md:mx-0 mt-3 sm:mt-4">
                Transfer hanya ke rekening resmi di bawah ini. Lebih mudah lewat halaman donasi agar nominal unik dibuat otomatis dan donasi langsung tercatat.
              </p>

              {/* Cek sebelum transfer */}
              <div className="mt-6 sm:mt-7 max-w-2xl mx-auto md:mx-0 text-left rounded-2xl sm:rounded-3xl border border-white/20 bg-white/10 backdrop-blur-sm p-5 sm:p-6">
                <p className="text-sm font-semibold text-white/80 mb-3">Cek sebelum transfer</p>
                <ul className="space-y-2.5">
                  {CEK_TRANSFER.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[15px] sm:text-base text-white/95 leading-snug">
                      <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                        <FiCheck className="w-3.5 h-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* QRIS */}
            <div className="mx-auto md:mx-0 w-full max-w-[260px] sm:max-w-[280px] rounded-3xl border border-white/25 bg-white/10 backdrop-blur-sm p-3 sm:p-4 shadow-xl shadow-black/10">
              <div className="flex items-center justify-between px-1 pb-2.5 sm:pb-3">
                <p className="text-sm font-semibold text-white/95">Scan QRIS</p>
                <button
                  type="button"
                  onClick={() => setQrBesar(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 hover:text-white transition-colors"
                  aria-label="Perbesar gambar QRIS"
                >
                  <FiMaximize2 className="w-3.5 h-3.5" /> Perbesar
                </button>
              </div>
              <button type="button" onClick={() => setQrBesar(true)} aria-label="Perbesar gambar QRIS" className="block w-full rounded-2xl overflow-hidden bg-white cursor-zoom-in">
                <img
                  src={QRIS_SRC}
                  alt="QRIS donasi Ecopesantren Alfilaha"
                  width={1135}
                  height={1600}
                  loading="eager"
                  className="block w-full h-auto"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox QRIS */}
      {qrBesar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="QRIS donasi"
          onClick={() => setQrBesar(false)}
          className="fixed inset-0 z-[1000] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6"
          style={{ paddingTop: "max(1rem, env(safe-area-inset-top))", paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col items-center gap-3 w-full max-w-full max-h-full min-h-0">
            <div className="flex items-center justify-between w-full max-w-[min(100%,calc((100dvh-9rem)*0.709))] shrink-0">
              <p className="text-white font-semibold text-sm sm:text-base">Scan QRIS</p>
              <button
                type="button"
                onClick={() => setQrBesar(false)}
                aria-label="Tutup"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <img
              src={QRIS_SRC}
              alt="QRIS donasi Ecopesantren Alfilaha"
              width={1135}
              height={1600}
              className="block w-auto h-auto max-w-full max-h-[calc(100dvh-9rem)] min-h-0 object-contain rounded-2xl bg-white shadow-2xl"
            />
            <a
              href={QRIS_SRC}
              download="QRIS-Ecopesantren-Alfilaha.jpg"
              className="shrink-0 inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white text-[#16804B] text-sm font-semibold hover:bg-emerald-50 transition-colors"
            >
              <FiDownload className="w-4 h-4" /> Unduh QRIS
            </a>
          </div>
        </div>
      )}

      <section className="service relative flow-root pb-[120px] bg-surface z-10">
        <div className="Container">
          {/* Kartu nomor rekening */}
          <div className="relative -mt-14 sm:-mt-16 rounded-2xl sm:rounded-3xl bg-card border border-line shadow-xl shadow-black/5 dark:shadow-black/30 p-4 sm:p-6 flex items-center gap-3 sm:gap-5">
            <span className="shrink-0 w-14 h-12 sm:w-20 sm:h-16 rounded-xl sm:rounded-2xl bg-white border border-line flex items-center justify-center p-2 sm:p-2.5">
              <img
                src="/images/donasi/logo-bsi.png"
                alt={`Logo ${REKENING.namaBank} (${REKENING.bank})`}
                width={141}
                height={88}
                className="max-w-full max-h-full w-auto h-auto object-contain"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm text-muted">{REKENING.namaBank}</p>
              <p className="font-AlbertSans font-bold text-ink text-xl sm:text-3xl tracking-wider tabular-nums leading-tight">
                {REKENING.nomor}
              </p>
              <p className="text-xs sm:text-sm text-muted mt-0.5 leading-snug break-words">
                a.n. <span className="font-semibold text-ink">{REKENING.atasNama}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleSalin}
              aria-live="polite"
              aria-label={tersalin ? "Nomor rekening tersalin" : "Salin nomor rekening"}
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto px-0 sm:px-4 rounded-xl border text-sm font-semibold transition-colors ${
                tersalin
                  ? "bg-[#16804B] border-[#16804B] text-white"
                  : "border-[#16804B]/40 text-[#16804B] dark:text-emerald-400 dark:border-emerald-400/40 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
              }`}
            >
              {tersalin ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
              <span className="hidden sm:inline">{tersalin ? "Tersalin" : "Salin"}</span>
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin h-12 w-12 border-4 border-PrimaryColor-0 rounded-full border-t-transparent"></div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="max-w-md mx-auto mt-10 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
              <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <p className="text-red-700 dark:text-red-300 font-medium mb-4">
                Gagal memuat data donasi
              </p>
              <button
                onClick={fetchDonasi}
                className="inline-flex items-center gap-2 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
              >
                <FiRefreshCw className="w-4 h-4" />
                Coba Lagi
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && donasi.length === 0 && (
            <div className="max-w-md mx-auto mt-10 bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertCircle className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="text-gray-600 dark:text-gray-400 font-medium mb-2">
                Belum Ada Program Donasi
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Program donasi akan ditampilkan di sini setelah admin menambahkannya
              </p>
            </div>
          )}

          {/* Donation Cards Grid */}
          {!loading && !error && donasi.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 mt-10 sm:mt-[60px] items-stretch">
              {donasi.map((item) => (
                <div key={item.id} className="h-full">
                  <DonationInnerCard
                    donateImg={item.gambar_url ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${item.gambar_url}` : "/images/donation-4.png"}
                    donateTitle={item.judul}
                    donateDesc={item.deskripsi || ""}
                    donatePercent={calculatePercent(item.terkumpul, item.target)}
                    terkumpul={item.terkumpul}
                    target={item.target}
                    mitraNama={item.mitra_nama}
                    mitraLogo={item.mitra_logo_url ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${item.mitra_logo_url}` : null}
                    linkDonasi={item.link_donasi || "#"}
                    mataUang={item.mata_uang || "IDR"}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DonationInner;
