import { useState, useEffect, useRef } from "react";
import { 
  FiSearch, FiPlus, FiEdit2, FiTrash2, FiPackage, 
  FiFilter, FiRefreshCw, FiAlertCircle, FiMoreVertical,
  FiCheckCircle 
} from "react-icons/fi";
import InventarisForm from "./InventarisForm";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const KONDISI_OPTIONS = [
  { value: "semua", label: "Semua Kondisi" },
  { value: "baik", label: "Baik" },
  { value: "rusak ringan", label: "Rusak Ringan" },
  { value: "rusak berat", label: "Rusak Berat" },
  { value: "hilang", label: "Hilang" },
];

const formatTanggal = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Dropdown Menu Component
const DropdownMenu = ({ onEdit, onDelete, itemName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-5 hover:bg-surface2 rounded-lg transition-colors"
        title="Aksi"
      >
        <FiMoreVertical size={18} className="text-HeadingColor-0" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-card border border-BorderColor-0 rounded-lg shadow-lg z-50 overflow-hidden">
          <button
            onClick={() => {
              onEdit();
              setIsOpen(false);
            }}
            className="w-full px-5 py-2.5.5 text-left flex items-center gap-4 hover:bg-PrimaryColor-0/10 transition-colors text-HeadingColor-0"
          >
            <FiEdit2 size={16} className="text-PrimaryColor-0" />
            <span className="text-sm">Edit</span>
          </button>
          <button
            onClick={() => {
              onDelete();
              setIsOpen(false);
            }}
            className="w-full px-5 py-2.5.5 text-left flex items-center gap-4 hover:bg-PrimaryColor-0/10 transition-colors text-HeadingColor-0 border-t border-BorderColor-0"
          >
            <FiTrash2 size={16} className="text-PrimaryColor-0" />
            <span className="text-sm">Hapus</span>
          </button>
        </div>
      )}
    </div>
  );
};

// Toast Notification Component
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 border border-PrimaryColor-0/30 dark:border-PrimaryColor-0/40 rounded-lg px-5 py-3 shadow-lg flex items-center gap-4 min-w-[300px]">
        <FiCheckCircle className="text-PrimaryColor-0" size={20} />
        <p className="text-PrimaryColor-0 font-medium flex-1">
          {message}
        </p>
        <button
          onClick={onClose}
          className="text-PrimaryColor-0 hover:opacity-70 transition-opacity text-xl leading-none"
        >
          ×
        </button>
      </div>
    </div>
  );
};

