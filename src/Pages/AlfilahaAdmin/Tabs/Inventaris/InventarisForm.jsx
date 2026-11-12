import { useState, useEffect } from "react";
import { FiSave, FiArrowLeft, FiPackage } from "react-icons/fi";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const KONDISI_OPTIONS = [
  { value: "baik", label: "Baik" },
  { value: "rusak ringan", label: "Rusak Ringan" },
  { value: "rusak berat", label: "Rusak Berat" },
  { value: "hilang", label: "Hilang" },
];

const InventarisForm = ({ initialData, onSave, onCancel }) => {
  const isEdit = !!initialData?.id;

  const [formData, setFormData] = useState({
    nama_barang: "",
    tanggal_pengadaan: "",
    lokasi_simpan: "",
    kondisi: "baik",
    keterangan: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nama_barang: initialData.nama_barang || "",
        tanggal_pengadaan: initialData.tanggal_pengadaan || "",
        lokasi_simpan: initialData.lokasi_simpan || "",
        kondisi: initialData.kondisi || "baik",
        keterangan: initialData.keterangan || "",
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.nama_barang.trim()) {
      newErrors.nama_barang = "Nama barang wajib diisi";
    }

    if (!formData.tanggal_pengadaan) {
      newErrors.tanggal_pengadaan = "Tanggal pengadaan wajib diisi";
    } else {
      // Validasi format tanggal
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(formData.tanggal_pengadaan)) {
        newErrors.tanggal_pengadaan = "Format tanggal tidak valid";
      } else {
        // Validasi tanggal tidak boleh future
        const inputDate = new Date(formData.tanggal_pengadaan);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (inputDate > today) {
          newErrors.tanggal_pengadaan = "Tanggal pengadaan tidak boleh di masa depan";
        }
      }
    }

    if (formData.keterangan && formData.keterangan.length > 500) {
      newErrors.keterangan = "Keterangan maksimal 500 karakter";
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

    try {
      const url = isEdit
        ? `${API}/api/inventaris/${initialData.id}`
        : `${API}/api/inventaris`;
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("alfilaha_admin_token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSave(isEdit);
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.error || "Gagal menyimpan inventaris.");
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Terjadi kesalahan koneksi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onCancel}
          className="p-5 hover:bg-surface2 rounded-lg transition-colors"
          title="Kembali"
        >
          <FiArrowLeft size={20} className="text-HeadingColor-0" />
        </button>
        <div className="flex items-center gap-4">
          <div className="p-5 bg-PrimaryColor-0/10 rounded-lg">
            <FiPackage className="text-2xl text-PrimaryColor-0" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-HeadingColor-0">
              {isEdit ? "Edit Inventaris" : "Tambah Inventaris Baru"}
            </h2>
            <p className="text-sm text-TextColor-0 mt-1">
              Isi form untuk {isEdit ? "mengubah" : "menambahkan"} data inventaris
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-BorderColor-0 p-6 space-y-5">
        {/* Nama Barang */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Nama Barang <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nama_barang"
            value={formData.nama_barang}
            onChange={handleChange}
            placeholder="Contoh: Cangkul Besar, Traktor Mini, dll"
            className={`w-full px-5 py-2.5.5 border rounded-lg bg-surface2/50 text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 ${
              errors.nama_barang
                ? "border-red-500 focus:border-red-500"
                : "border-BorderColor-0 focus:border-PrimaryColor-0"
            }`}
          />
          {errors.nama_barang && (
            <p className="mt-1.5 text-sm text-red-500">{errors.nama_barang}</p>
          )}
        </div>

        {/* Tanggal Pengadaan */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Tanggal Pengadaan <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="tanggal_pengadaan"
            value={formData.tanggal_pengadaan}
            onChange={handleChange}
            max={new Date().toISOString().split("T")[0]}
            className={`w-full px-5 py-2.5.5 border rounded-lg bg-surface2/50 text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 ${
              errors.tanggal_pengadaan
                ? "border-red-500 focus:border-red-500"
                : "border-BorderColor-0 focus:border-PrimaryColor-0"
            }`}
          />
          {errors.tanggal_pengadaan && (
            <p className="mt-1.5 text-sm text-red-500">{errors.tanggal_pengadaan}</p>
          )}
          <p className="mt-1.5 text-xs text-TextColor-0">
            Tanggal saat barang diperoleh/dibeli
          </p>
        </div>

        {/* Lokasi Simpan */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Lokasi Simpan
          </label>
          <input
            type="text"
            name="lokasi_simpan"
            value={formData.lokasi_simpan}
            onChange={handleChange}
            placeholder="Contoh: Gudang Alat Tani, Garasi Utama, dll"
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-surface2/50 text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 focus:border-PrimaryColor-0"
          />
        </div>

        {/* Kondisi */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Kondisi <span className="text-red-500">*</span>
          </label>
          <select
            name="kondisi"
            value={formData.kondisi}
            onChange={handleChange}
            className="w-full px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-surface2/50 text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 focus:border-PrimaryColor-0 cursor-pointer"
          >
            {KONDISI_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-TextColor-0">
            Status kondisi barang saat ini
          </p>
        </div>

        {/* Keterangan */}
        <div>
          <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
            Keterangan
          </label>
          <textarea
            name="keterangan"
            value={formData.keterangan}
            onChange={handleChange}
            placeholder="Deskripsi atau catatan tambahan tentang barang..."
            rows={4}
            maxLength={500}
            className={`w-full px-5 py-2.5.5 border rounded-lg bg-surface2/50 text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 resize-none ${
              errors.keterangan
                ? "border-red-500 focus:border-red-500"
                : "border-BorderColor-0 focus:border-PrimaryColor-0"
            }`}
          />
          <div className="mt-1.5 flex items-center justify-between text-xs">
            {errors.keterangan ? (
              <p className="text-red-500">{errors.keterangan}</p>
            ) : (
              <p className="text-TextColor-0">Opsional, maks. 500 karakter</p>
            )}
            <p className="text-TextColor-0">
              {formData.keterangan.length}/500
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 pt-4 border-t border-BorderColor-0">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-4 px-6 py-2.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg font-medium transition-colors shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiSave size={18} />
            {isSaving ? "Menyimpan..." : isEdit ? "Update" : "Simpan"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="px-6 py-2.5 border border-BorderColor-0 hover:bg-surface2 text-HeadingColor-0 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
};

export default InventarisForm;
