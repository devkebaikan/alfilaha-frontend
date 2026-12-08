import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertCircle, FiPackage } from "react-icons/fi";
import InventarisForm from "./InventarisForm";
import { adminFetch } from "../../../../adminAuth";

// Map kondisi dari DB (lowercase) ke label display
const KONDISI_DB_TO_DISPLAY = {
  baik: "Baik",
  "rusak ringan": "Rusak Ringan",
  "rusak berat": "Rusak Berat",
  hilang: "Hilang",
};

const InventarisManager = () => {
  const [inventaris, setInventaris] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKondisi, setFilterKondisi] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: "" });
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const fetchInventaris = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/inventaris`
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.message || `Gagal mengambil data inventaris (HTTP ${response.status})`);
      }
      const data = await response.json();
      setInventaris(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching inventaris:", err);
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventaris();
  }, []);

  const handleCreate = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/inventaris/${id}`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.message || `Gagal menghapus barang (HTTP ${response.status})`);
      }
      showToast("Barang berhasil dihapus!");
      fetchInventaris();
    } catch (err) {
      console.error("Error deleting inventaris:", err);
      showToast(err.message, "error");
    }
    setDeleteModal({ show: false, id: null, nama: "" });
  };

  const handleFormSubmit = async (formData) => {
    try {
      const url = editingItem
        ? `${import.meta.env.VITE_PUBLIC_API}/api/inventaris/${editingItem.id}`
        : `${import.meta.env.VITE_PUBLIC_API}/api/inventaris`;

      // Kirim kondisi sebagai display label; MySQL akan match enum case-insensitif
      const response = await adminFetch(url, {
        method: editingItem ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errMsg = errorData.error || errorData.message || `Gagal menyimpan barang (HTTP ${response.status})`;
        showToast(errMsg, "error");
        return false;
      }

      showToast(`Barang berhasil ${editingItem ? "diperbarui" : "ditambahkan"}!`);
      setShowForm(false);
      setEditingItem(null);
      fetchInventaris();
      return true;
    } catch (err) {
      console.error("Error saving inventaris:", err);
      showToast(err.message, "error");
      return false;
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  // Filter data
  const filteredInventaris = inventaris.filter((item) => {
    const matchSearch =
      item.nama_barang?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lokasi_simpan?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchKondisi =
      filterKondisi === "Semua" ||
      KONDISI_DB_TO_DISPLAY[String(item.kondisi || "").toLowerCase()] === filterKondisi;
    return matchSearch && matchKondisi;
  });

  // Format tanggal
  const formatTanggal = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  // Get kondisi badge color
  const getKondisiBadge = (kondisi) => {
    const display = KONDISI_DB_TO_DISPLAY[String(kondisi || "").toLowerCase()] || kondisi;
    const colors = {
      'Baik': 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300',
      'Rusak Ringan': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300',
      'Rusak Berat': 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
      'Hilang': 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
    };
    return colors[display] || colors['Baik'];
  };

  if (showForm) {
    return (
      <InventarisForm
        initialData={editingItem}
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
        showToast={showToast}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
            toast.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-HeadingColor-0">Manajemen Inventaris</h2>
          <p className="text-sm text-TextColor-0 mt-1">
            Kelola data inventaris barang pesantren
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="h-11 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
        >
          <FiPlus className="w-5 h-5" />
          Tambah Barang
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama barang atau lokasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
          />
        </div>
        <select
          value={filterKondisi}
          onChange={(e) => setFilterKondisi(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
        >
          <option value="Semua">Semua Kondisi</option>
          <option value="Baik">Baik</option>
          <option value="Rusak Ringan">Rusak Ringan</option>
          <option value="Rusak Berat">Rusak Berat</option>
          <option value="Hilang">Hilang</option>
        </select>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin h-12 w-12 border-4 border-PrimaryColor-0 rounded-full border-t-transparent"></div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
          <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredInventaris.length === 0 && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
          <FiPackage className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery || filterKondisi !== "Semua"
              ? "Tidak ada barang yang cocok dengan filter"
              : "Belum ada data inventaris"}
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && !error && filteredInventaris.length > 0 && (
        <div className="bg-card rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Nama Barang
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Tanggal Pengadaan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Lokasi Simpan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Kondisi
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Keterangan
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredInventaris.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-HeadingColor-0">{item.nama_barang}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-TextColor-0">{formatTanggal(item.tanggal_pengadaan)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-TextColor-0">{item.lokasi_simpan}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getKondisiBadge(item.kondisi)}`}>
                        {KONDISI_DB_TO_DISPLAY[String(item.kondisi || "").toLowerCase()] || item.kondisi}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-TextColor-0 max-w-xs truncate">
                        {item.keterangan || "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 mr-3"
                      >
                        <FiEdit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() =>
                          setDeleteModal({ show: true, id: item.id, nama: item.nama_barang })
                        }
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-HeadingColor-0 mb-4">
              Konfirmasi Hapus
            </h3>
            <p className="text-TextColor-0 mb-6">
              Apakah Anda yakin ingin menghapus barang{" "}
              <strong>{deleteModal.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, id: null, nama: "" })}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-HeadingColor-0 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventarisManager;
