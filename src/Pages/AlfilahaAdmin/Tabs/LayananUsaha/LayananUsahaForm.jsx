import { useState, useEffect } from "react";
import { FiArrowLeft, FiSave, FiPlus, FiCheck, FiAlertCircle } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import { keTanggalInput } from "../../../../utils/tanggal";

const API = import.meta.env.VITE_PUBLIC_API;

const JENIS_BACKEND = {
  eduwisata: "eduwisata",
  kamping: "kamping",
  "studi-banding": "studi_banding",
  olahraga: "olahraga",
  resto: "resto",
};

const STATUS_BACKEND = {
  Baru: "baru",
  Dikonfirmasi: "dikonfirmasi",
  Berlangsung: "berlangsung",
  Selesai: "selesai",
  Batal: "batal",
};

const STATUS_DISPLAY = {
  baru: "Baru",
  dikonfirmasi: "Dikonfirmasi",
  berlangsung: "Berlangsung",
  selesai: "Selesai",
  batal: "Batal",
};

const CONFIG = {
  eduwisata: {
    label: "Eduwisata",
    kategori: "Kunjungan Eduwisata"
  },
  kamping: {
    label: "Kamping",
    kategori: "Kunjungan Kamping"
  },
  "studi-banding": {
    label: "Studi Banding",
    kategori: "Kunjungan Studi Banding"
  },
  olahraga: {
    label: "Olahraga",
    kategori: "Kunjungan Olahraga"
  },
  resto: {
    label: "Resto",
    kategori: "Kunjungan Resto"
  }
};

const JENIS_OPTIONS = [
  "Sekolah (SD)",
  "Sekolah (SMP/SMA)",
  "Komunitas",
  "Keluarga/Umum"
];

const STATUS_OPTIONS = ["Baru", "Dikonfirmasi", "Berlangsung", "Selesai", "Batal"];

// value = nilai yang diterima backend (data_khusus.paket), label = tampilan.
// Backend hanya menyimpan value di daftar ini; label lama tetap dikenali saat edit.
export const PAKET_OPTIONS = [
  { value: "kebun_anggur", label: "Kebun anggur" },
  { value: "peternakan", label: "Peternakan" },
  { value: "tanam_pohon", label: "Tanam pohon" },
  { value: "paket_lengkap", label: "Paket lengkap" },
];

const keNilaiPaket = (p) => {
  const teks = String(p || "").trim();
  const cocok = PAKET_OPTIONS.find(
    (o) => o.value === teks || o.label.toLowerCase() === teks.toLowerCase(),
  );
  return cocok ? cocok.value : null;
};

// Kolom status_bayar di database: ENUM('belum_bayar','dp','lunas')
const STATUS_BAYAR_OPTIONS = [
  { value: "belum_bayar", label: "Belum Bayar" },
  { value: "dp", label: "DP" },
  { value: "lunas", label: "Lunas" },
];

const keNilaiStatusBayar = (v) => {
  const teks = String(v || "").trim().toLowerCase().replace(/\s+/g, "_");
  return STATUS_BAYAR_OPTIONS.some((o) => o.value === teks) ? teks : "belum_bayar";
};

