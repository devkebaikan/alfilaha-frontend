import { useState, useEffect } from "react";
import { FiAlertTriangle, FiPower, FiEyeOff, FiArrowLeft, FiSave } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import LayananUsahaForm from "./LayananUsahaForm";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const JENIS_LAYANAN = [
  { slug: "eduwisata", label: "Kunjungan Eduwisata" },
  { slug: "kamping", label: "Kunjungan Kemah" },
  { slug: "studi-banding", label: "Kunjungan Studi Banding" },
  { slug: "olahraga", label: "Kunjungan Olahraga" },
  { slug: "resto", label: "Kunjungan Resto" },
];

const BADGE_STATUS = {
  draft: {
    label: "Draft",
    cls: "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300",
  },
  dipublikasikan: {
    label: "Dipublikasikan",
    cls: "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300",
  },
};

const LayananUsahaManager = ({ activeTab, onTabChange }) => {
  const notif = useNotifikasi();
  const [layananList, setLayananList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fullLayananData, setFullLayananData] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const isMainIndex = activeTab === "layanan-usaha" || !activeTab.startsWith("layanan-usaha-");
  const currentSlug = isMainIndex ? "" : activeTab.replace("layanan-usaha-", "");

  useEffect(() => {
    fetchLayanan();
  }, [activeTab]);

  const fetchLayanan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminFetch(`${API}/api/admin/layanan-usaha`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setLayananList(list);

        if (!isMainIndex && currentSlug) {
          const match = list.find((l) => l.slug === currentSlug);
          if (match) {
            // Layanan sudah ada — fetch detail
            const detailRes = await adminFetch(`${API}/api/admin/layanan-usaha/${match.id}`);
            if (detailRes.ok) {
              const detailData = await detailRes.json();
              setFullLayananData(detailData);
            }
          } else {
            // Layanan belum ada — set initial data kosong dengan slug
            setFullLayananData({
              id: null,
              slug: currentSlug,
              nama: "",
              ringkasan: "",
              deskripsi: "",
              foto: null,
              harga_mulai: "",
              satuan_harga: "",
              nomor_wa: "",
              judul_blok: "",
              label_tombol: "Ajukan kunjungan",
              url_eksternal: "",
              teks_tombol_eksternal: "",
              urutan: 0,
              status: "draft",
              items: [],
              fasilitas: [],
            });
          }
        }
      } else {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("alfilaha_admin_token");
          window.location.replace("/admin");
          return;
        }
        setError(`Gagal memuat data (${res.status})`);
      }
    } catch (err) {
      console.error("Fetch layanan admin gagal:", err);
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    fetchLayanan();
  };

  const validatePublish = (layanan) => {
    const errors = [];
    if (!layanan.nama || !layanan.nama.trim()) {
      errors.push("Nama wajib diisi");
    }
    if (!layanan.ringkasan) {
      errors.push("Ringkasan wajib diisi");
    }
    if (!layanan.foto) {
      errors.push("Foto wajib diunggah");
    }
    return errors;
  };

  const handleToggleStatus = async (layanan) => {
    const newStatus =
      layanan.status === "draft" ? "dipublikasikan" : "draft";

    if (newStatus === "dipublikasikan") {
      const errors = validatePublish(layanan);
      if (errors.length > 0) {
        notif.error(errors.join(", "));
        return;
      }
    }

    const confirmed = window.confirm(
      `${newStatus === "dipublikasikan" ? "Publikasikan" : "Tarik"} "${layanan.nama}"?`
    );
    if (!confirmed) return;

    setTogglingId(layanan.id);
    try {
      const formData = new FormData();
      formData.append("nama", layanan.nama);
      formData.append("ringkasan", layanan.ringkasan || "");
      formData.append("deskripsi", layanan.deskripsi || "");
      formData.append("harga_mulai", layanan.harga_mulai || "");
      formData.append("satuan_harga", layanan.satuan_harga || "");
      formData.append("nomor_wa", layanan.nomor_wa || "");
      formData.append("judul_blok", layanan.judul_blok || "");
      formData.append("label_tombol", layanan.label_tombol || "Ajukan kunjungan");
      formData.append("url_eksternal", layanan.url_eksternal || "");
      formData.append("teks_tombol_eksternal", layanan.teks_tombol_eksternal || "");
      formData.append("status", newStatus);
      formData.append("urutan", layanan.urutan || 0);
      formData.append("items", JSON.stringify(layanan.items || []));
      formData.append("fasilitas", JSON.stringify(layanan.fasilitas || []));

      const res = await adminFetch(
        `${API}/api/admin/layanan-usaha/${layanan.id}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      if (res.ok) {
        const msg =
          newStatus === "dipublikasikan"
            ? `${layanan.nama} dipublikasikan`
            : `${layanan.nama} ditarik`;
        notif.success(msg);
        await fetchLayanan();
      } else {
        const data = await res.json().catch(() => ({}));
        notif.error(data.error || `Gagal (${res.status})`);
      }
    } catch (err) {
      console.error("Toggle status gagal:", err);
      notif.error("Tidak bisa terhubung ke server.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleFormSave = async () => {
    notif.success("Data berhasil disimpan");
    await fetchLayanan();
  };

  const categoryLabel = JENIS_LAYANAN.find(j => j.slug === currentSlug)?.label || "Layanan & Usaha";

  return (
    <div className="space-y-6">
      {/* Loading & Error States */}
      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin h-10 w-10 border-4 border-PrimaryColor-0 rounded-full border-t-transparent" />
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 dark:bg-red-500/10 border-2 border-red-200 dark:border-red-500/30 rounded-2xl p-6 flex items-start gap-4">
          <FiAlertTriangle className="text-red-600 dark:text-red-400 shrink-0" size={24} />
          <div className="flex-1">
            <p className="text-red-700 dark:text-red-300 font-bold">{error}</p>
            <button onClick={handleRetry} className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-sm">Coba Lagi</button>
          </div>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {isMainIndex ? (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-ink">
                  Layanan & Usaha
                </h1>
                <p className="text-muted text-sm mt-1">
                  Pilih kategori layanan untuk dikelola.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {JENIS_LAYANAN.map((jenis) => {
                  const match = layananList.find(l => l.slug === jenis.slug);
                  return (
                    <div key={jenis.slug} className="bg-card rounded-2xl border border-line p-6 shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col justify-between" onClick={() => onTabChange && onTabChange(`layanan-usaha-${jenis.slug}`)}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-bold text-ink text-lg">{jenis.label}</h3>
                          {match && (
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${BADGE_STATUS[match.status]?.cls}`}>
                              {BADGE_STATUS[match.status]?.label}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted mb-4 line-clamp-2">{match?.ringkasan || "Belum ada ringkasan"}</p>
                      </div>
                      <button className="w-full py-2.5 bg-surface2 hover:bg-line text-ink rounded-xl text-sm font-semibold transition">Kelola Layanan</button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : fullLayananData ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-ink">
                      {fullLayananData.id ? `Kelola ${categoryLabel}` : `Tambah ${categoryLabel}`}
                    </h1>
                    <p className="text-muted text-sm mt-1">
                      {fullLayananData.id ? 'Perbarui informasi dan publikasikan layanan ini.' : 'Buat layanan baru dan publikasikan.'}
                    </p>
                  </div>
                  {fullLayananData.id && (
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${BADGE_STATUS[fullLayananData.status]?.cls}`}>
                        {BADGE_STATUS[fullLayananData.status]?.label}
                      </span>
                      <button
                        onClick={() => handleToggleStatus(fullLayananData)}
                        disabled={togglingId === fullLayananData.id}
                        className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${fullLayananData.status === 'draft' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-green-100 text-green-800 hover:bg-green-200'} ${togglingId === fullLayananData.id ? 'opacity-50' : ''}`}
                      >
                        {fullLayananData.status === 'draft' ? <><FiPower size={14} /> Publikasikan</> : <><FiEyeOff size={14} /> Tarik ke Draft</>}
                      </button>
                    </div>
                  )}
                </div>

                <LayananUsahaForm
                  initialData={fullLayananData}
                  onSave={handleFormSave}
                  onSaveAndContinue={handleFormSave}
                  onCancel={() => onTabChange && onTabChange("layanan-usaha")}
                  onToggleStatus={() => handleToggleStatus(fullLayananData)}
                  isTogglingStatus={togglingId === fullLayananData.id}
                />
              </div>
            ) : (
              <div className="flex justify-center items-center py-20">
                <p className="text-muted">Memuat form...</p>
              </div>
            )
          )}
        </>
      )}
    </div>
  );
};

export default LayananUsahaManager;
