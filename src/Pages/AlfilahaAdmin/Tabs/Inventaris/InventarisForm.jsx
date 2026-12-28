import { useState, useEffect, useRef } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { keTanggalInput } from "../../../../utils/tanggal";

const KONDISI_DB_TO_DISPLAY = {
  baik: "Baik",
  "rusak ringan": "Rusak Ringan",
  "rusak berat": "Rusak Berat",
  hilang: "Hilang",
};

// Nilai awal form langsung dari data yang diedit, supaya form tidak sempat
// tampil kosong lalu terisi (penyebab "kedip").
const dataAwal = (item) => ({
  nama_barang: item?.nama_barang || "",
  tanggal_pengadaan: keTanggalInput(item?.tanggal_pengadaan),
  lokasi_simpan: item?.lokasi_simpan || "",
  // Kondisi dari DB lowercase → map ke label display
  kondisi: KONDISI_DB_TO_DISPLAY[String(item?.kondisi || "").toLowerCase()] || "Baik",
  keterangan: item?.keterangan || "",
});

const InventarisForm = ({ initialData, onSubmit, onCancel, showToast }) => {
  const [formData, setFormData] = useState(() => dataAwal(initialData));
  const wadahRef = useRef(null);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Saat form dibuka, gulung area konten admin ke atas agar form tidak
  // muncul di posisi scroll daftar sebelumnya.
  useEffect(() => {
    const scroller = wadahRef.current?.closest(".overflow-y-auto");
    scroller?.scrollTo({ top: 0 });
  }, []);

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

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nama_barang.trim()) {
      newErrors.nama_barang = "Nama barang wajib diisi";
    }

    if (!formData.tanggal_pengadaan) {
      newErrors.tanggal_pengadaan = "Tanggal pengadaan wajib diisi";
    }

    if (!formData.lokasi_simpan.trim()) {
      newErrors.lokasi_simpan = "Lokasi simpan wajib diisi";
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
      const result = await onSubmit(formData);
      if (result === false) {
        // Simpan gagal — toast error sudah ditampilkan oleh handler parent
      } else {
        showToast("Barang berhasil disimpan!");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={wadahRef} className="max-w-4xl mx-auto">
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
          {initialData ? "Edit Barang Inventaris" : "Tambah Barang Inventaris"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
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
              className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                errors.nama_barang ? "border-red-500" : "border-gray-300 dark:border-gray-600"
              }`}
              placeholder="Contoh: Proyektor Epson EB-X41"
            />
            {errors.nama_barang && (
              <p className="text-red-500 text-sm mt-1">{errors.nama_barang}</p>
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
              className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                errors.tanggal_pengadaan
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.tanggal_pengadaan && (
              <p className="text-red-500 text-sm mt-1">{errors.tanggal_pengadaan}</p>
            )}
          </div>

          {/* Lokasi Simpan */}
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Lokasi Simpan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="lokasi_simpan"
              value={formData.lokasi_simpan}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0 ${
                errors.lokasi_simpan ? "border-red-500" : "border-gray-300 dark:border-gray-600"
              }`}
              placeholder="Contoh: Ruang Kelas A, Gudang Utama"
            />
            {errors.lokasi_simpan && (
              <p className="text-red-500 text-sm mt-1">{errors.lokasi_simpan}</p>
            )}
          </div>

          {/* Kondisi */}
          <div>
            <label className="block text-sm font-medium text-HeadingColor-0 mb-2">
              Kondisi
            </label>
            <select
              name="kondisi"
              value={formData.kondisi}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
            >
              <option value="Baik">Baik</option>
              <option value="Rusak Ringan">Rusak Ringan</option>
              <option value="Rusak Berat">Rusak Berat</option>
              <option value="Hilang">Hilang</option>
            </select>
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
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
              placeholder="Tambahkan keterangan atau catatan tentang barang..."
            />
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
                ? "Perbarui Barang"
                : "Tambah Barang"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InventarisForm;
