import { useState, useEffect } from "react";
import { FiUpload, FiX, FiArrowLeft } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import { clipLogo } from "../../../../utils/clipLogo";

const DonasiForm = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    judul: "",
    deskripsi: "",
    mitra_nama: "",
    terkumpul: "0",
    target: "",
    mata_uang: "IDR",
    link_donasi: "",
    status: "aktif",
  });

  const [gambar, setGambar] = useState(null);
  const [gambarPreview, setGambarPreview] = useState(null);
  const [mitraLogo, setMitraLogo] = useState(null);
  const [mitraLogoPreview, setMitraLogoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        judul: initialData.judul || "",
        deskripsi: initialData.deskripsi || "",
        mitra_nama: initialData.mitra_nama || "",
        terkumpul: initialData.terkumpul || "0",
        target: initialData.target || "",
        mata_uang: initialData.mata_uang || "IDR",
        link_donasi: initialData.link_donasi || "",
        status: initialData.status || "aktif",
      });
      if (initialData.gambar_url) {
        const apiBase = import.meta.env.VITE_PUBLIC_API;
        setGambarPreview(`${apiBase}/uploads/${initialData.gambar_url}`);
      }
      if (initialData.mitra_logo_url) {
        const apiBase = import.meta.env.VITE_PUBLIC_API;
        setMitraLogoPreview(`${apiBase}/uploads/${initialData.mitra_logo_url}`);
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleGambarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          gambar: "File harus berupa gambar",
        }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        // 5MB
        setErrors((prev) => ({
          ...prev,
          gambar: "Ukuran file maksimal 5MB",
        }));
        return;
      }
      setGambar(file);
      setGambarPreview(URL.createObjectURL(file));
      setErrors((prev) => ({
        ...prev,
        gambar: "",
      }));
    }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          mitra_logo: "File harus berupa gambar",
        }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        // 5MB
        setErrors((prev) => ({
          ...prev,
          mitra_logo: "Ukuran file maksimal 5MB",
        }));
        return;
      }

      try {
        // Buat objek URL untuk file yang di-upload, lalu jalankan client-side clipLogo
        // (menghapus background putih/solid & crop ke kotak logo transparan)
        const rawUrl = URL.createObjectURL(file);
        const clippedDataUrl = await clipLogo(rawUrl, { fuzz: 35, maxSize: 512 });

        if (clippedDataUrl) {
          // Konversi dataURL kembali ke File PNG agar tetap bisa dikirim ke server via FormData
          const res = await fetch(clippedDataUrl);
          const blob = await res.blob();
          const clippedFile = new File(
            [blob],
            file.name.replace(/\.[^.]+$/, "") + "-clipped.png",
            { type: "image/png" }
          );

          setMitraLogo(clippedFile);
          setMitraLogoPreview(clippedDataUrl);
        } else {
          // Jika kliping gagal mendeteksi border, gunakan file asli
          setMitraLogo(file);
          setMitraLogoPreview(rawUrl);
        }

        setErrors((prev) => ({
          ...prev,
          mitra_logo: "",
        }));
      } catch (err) {
        console.error("Gagal kliping background logo:", err);
        setMitraLogo(file);
        setMitraLogoPreview(URL.createObjectURL(file));
        setErrors((prev) => ({
          ...prev,
          mitra_logo: "",
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.judul.trim()) {
      newErrors.judul = "Judul wajib diisi";
    }

    if (!formData.target || parseFloat(formData.target) <= 0) {
      newErrors.target = "Target harus lebih dari 0";
    }

    if (parseFloat(formData.terkumpul) > parseFloat(formData.target)) {
      newErrors.terkumpul = "Terkumpul tidak boleh melebihi target";
    }

    if (!formData.link_donasi.trim()) {
      newErrors.link_donasi = "Link donasi wajib diisi";
    } else if (!formData.link_donasi.match(/^https?:\/\/.+/)) {
      newErrors.link_donasi = "Link harus dimulai dengan http:// atau https://";
    }

    if (!initialData && !gambar) {
      newErrors.gambar = "Gambar utama wajib diupload";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();
      data.append("judul", formData.judul);
      data.append("deskripsi", formData.deskripsi);
      data.append("mitra_nama", formData.mitra_nama);
      data.append("terkumpul", formData.terkumpul);
      data.append("target", formData.target);
      data.append("mata_uang", formData.mata_uang);
      data.append("link_donasi", formData.link_donasi);
      data.append("status", formData.status);

      if (gambar) {
        data.append("gambar", gambar);
      }
      if (mitraLogo) {
        // Server secara otomatis akan menghapus background & memotong tepi logo saat menyimpan
        data.append("mitra_logo", mitraLogo);
      }

      await onSubmit(data);
    } catch (err) {
      console.error("Error submitting form:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 text-TextColor-0 hover:text-HeadingColor-0 transition-colors"
        >
          <FiArrowLeft className="w-5 h-5" />
          Kembali ke Daftar
        </button>
      </div>

      <div className="bg-card rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-HeadingColor-0 mb-6">
          {initialData ? "Edit Donasi" : "Tambah Donasi Baru"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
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
              className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                errors.judul ? "border-red-500" : "border-gray-300 dark:border-gray-600"
              }`}
              placeholder="Contoh: Penggalangan Dana Penanaman Pohon 2024"
            />
            {errors.judul && (
              <p className="text-red-500 text-sm mt-1">{errors.judul}</p>
            )}
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Deskripsi/Ringkasan
            </label>
            <textarea
              name="deskripsi"
              value={formData.deskripsi}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
              placeholder="Jelaskan tujuan program donasi ini..."
            />
          </div>

          {/* Gambar Utama */}
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Gambar Utama <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-col gap-4">
              {gambarPreview && (
                <div className="relative w-full h-48 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                  <img
                    src={gambarPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                   loading="lazy" decoding="async" />
                  <button
                    type="button"
                    onClick={() => {
                      setGambar(null);
                      setGambarPreview(null);
                    }}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              )}
              <label
                className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                  errors.gambar ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                }`}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <FiUpload className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">
                    <span className="font-semibold">Klik untuk upload</span> atau drag & drop
                  </p>
                  <p className="text-xs text-gray-400">PNG, JPG, WebP (Max. 5MB)</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGambarChange}
                  className="hidden"
                />
              </label>
            </div>
            {errors.gambar && (
              <p className="text-red-500 text-sm mt-1">{errors.gambar}</p>
            )}
          </div>

          {/* Mitra Galang Dana */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nama Mitra */}
            <div>
              <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
                Nama Mitra Galang Dana
              </label>
              <input
                type="text"
                name="mitra_nama"
                value={formData.mitra_nama}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
                placeholder="Contoh: Yayasan Al Filaha"
              />
            </div>

            {/* Logo Mitra */}
            <div>
              <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
                Logo Mitra
              </label>
              <div className="flex gap-4 items-start">
                {mitraLogoPreview && (
                  <div className="relative w-20 h-20 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={mitraLogoPreview}
                      alt="Logo Preview"
                      className="w-full h-full object-contain"
                     loading="lazy" decoding="async" />
                    <button
                      type="button"
                      onClick={() => {
                        setMitraLogo(null);
                        setMitraLogoPreview(null);
                      }}
                      className="absolute -top-1 -right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <FiX className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <label className="flex-1 flex flex-col items-center justify-center h-20 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <FiUpload className="w-5 h-5 text-gray-400 mb-1" />
                  <p className="text-xs text-gray-500">Upload Logo</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </label>
              </div>
              {errors.mitra_logo && (
                <p className="text-red-500 text-sm mt-1">{errors.mitra_logo}</p>
              )}
            </div>
          </div>

          {/* Dana */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Terkumpul */}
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
                className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                  errors.terkumpul
                    ? "border-red-500"
                    : "border-gray-300 dark:border-gray-600"
                }`}
                placeholder="0"
              />
              {errors.terkumpul && (
                <p className="text-red-500 text-sm mt-1">{errors.terkumpul}</p>
              )}
            </div>

            {/* Target */}
            <div>
              <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
                Target Dana <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="target"
                value={formData.target}
                onChange={handleChange}
                min="1"
                step="0.01"
                className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                  errors.target ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                }`}
                placeholder="10000000"
              />
              {errors.target && (
                <p className="text-red-500 text-sm mt-1">{errors.target}</p>
              )}
            </div>

            {/* Mata Uang */}
            <div>
              <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
                Mata Uang
              </label>
              <select
                name="mata_uang"
                value={formData.mata_uang}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
              >
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="MYR">MYR (Ringgit)</option>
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
              className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                errors.link_donasi
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              }`}
              placeholder="https://example.com/donasi"
            />
            {errors.link_donasi && (
              <p className="text-red-500 text-sm mt-1">{errors.link_donasi}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Link ini akan digunakan untuk tombol "Donasi Sekarang"
            </p>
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
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
            >
              <option value="aktif">Aktif (Tampil di website)</option>
              <option value="nonaktif">Nonaktif (Hanya tampil di admin)</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 text-HeadingColor-0 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-PrimaryColor-0 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting
                ? "Menyimpan..."
                : initialData
                ? "Perbarui Donasi"
                : "Tambah Donasi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DonasiForm;