const InventarisManager = () => {
  const [inventarisList, setInventarisList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [showForm, setShowForm] = useState(false);
  const [editingData, setEditingData] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKondisi, setFilterKondisi] = useState("semua");
  
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchInventaris();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [inventarisList, searchQuery, filterKondisi]);

  const fetchInventaris = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("alfilaha_admin_token");
      const response = await fetch(`${API}/api/inventaris?limit=500`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setInventarisList(Array.isArray(data) ? data : []);
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(errData.error || `Error: ${response.status}`);
      }
    } catch (err) {
      console.error("Fetch inventaris error:", err);
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...inventarisList];

    // Filter by kondisi
    if (filterKondisi !== "semua") {
      filtered = filtered.filter((item) => item.kondisi === filterKondisi);
    }

    // Search by nama, lokasi, atau keterangan
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.nama_barang?.toLowerCase().includes(query) ||
          item.lokasi_simpan?.toLowerCase().includes(query) ||
          item.keterangan?.toLowerCase().includes(query)
      );
    }

    setFilteredList(filtered);
  };

  const handleAdd = () => {
    setEditingData(null);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setEditingData(item);
    setShowForm(true);
  };

  const handleDelete = async (id, namaBarang) => {
    if (!confirm(`Yakin ingin menghapus inventaris "${namaBarang}"?`)) return;

    try {
      const token = localStorage.getItem("alfilaha_admin_token");
      const response = await fetch(`${API}/api/inventaris/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setToast("Inventaris berhasil dihapus!");
        fetchInventaris();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.error || "Gagal menghapus inventaris.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Terjadi kesalahan saat menghapus inventaris.");
    }
  };

  const handleFormSave = (isEdit) => {
    setShowForm(false);
    setEditingData(null);
    setToast(
      isEdit
        ? "Inventaris berhasil diupdate!"
        : "Inventaris berhasil ditambahkan!"
    );
    fetchInventaris();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingData(null);
  };

  if (showForm) {
    return (
      <InventarisForm
        initialData={editingData}
        onSave={handleFormSave}
        onCancel={handleFormCancel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="p-5 bg-PrimaryColor-0/10 rounded-lg">
            <FiPackage className="text-2xl text-PrimaryColor-0" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-HeadingColor-0">
              Manajemen Inventaris
            </h2>
            <p className="text-sm text-TextColor-0 mt-1">
              Kelola inventaris barang dan aset pesantren
            </p>
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-4 px-5 py-2.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
        >
          <FiPlus size={18} />
          Tambah Inventaris
        </button>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-lg border border-BorderColor-0 p-4 space-y-4">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-[250px] relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-TextColor-0" />
            <input
              type="text"
              placeholder="Cari nama barang, lokasi, atau keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-BorderColor-0 rounded-lg bg-surface2/50 text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 focus:border-PrimaryColor-0"
            />
          </div>

          {/* Filter Kondisi */}
          <div className="flex items-center gap-4">
            <FiFilter className="text-TextColor-0" />
            <select
              value={filterKondisi}
              onChange={(e) => setFilterKondisi(e.target.value)}
              className="px-5 py-2.5 border border-BorderColor-0 rounded-lg bg-surface2/50 text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/50 focus:border-PrimaryColor-0 cursor-pointer"
            >
              {KONDISI_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={fetchInventaris}
            disabled={isLoading}
            className="p-5.5 border border-BorderColor-0 rounded-lg hover:bg-surface2 transition-colors disabled:opacity-50"
            title="Refresh data"
          >
            <FiRefreshCw
              className={`text-TextColor-0 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-PrimaryColor-0 border-t-transparent"></div>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg p-6 text-center">
          <FiAlertCircle className="mx-auto mb-3 text-red-500" size={48} />
          <h3 className="text-lg font-bold text-red-700 dark:text-red-300 mb-2">
            Gagal Memuat Data
          </h3>
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {!isLoading && !error && filteredList.length === 0 && (
        <div className="bg-card rounded-lg border border-BorderColor-0 p-12 text-center">
          <FiPackage className="mx-auto mb-4 text-TextColor-0/30" size={64} />
          <h3 className="text-xl font-bold text-HeadingColor-0 mb-2">
            {searchQuery || filterKondisi !== "semua"
              ? "Tidak Ada Hasil"
              : "Belum Ada Inventaris"}
          </h3>
          <p className="text-TextColor-0 mb-6">
            {searchQuery || filterKondisi !== "semua"
              ? "Coba ubah filter atau kata kunci pencarian."
              : "Klik tombol 'Tambah Inventaris' untuk mulai mengelola barang."}
          </p>
          {!searchQuery && filterKondisi === "semua" && (
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-4 px-5 py-2.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg font-medium transition-colors"
            >
              <FiPlus size={18} />
              Tambah Inventaris
            </button>
          )}
        </div>
      )}

      {/* Table */}
      {!isLoading && !error && filteredList.length > 0 && (
        <div className="bg-card rounded-lg border border-BorderColor-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface2 border-b border-BorderColor-0">
                <tr>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    No
                  </th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Nama Barang
                  </th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Tanggal Pengadaan
                  </th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Lokasi Simpan
                  </th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Kondisi
                  </th>
                  <th className="text-left px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Keterangan
                  </th>
                  <th className="text-center px-5 py-3 text-sm font-semibold text-HeadingColor-0">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-BorderColor-0">
                {filteredList.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface2/50 transition-colors"
                  >
                    <td className="px-5 py-3 text-sm text-TextColor-0">
                      {index + 1}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-HeadingColor-0">
                        {item.nama_barang}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-TextColor-0">
                      {formatTanggal(item.tanggal_pengadaan)}
                    </td>
                    <td className="px-5 py-3 text-sm text-TextColor-0">
                      {item.lokasi_simpan || "-"}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm font-bold text-HeadingColor-0">
                        {item.kondisi}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-TextColor-0 max-w-xs truncate">
                      {item.keterangan || "-"}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center">
                        <DropdownMenu
                          onEdit={() => handleEdit(item)}
                          onDelete={() => handleDelete(item.id, item.nama_barang)}
                          itemName={item.nama_barang}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventarisManager;