const LayananUsahaForm = ({ jenis, kunjunganId, onBack, onSuccess }) => {
  const notif = useNotifikasi();
  const conf = CONFIG[jenis] || CONFIG.eduwisata;
  const jenisBackend = JENIS_BACKEND[jenis] || "eduwisata";
  const isEdit = !!kunjunganId;

  // Form data
  const [formData, setFormData] = useState({
    nama_rombongan: "",
    jenis_rombongan: "",
    nama_pic: "",
    no_whatsapp: "",
    jumlah_peserta: "",
    jumlah_pendamping: "",
    tanggal_kunjungan: "",
    jam_mulai: "",
    jam_selesai: "",
    lokasi: "",
    pemandu: "",
    paket_kegiatan: [],
    catat_biaya: false,
    total_biaya: "",
    dp: "",
    status_bayar: "belum_bayar",
    catatan_internal: "",
    status: "Baru"
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [hasChanges, setHasChanges] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  // Load data untuk edit
  useEffect(() => {
    if (isEdit) {
      loadKunjungan();
    }
  }, [kunjunganId]);

  const loadKunjungan = async () => {
    setLoadingData(true);
    try {
      const res = await adminFetch(`${API}/api/admin/kunjungan/${kunjunganId}`);
      if (!res.ok) throw new Error("Gagal memuat data");
      const data = await res.json();
      
      // Parse data_khusus.paket jika ada
      let paket = data.data_khusus?.paket || data.paket_kegiatan || [];
      if (typeof paket === "string") {
        try {
          paket = JSON.parse(paket);
        } catch (e) {
          paket = [];
        }
      }

      paket = Array.isArray(paket)
        ? [...new Set(paket.map(keNilaiPaket).filter(Boolean))]
        : [];

      setFormData({
        nama_rombongan: data.nama_instansi || data.nama_rombongan || "",
        jenis_rombongan: data.jenis_rombongan || "",
        nama_pic: data.nama_pic || "",
        no_whatsapp: data.no_wa_pic || data.no_whatsapp || "",
        jumlah_peserta: data.jumlah_peserta ?? "",
        jumlah_pendamping: data.jumlah_pendamping ?? "",
        tanggal_kunjungan: keTanggalInput(data.tanggal_kunjungan),
        jam_mulai: data.jam_mulai || "",
        jam_selesai: data.jam_selesai || "",
        lokasi: data.data_khusus?.lokasi_area || data.lokasi || "",
        pemandu: data.data_khusus?.pemandu || data.pemandu || "",
        paket_kegiatan: paket,
        catat_biaya: Boolean(data.catat_biaya),
        total_biaya: data.total_biaya || "",
        dp: data.dp || "",
        status_bayar: keNilaiStatusBayar(data.status_bayar),
        catatan_internal: data.catatan_internal || "",
        // status dari backend bisa "Dikonfirmasi" (Title Case) atau "dikonfirmasi"
        status: STATUS_DISPLAY[String(data.status || "").toLowerCase()] || data.status || "Baru"
      });
    } catch (err) {
      notif.error("Gagal memuat data kunjungan: " + err.message);
      onBack();
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
    // Clear error untuk field ini
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const togglePaket = (paket) => {
    setFormData(prev => ({
      ...prev,
      paket_kegiatan: prev.paket_kegiatan.includes(paket)
        ? prev.paket_kegiatan.filter(p => p !== paket)
        : [...prev.paket_kegiatan, paket]
    }));
    setHasChanges(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nama_rombongan.trim()) {
      newErrors.nama_rombongan = "Nama rombongan wajib diisi";
    }
    if (!formData.jenis_rombongan) {
      newErrors.jenis_rombongan = "Jenis rombongan wajib dipilih";
    }
    if (!formData.nama_pic.trim()) {
      newErrors.nama_pic = "Nama PIC wajib diisi";
    }
    if (!formData.no_whatsapp.trim()) {
      newErrors.no_whatsapp = "No. WhatsApp wajib diisi";
    } else if (!/^[0-9+\-\s()]+$/.test(formData.no_whatsapp)) {
      newErrors.no_whatsapp = "Format nomor WhatsApp tidak valid";
    }
    if (!formData.jumlah_peserta || formData.jumlah_peserta <= 0) {
      newErrors.jumlah_peserta = "Jumlah peserta harus lebih dari 0";
    }
    if (!formData.tanggal_kunjungan) {
      newErrors.tanggal_kunjungan = "Tanggal kunjungan wajib diisi";
    }

    setErrors(newErrors);
    return newErrors;
  };

  const handleSubmit = async (saveAndAddAnother = false) => {
    const hasilValidasi = validateForm();
    if (Object.keys(hasilValidasi).length > 0) {
      // Scroll ke error pertama (pakai hasil validasi terbaru, bukan state lama)
      const firstErrorField = Object.keys(hasilValidasi)[0];
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        jenis: jenisBackend,
        nama_instansi: formData.nama_rombongan.trim(),
        jenis_rombongan: formData.jenis_rombongan,
        nama_pic: formData.nama_pic.trim(),
        no_wa_pic: formData.no_whatsapp.trim(),
        jumlah_peserta: parseInt(formData.jumlah_peserta),
        jumlah_pendamping: parseInt(formData.jumlah_pendamping) || 0,
        tanggal_kunjungan: formData.tanggal_kunjungan,
        jam_mulai: formData.jam_mulai || null,
        jam_selesai: formData.jam_selesai || null,
        status: STATUS_BACKEND[formData.status] || "baru",
        catat_biaya: Boolean(formData.catat_biaya),
        // kolom total_biaya & dp bertipe INT
        total_biaya: formData.catat_biaya ? Math.max(0, Math.round(Number(formData.total_biaya) || 0)) : 0,
        dp: formData.catat_biaya ? Math.max(0, Math.round(Number(formData.dp) || 0)) : 0,
        status_bayar: formData.catat_biaya ? keNilaiStatusBayar(formData.status_bayar) : "belum_bayar",
        catatan_internal: formData.catatan_internal.trim() || null,
        data_khusus: {
          paket: formData.paket_kegiatan,
          lokasi_area: formData.lokasi.trim() || null,
          pemandu: formData.pemandu.trim() || null,
        }
      };

      const url = isEdit ? `${API}/api/admin/kunjungan/${kunjunganId}` : `${API}/api/admin/kunjungan`;
      const method = isEdit ? "PUT" : "POST";

      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || err.error || "Gagal menyimpan data");
      }

      // Success!
      if (saveAndAddAnother) {
        // Reset form
        setFormData({
          nama_rombongan: "",
          jenis_rombongan: "",
          nama_pic: "",
          no_whatsapp: "",
          jumlah_peserta: "",
          jumlah_pendamping: "",
          tanggal_kunjungan: "",
          jam_mulai: "",
          jam_selesai: "",
          lokasi: "",
          pemandu: "",
          paket_kegiatan: [],
          catat_biaya: false,
          total_biaya: "",
          dp: "",
          status_bayar: "belum_bayar",
          catatan_internal: "",
          status: "Baru"
        });
        setHasChanges(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
        // Show toast (akan ditangani parent)
        onSuccess?.({ message: "Kunjungan berhasil ditambahkan", addAnother: true });
      } else {
        onSuccess?.({ message: isEdit ? "Kunjungan berhasil diperbarui" : "Kunjungan berhasil ditambahkan" });
        onBack();
      }
    } catch (err) {
      setErrors({ submit: err.message });
      // Scroll to top untuk lihat error
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      setShowCancelDialog(true);
    } else {
      onBack();
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-emerald-500 rounded-full border-t-transparent mx-auto mb-4" />
          <p className="text-muted font-bold">Memuat data...</p>
        </div>
      </div>
    );
  }

  const totalPeserta = (parseInt(formData.jumlah_peserta) || 0) + (parseInt(formData.jumlah_pendamping) || 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <button 
          onClick={handleCancel}
          className="w-10 h-10 rounded-xl border border-line hover:bg-surface2 flex items-center justify-center transition-colors shrink-0"
          aria-label="Kembali"
        >
          <FiArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight leading-tight">
            {isEdit ? "Edit" : "Tambah"} Kunjungan {conf.label}
          </h1>
          <p className="text-muted text-sm mt-1">Isi data rombongan. Tanda * wajib diisi.</p>
        </div>
      </div>

      {/* SUBMIT ERROR */}
      {errors.submit && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-2xl p-4 flex items-start gap-3">
          <FiAlertCircle className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={20} />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-red-900 dark:text-red-300 text-sm">Gagal menyimpan</p>
            <p className="text-red-700 dark:text-red-400 text-sm mt-1">{errors.submit}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 min-[1300px]:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        {/* FORM CARDS */}
        <div className="space-y-6">
          {/* 1. DATA ROMBONGAN */}
          <div className="bg-card rounded-3xl border border-line shadow-sm p-5 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black">
                1
              </div>
              <h2 className="text-xl font-black text-ink">Data Rombongan</h2>
            </div>

            <div className="space-y-5">
              {/* Nama Rombongan */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Nama Rombongan/Instansi *
                </label>
                <input
                  type="text"
                  name="nama_rombongan"
                  value={formData.nama_rombongan}
                  onChange={(e) => handleChange("nama_rombongan", e.target.value)}
                  className={`w-full h-12 px-4 bg-surface2 border ${errors.nama_rombongan ? "border-red-500" : "border-line"} focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all`}
                  placeholder="Contoh: SMAN 1 Jakarta"
                />
                {errors.nama_rombongan && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.nama_rombongan}</p>
                )}
              </div>

              {/* Jenis Rombongan */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Jenis Rombongan *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {JENIS_OPTIONS.map(jenis => (
                    <button
                      key={jenis}
                      type="button"
                      onClick={() => handleChange("jenis_rombongan", jenis)}
                      className={`h-11 px-4 rounded-xl text-sm font-bold transition-all ${
                        formData.jenis_rombongan === jenis
                          ? "bg-emerald-600 border border-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                          : "bg-surface2 border border-line text-ink hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-300"
                      }`}
                    >
                      {jenis}
                    </button>
                  ))}
                </div>
                {errors.jenis_rombongan && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.jenis_rombongan}</p>
                )}
              </div>

              {/* Nama PIC */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Nama PIC *
                </label>
                <input
                  type="text"
                  name="nama_pic"
                  value={formData.nama_pic}
                  onChange={(e) => handleChange("nama_pic", e.target.value)}
                  className={`w-full h-12 px-4 bg-surface2 border ${errors.nama_pic ? "border-red-500" : "border-line"} focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all`}
                  placeholder="Nama penanggung jawab"
                />
                {errors.nama_pic && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.nama_pic}</p>
                )}
              </div>

              {/* No WhatsApp */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  No. WhatsApp PIC *
                </label>
                <input
                  type="text"
                  name="no_whatsapp"
                  value={formData.no_whatsapp}
                  onChange={(e) => handleChange("no_whatsapp", e.target.value)}
                  className={`w-full h-12 px-4 bg-surface2 border ${errors.no_whatsapp ? "border-red-500" : "border-line"} focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all`}
                  placeholder="08xxx"
                />
                {errors.no_whatsapp && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.no_whatsapp}</p>
                )}
              </div>

              {/* Jumlah Peserta & Pendamping */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                    Jumlah Siswa/Peserta *
                  </label>
                  <input
                    type="number"
                    name="jumlah_peserta"
                    value={formData.jumlah_peserta}
                    onChange={(e) => handleChange("jumlah_peserta", e.target.value)}
                    min="0"
                    className={`w-full h-12 px-4 bg-surface2 border ${errors.jumlah_peserta ? "border-red-500" : "border-line"} focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all`}
                    placeholder="0"
                  />
                  {errors.jumlah_peserta && (
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.jumlah_peserta}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                    Jumlah Guru/Pendamping
                  </label>
                  <input
                    type="number"
                    name="jumlah_pendamping"
                    value={formData.jumlah_pendamping}
                    onChange={(e) => handleChange("jumlah_pendamping", e.target.value)}
                    min="0"
                    className="w-full h-12 px-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. JADWAL DAN PAKET */}
          <div className="bg-card rounded-3xl border border-line shadow-sm p-5 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black">
                2
              </div>
              <h2 className="text-xl font-black text-ink">Jadwal dan Paket</h2>
            </div>

            <div className="space-y-5">
              {/* Tanggal */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Tanggal Kunjungan *
                </label>
                <input
                  type="date"
                  name="tanggal_kunjungan"
                  value={formData.tanggal_kunjungan}
                  onChange={(e) => handleChange("tanggal_kunjungan", e.target.value)}
                  className={`w-full h-12 px-4 bg-surface2 border ${errors.tanggal_kunjungan ? "border-red-500" : "border-line"} focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all`}
                />
                {errors.tanggal_kunjungan && (
                  <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">{errors.tanggal_kunjungan}</p>
                )}
              </div>

              {/* Jam Mulai & Selesai */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                    Jam Mulai
                  </label>
                  <input
                    type="time"
                    name="jam_mulai"
                    value={formData.jam_mulai}
                    onChange={(e) => handleChange("jam_mulai", e.target.value)}
                    className="w-full h-12 px-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                    Jam Selesai
                  </label>
                  <input
                    type="time"
                    name="jam_selesai"
                    value={formData.jam_selesai}
                    onChange={(e) => handleChange("jam_selesai", e.target.value)}
                    className="w-full h-12 px-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                  />
                </div>
              </div>

              {/* Lokasi */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Lokasi/Area
                </label>
                <input
                  type="text"
                  name="lokasi"
                  value={formData.lokasi}
                  onChange={(e) => handleChange("lokasi", e.target.value)}
                  className="w-full h-12 px-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                  placeholder="Lokasi kunjungan"
                />
              </div>

              {/* Pemandu */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Pemandu
                </label>
                <input
                  type="text"
                  name="pemandu"
                  value={formData.pemandu}
                  onChange={(e) => handleChange("pemandu", e.target.value)}
                  className="w-full h-12 px-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                  placeholder="Nama pemandu"
                />
              </div>

              {/* Paket Kegiatan */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                  Paket Kegiatan
                </label>
                <div className="flex flex-wrap gap-3">
                  {PAKET_OPTIONS.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => togglePaket(value)}
                      aria-pressed={formData.paket_kegiatan.includes(value)}
                      className={`h-10 px-5 rounded-full text-sm font-bold transition-all ${
                        formData.paket_kegiatan.includes(value)
                          ? "bg-emerald-600 border border-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                          : "bg-surface2 border border-line text-ink hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-300"
                      }`}
                    >
                      {label}
                      {formData.paket_kegiatan.includes(value) && <FiCheck className="inline ml-2" size={16} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. BIAYA (OPSIONAL) */}
          <div className="bg-card rounded-3xl border border-line shadow-sm p-5 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black">
                3
              </div>
              <h2 className="text-xl font-black text-ink">Biaya (Opsional)</h2>
            </div>

            <div className="space-y-5">
              {/* Toggle Catat Biaya */}
              <div>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={formData.catat_biaya}
                      onChange={(e) => handleChange("catat_biaya", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-14 h-8 bg-gray-300 dark:bg-white/15 rounded-full peer-checked:bg-emerald-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-sm"></div>
                  </div>
                  <span className="text-sm font-bold text-ink group-hover:text-emerald-600 transition-colors">
                    Catat biaya kunjungan ini
                  </span>
                </label>
              </div>

              {formData.catat_biaya && (
                <div className="space-y-5 pl-4">
                  {/* Total Biaya */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                      Total Biaya
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">Rp</span>
                      <input
                        type="number"
                        name="total_biaya"
                        value={formData.total_biaya}
                        onChange={(e) => handleChange("total_biaya", e.target.value)}
                        min="0"
                        className="w-full h-12 pl-12 pr-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* DP */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                      DP
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted font-bold">Rp</span>
                      <input
                        type="number"
                        name="dp"
                        value={formData.dp}
                        onChange={(e) => handleChange("dp", e.target.value)}
                        min="0"
                        className="w-full h-12 pl-12 pr-4 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink transition-all"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Status Bayar */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                      Status Bayar
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {STATUS_BAYAR_OPTIONS.map(({ value, label: status }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => handleChange("status_bayar", value)}
                          aria-pressed={formData.status_bayar === value}
                          className={`h-11 px-4 rounded-xl text-sm font-bold transition-all ${
                            formData.status_bayar === value
                              ? "bg-emerald-600 border border-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                              : "bg-surface2 border border-line text-ink hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-300"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. CATATAN INTERNAL */}
          <div className="bg-card rounded-3xl border border-line shadow-sm p-5 sm:p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black">
                4
              </div>
              <h2 className="text-xl font-black text-ink">Catatan Internal</h2>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted mb-2">
                Catatan
              </label>
              <textarea
                name="catatan_internal"
                value={formData.catatan_internal}
                onChange={(e) => handleChange("catatan_internal", e.target.value)}
                rows={5}
                className="w-full px-4 py-3 bg-surface2 border border-line focus:bg-card focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-ink resize-none transition-all"
                placeholder="Catatan untuk internal admin (opsional)"
              />
              <p className="text-xs text-muted mt-2 font-medium">Hanya terlihat oleh admin</p>
            </div>
          </div>
        </div>

        {/* RINGKASAN SIDEBAR */}
        <div className="min-[1300px]:sticky min-[1300px]:top-6 space-y-4">
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-3xl p-5 sm:p-6 text-white shadow-lg shadow-emerald-600/20">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] opacity-70 mb-4">Ringkasan</h3>
            
            {/* Status */}
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-2">
                {isEdit ? "Status" : "Status Awal"}
              </p>
              <div className="flex flex-wrap gap-2">
                {(isEdit ? STATUS_OPTIONS : ["Baru", "Dikonfirmasi"]).map(status => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleChange("status", status)}
                    className={`h-9 px-4 rounded-full text-xs font-bold transition-all ${
                      formData.status === status
                        ? "bg-white text-emerald-700 shadow-lg"
                        : "bg-white/10 text-white/70 hover:bg-white/20"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="space-y-3 pb-6 mb-6 border-b border-white/10">
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-70">Rombongan</span>
                <span className="text-sm font-bold truncate ml-4 max-w-[180px]">
                  {formData.nama_rombongan || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-70">Tanggal</span>
                <span className="text-sm font-bold">
                  {formData.tanggal_kunjungan 
                    ? new Date(formData.tanggal_kunjungan + "T00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-70">Total Peserta</span>
                <span className="text-sm font-bold">{totalPeserta || 0} orang</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm opacity-70">Paket</span>
                <span className="text-sm font-bold">
                  {formData.paket_kegiatan.length} dipilih
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="w-full h-12 bg-white hover:bg-gray-50 text-emerald-700 rounded-2xl font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin h-5 w-5 border-2 border-emerald-700 rounded-full border-t-transparent" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <FiSave size={18} />
                    <span>{isEdit ? "Simpan Perubahan" : "Simpan Kunjungan"}</span>
                  </>
                )}
              </button>

              {!isEdit && (
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="w-full h-12 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <FiPlus size={18} />
                  <span>Simpan dan Tambah Lagi</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="w-full h-12 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CANCEL CONFIRMATION DIALOG */}
      {showCancelDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-5">
              <FiAlertCircle size={32} />
            </div>
            <h3 className="text-xl font-black text-ink text-center mb-2">Batalkan Perubahan?</h3>
            <p className="text-muted text-center text-sm mb-6">
              Anda memiliki perubahan yang belum disimpan. Apakah Anda yakin ingin keluar tanpa menyimpan?
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="flex-1 h-12 border-2 border-line rounded-xl font-bold hover:bg-surface2 transition-all text-ink"
              >
                Lanjut Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCancelDialog(false);
                  onBack();
                }}
                className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg transition-all"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayananUsahaForm;
