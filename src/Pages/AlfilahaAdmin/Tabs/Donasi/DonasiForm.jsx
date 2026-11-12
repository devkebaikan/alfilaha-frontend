import { useState, useRef, useEffect } from "react";
import { FiSave, FiArrowLeft, FiTrash2, FiUpload, FiAlertTriangle } from "react-icons/fi";
import { validateImageFile, optimizeImage } from "../../../../utils/cloudinary";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const MATA_UANG_OPTIONS = [
  { value: "IDR", label: "IDR (Rupiah)" },
  { value: "USD", label: "USD (Dollar)" },
  { value: "EUR", label: "EUR (Euro)" },
  { value: "MYR", label: "MYR (Ringgit)" },
];

const DonasiForm = ({ initialData, onSave, onCancel }) => {
  const isEdit = !!initialData?.id;
  const gambarInputRef = useRef(null);
  const logoInputRef = useRef(null);

  const [formData, setFormData] = useState({
    judul: "",
    deskripsi: "",
    gambar: null,
    mitra_nama: "",
    mitra_logo: null,
    terkumpul: "0",
    target: "",
    mata_uang: "IDR",
    link_donasi: "",
    status: "aktif",
  });

  const [gambarPreview, setGambarPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  // Pesan kegagalan dari server ditampilkan di dalam form (bukan hanya alert),
  // supaya penyebab seperti ukuran/tipe file terbaca jelas.
  const [submitError, setSubmitError] = useState("");
  // Penanda user menekan tombol hapus gambar/logo saat edit. Tanpa ini,
  // backend tidak tahu apakah gambar lama dipertahankan atau dihapus.
  const [hapusGambar, setHapusGambar] = useState(false);
  const [hapusLogo, setHapusLogo] = useState(false);

  useEffect(() => {
    setHapusGambar(false);
    setHapusLogo(false);
    if (initialData) {
      setFormData({
        judul: initialData.judul || "",
        deskripsi: initialData.deskripsi || "",
        gambar: null,
        mitra_nama: initialData.mitra_nama || "",
        mitra_logo: null,
        terkumpul: String(initialData.terkumpul || "0"),
        target: String(initialData.target || ""),
        mata_uang: initialData.mata_uang || "IDR",
        link_donasi: initialData.link_donasi || "",
        status: initialData.status || "aktif",
      });

      if (initialData.gambar_url) {
        setGambarPreview(optimizeImage(initialData.gambar_url, { w: 400 }));
      }
      if (initialData.mitra_logo_url) {
        setLogoPreview(optimizeImage(initialData.mitra_logo_url, { w: 200 }));
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSubmitError("");
  };

  const handleGambarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const pesanError = validateImageFile(file);
    if (pesanError) {
      setErrors((prev) => ({ ...prev, gambar: pesanError }));
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({ ...prev, gambar: file }));
    setGambarPreview(URL.createObjectURL(file));
    setHapusGambar(false);
    setErrors((prev) => ({ ...prev, gambar: "" }));
    setSubmitError("");
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const pesanError = validateImageFile(file);
    if (pesanError) {
      setErrors((prev) => ({ ...prev, mitra_logo: pesanError }));
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({ ...prev, mitra_logo: file }));
    setLogoPreview(URL.createObjectURL(file));
    setHapusLogo(false);
    setErrors((prev) => ({ ...prev, mitra_logo: "" }));
    setSubmitError("");
  };

  const removeGambar = () => {
    setFormData((prev) => ({ ...prev, gambar: null }));
    setGambarPreview(null);
    setHapusGambar(Boolean(initialData?.gambar_url));
    if (gambarInputRef.current) gambarInputRef.current.value = "";
  };

  const removeLogo = () => {
    setFormData((prev) => ({ ...prev, mitra_logo: null }));
    setLogoPreview(null);
    setHapusLogo(Boolean(initialData?.mitra_logo_url));
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.judul.trim()) {
      newErrors.judul = "Judul wajib diisi";
    }

    if (!formData.target || parseFloat(formData.target) <= 0) {
      newErrors.target = "Target harus lebih besar dari 0";
    }

    if (!formData.link_donasi.trim()) {
      newErrors.link_donasi = "Link donasi wajib diisi";
    } else if (!/^https?:\/\/.+/.test(formData.link_donasi)) {
      newErrors.link_donasi = "Link harus berupa URL yang valid (http:// atau https://)";
    }

    const terkumpul = parseFloat(formData.terkumpul) || 0;
    const target = parseFloat(formData.target) || 0;
    if (terkumpul > target) {
      newErrors.terkumpul = "Terkumpul tidak boleh melebihi target";
    }

    if (!isEdit && !formData.gambar && !initialData?.gambar_url) {
      newErrors.gambar = "Gambar utama wajib diunggah";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSaving(true);
    setSubmitError("");

    try {
      const data = new FormData();
      data.append("judul", formData.judul);
      data.append("deskripsi", formData.deskripsi || "");
      data.append("mitra_nama", formData.mitra_nama || "");
      data.append("terkumpul", formData.terkumpul || "0");
      data.append("target", formData.target);
      data.append("mata_uang", formData.mata_uang);
      data.append("link_donasi", formData.link_donasi);
      data.append("status", formData.status);

      if (formData.gambar instanceof File) {
        data.append("gambar", formData.gambar);
      }

      if (formData.mitra_logo instanceof File) {
        data.append("mitra_logo", formData.mitra_logo);
      }

      if (isEdit && hapusGambar) data.append("hapus_gambar", "1");
      if (isEdit && hapusLogo) data.append("hapus_mitra_logo", "1");

      const url = initialData?.id
        ? `${API}/api/donasi/${initialData.id}`
        : `${API}/api/donasi`;
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("alfilaha_admin_token")}`,
        },
        body: data,
      });

      if (res.ok) {
        onSave();
      } else {
        const errData = await res.json().catch(() => ({}));
        const errorMsg = errData.error || errData.message || `Gagal menyimpan data donasi (HTTP ${res.status})`;
        console.error("Server error:", res.status, errData);
        setSubmitError(errorMsg);
      }
    } catch (err) {
      console.error("Save error:", err);
      setSubmitError(`Gagal menghubungi server: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onCancel}
            className="p-5 hover:bg-surface2 rounded-lg transition-colors"
            title="Kembali"
          >
            <FiArrowLeft size={20} className="text-HeadingColor-0" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-HeadingColor-0">
              {isEdit ? "Edit Donasi" : "Tambah Donasi Baru"}
            </h2>
            <p className="text-sm text-TextColor-0 mt-1">
              Isi form untuk {isEdit ? "mengubah" : "menambahkan"} program donasi
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-BorderColor-0 p-6 space-y-6">
        {/* Gambar Utama */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Gambar Utama <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {gambarPreview && (
              <div className="relative inline-block">
                <img
                  src={gambarPreview}
                  alt="Preview gambar"
                  className="w-full max-w-md h-48 object-cover rounded-lg border border-BorderColor-0"
                />
                <button
                  type="button"
                  onClick={removeGambar}
                  className="absolute top-2 right-2 p-5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  title="Hapus gambar"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            )}
            <div>
              <input
                ref={gambarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleGambarUpload}
                className="hidden"
                id="gambar-input"
              />
              <label
                htmlFor="gambar-input"
                className="inline-flex items-center gap-4 px-5 py-2.5 bg-surface2 hover:bg-surface2/80 text-HeadingColor-0 rounded-lg cursor-pointer transition-colors border border-BorderColor-0"
              >
                <FiUpload size={16} />
                {gambarPreview ? "Ganti Gambar" : "Pilih Gambar"}
              </label>
              <p className="text-xs text-TextColor-0 mt-1">
                Format: JPG, PNG, WebP. Maksimal 10MB. Rasio ideal: 410x280
              </p>
            </div>
          </div>
          {errors.gambar && (
            <p className="text-sm text-red-500 mt-1">{errors.gambar}</p>
          )}
        </div>

        {/* Judul */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Judul Program Donasi <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="judul"
            value={formData.judul}
            onChange={handleChange}
            placeholder="Contoh: Penggalangan Dana Penanaman Pohon 2024"
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
          />
          {errors.judul && (
            <p className="text-sm text-red-500 mt-1">{errors.judul}</p>
          )}
        </div>

        {/* Deskripsi */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Deskripsi Singkat
          </label>
          <textarea
            name="deskripsi"
            value={formData.deskripsi}
            onChange={handleChange}
            rows={3}
            placeholder="Deskripsi singkat program donasi..."
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30 resize-none"
          />
        </div>

        {/* Mitra Galang */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Nama Mitra Galang Dana
            </label>
            <input
              type="text"
              name="mitra_nama"
              value={formData.mitra_nama}
              onChange={handleChange}
              placeholder="Contoh: Yayasan Al Filaha"
              className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Logo Mitra
            </label>
            <div className="space-y-2">
              {logoPreview && (
                <div className="relative inline-block">
                  <img
                    src={logoPreview}
                    alt="Preview logo"
                    className="h-16 w-auto object-contain rounded border border-BorderColor-0 p-5 bg-white"
                  />
                  <button
                    type="button"
                    onClick={removeLogo}
                    className="absolute -top-2 -right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
                    title="Hapus logo"
                  >
                    <FiTrash2 size={12} />
                  </button>
                </div>
              )}
              <div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-input"
                />
                <label
                  htmlFor="logo-input"
                  className="inline-flex items-center gap-4 px-5 py-2 bg-surface2 hover:bg-surface2/80 text-HeadingColor-0 text-sm rounded-lg cursor-pointer transition-colors border border-BorderColor-0"
                >
                  <FiUpload size={14} />
                  {logoPreview ? "Ganti Logo" : "Pilih Logo"}
                </label>
              </div>
            </div>
            {errors.mitra_logo && (
              <p className="text-sm text-red-500 mt-1">{errors.mitra_logo}</p>
            )}
          </div>
        </div>

        {/* Dana */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Dana Terkumpul
            </label>
            <input
              type="number"
              name="terkumpul"
              value={formData.terkumpul}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="0"
              className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
            />
            {errors.terkumpul && (
              <p className="text-sm text-red-500 mt-1">{errors.terkumpul}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Target Dana <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="target"
              value={formData.target}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="10000000"
              className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
            />
            {errors.target && (
              <p className="text-sm text-red-500 mt-1">{errors.target}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Mata Uang
            </label>
            <select
              name="mata_uang"
              value={formData.mata_uang}
              onChange={handleChange}
              className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
            >
              {MATA_UANG_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Link Donasi */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Link Donasi <span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            name="link_donasi"
            value={formData.link_donasi}
            onChange={handleChange}
            placeholder="https://beramalbersama.com/home"
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
          />
          <p className="text-xs text-TextColor-0 mt-1">
            URL lengkap yang akan dibuka saat tombol "Donasi Sekarang" diklik
          </p>
          {errors.link_donasi && (
            <p className="text-sm text-red-500 mt-1">{errors.link_donasi}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Status Publikasi
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
          >
            <option value="aktif">Aktif (tampil di halaman publik)</option>
            <option value="nonaktif">Nonaktif (hanya tampil di admin)</option>
          </select>
        </div>

        {/* Pesan gagal simpan (mis. ukuran/tipe file) */}
        {submitError && (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-start gap-4 rounded-lg border border-red-300 bg-red-50 px-5 py-3 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
          >
            <FiAlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-BorderColor-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-BorderColor-0 hover:bg-surface2 text-HeadingColor-0 rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-4 px-5 py-2.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Menyimpan...
              </>
            ) : (
              <>
                <FiSave size={16} />
                Simpan Donasi
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DonasiForm;
