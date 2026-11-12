import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertCircle } from "react-icons/fi";
import DonasiForm from "./DonasiForm";

const DonasiManager = () => {
  const [donasi, setDonasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, judul: "" });
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const fetchDonasi = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("alfilaha_admin_token");
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/donasi`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Gagal mengambil data donasi");
      }
      const data = await response.json();
      setDonasi(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching donasi:", err);
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonasi();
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
      const token = localStorage.getItem("alfilaha_admin_token");
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/donasi/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Gagal menghapus donasi");
      }
      showToast("Donasi berhasil dihapus!");
      fetchDonasi();
    } catch (err) {
      console.error("Error deleting donasi:", err);
      showToast(err.message, "error");
    }
    setDeleteModal({ show: false, id: null, judul: "" });
  };

  const handleFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem("alfilaha_admin_token");
      const url = editingItem
        ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/donasi/${editingItem.id}`
        : `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/donasi`;

      const response = await fetch(url, {
        method: editingItem ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal menyimpan donasi");
      }

      showToast(`Donasi berhasil ${editingItem ? "diperbarui" : "ditambahkan"}!`);
      setShowForm(false);
      setEditingItem(null);
      fetchDonasi();
    } catch (err) {
      console.error("Error saving donasi:", err);
      showToast(err.message, "error");
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  // Filter data
  const filteredDonasi = donasi.filter((item) => {
    const matchSearch =
      item.judul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mitra_nama?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus =
      filterStatus === "Semua" ||
      item.status?.toLowerCase() === filterStatus.toLowerCase();
    return matchSearch && matchStatus;
  });

  // Calculate percentage
  const calculatePercent = (terkumpul, target) => {
    const percent = (parseFloat(terkumpul) / parseFloat(target)) * 100;
    return Math.min(Math.round(percent), 100);
  };

  // Format currency
  const formatCurrency = (amount, currency = "IDR") => {
    const num = parseFloat(amount) || 0;
    if (currency === "IDR") {
      return `Rp ${num.toLocaleString("id-ID")}`;
    } else if (currency === "USD") {
      return `$${num.toLocaleString("en-US")}`;
    } else if (currency === "EUR") {
      return `€${num.toLocaleString("de-DE")}`;
    } else if (currency === "MYR") {
      return `RM ${num.toLocaleString("en-MY")}`;
    }
    return `${currency} ${num.toLocaleString()}`;
  };

  if (showForm) {
    return (
      <DonasiForm
        initialData={editingItem}
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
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
          <h2 className="text-2xl font-bold text-HeadingColor-0">Manajemen Donasi</h2>
          <p className="text-sm text-TextColor-0 mt-1">
            Kelola program donasi dan penggalangan dana
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2 bg-PrimaryColor-0 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <FiPlus className="w-5 h-5" />
          Tambah Donasi
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari berdasarkan judul atau mitra..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
        >
          <option value="Semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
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
      {!loading && !error && filteredDonasi.length === 0 && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery || filterStatus !== "Semua"
              ? "Tidak ada donasi yang cocok dengan filter"
              : "Belum ada program donasi"}
          </p>
        </div>
      )}

      {/* Donation Cards Grid */}
      {!loading && !error && filteredDonasi.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonasi.map((item) => (
            <div
              key={item.id}
              className="bg-card border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Image */}
              <div className="relative h-48">
                <img
                  src={item.gambar_url ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/uploads/${item.gambar_url}` : "/images/donation-4.png"}
                  alt={item.judul}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.status === "aktif"
                        ? "bg-green-500 text-white"
                        : "bg-gray-500 text-white"
                    }`}
                  >
                    {item.status === "aktif" ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-bold text-lg text-HeadingColor-0 mb-2 line-clamp-2">
                  {item.judul}
                </h3>
                <p className="text-sm text-TextColor-0 mb-3 line-clamp-2">
                  {item.deskripsi || "-"}
                </p>

                {/* Mitra */}
                {item.mitra_nama && (
                  <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                    {item.mitra_logo_url && (
                      <img
                        src={`${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/uploads/${item.mitra_logo_url}`}
                        alt={item.mitra_nama}
                        className="w-8 h-8 object-contain rounded"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-TextColor-0 opacity-70">Mitra</p>
                      <p className="text-sm font-medium text-HeadingColor-0 truncate">
                        {item.mitra_nama}
                      </p>
                    </div>
                  </div>
                )}

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-TextColor-0 mb-1">
                    <span>Terkumpul</span>
                    <span className="font-semibold">{calculatePercent(item.terkumpul, item.target)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-PrimaryColor-0 h-2 rounded-full transition-all"
                      style={{
                        width: `${calculatePercent(item.terkumpul, item.target)}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Amount */}
                <div className="flex justify-between items-end text-sm mb-4">
                  <div>
                    <p className="text-xs text-TextColor-0 mb-1">Terkumpul</p>
                    <p className="font-bold text-base text-HeadingColor-0">
                      {formatCurrency(item.terkumpul, item.mata_uang)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-TextColor-0 mb-1">Target</p>
                    <p className="font-bold text-base text-HeadingColor-0">
                      {formatCurrency(item.target, item.mata_uang)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                  >
                    <FiEdit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() =>
                      setDeleteModal({ show: true, id: item.id, judul: item.judul })
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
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
              Apakah Anda yakin ingin menghapus donasi{" "}
              <strong>{deleteModal.judul}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, id: null, judul: "" })}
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

export default DonasiManager;
