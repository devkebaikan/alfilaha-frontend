import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertTriangle, FiRefreshCw } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import { optimizeImage } from "../../../../utils/cloudinary";
import { formatCurrency, calculatePercent } from "../../../../utils/currency";
import DonasiForm from "./DonasiForm";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const BADGE_STATUS = {
  aktif: {
    label: "Aktif",
    cls: "bg-PrimaryColor-0/10 dark:bg-PrimaryColor-0/20 text-PrimaryColor-0",
  },
  nonaktif: {
    label: "Nonaktif",
    cls: "bg-gray-100 dark:bg-gray-500/20 text-gray-700 dark:text-gray-300",
  },
};

const DonasiManager = () => {
  const notif = useNotifikasi();
  const [donasiList, setDonasiList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    fetchDonasi();
  }, []);

  const fetchDonasi = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminFetch(`${API}/api/donasi`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setDonasiList(Array.isArray(data) ? data : []);
      } else {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("alfilaha_admin_token");
          window.location.replace("/admin");
          return;
        }
        setError(`Gagal memuat data (${res.status})`);
      }
    } catch (err) {
      console.error("Fetch donasi gagal:", err);
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    fetchDonasi();
  };

  const handleAdd = () => {
    setEditData(null);
    setShowForm(true);
  };

  const handleEdit = (donasi) => {
    setEditData(donasi);
    setShowForm(true);
  };

  const handleDelete = async (donasi) => {
    const confirmed = window.confirm(
      `Hapus donasi "${donasi.judul}"?\n\nGambar dan logo akan dihapus dari penyimpanan server. Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    try {
      const res = await adminFetch(`${API}/api/donasi/${donasi.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        notif.success("Donasi berhasil dihapus");
        fetchDonasi();
      } else {
        const errData = await res.json().catch(() => ({}));
        notif.error(errData.error || "Gagal menghapus donasi");
      }
    } catch (err) {
      console.error("Delete error:", err);
      notif.error("Terjadi kesalahan saat menghapus donasi");
    }
  };

  const handleSave = () => {
    notif.success(editData ? "Donasi berhasil diupdate" : "Donasi berhasil ditambahkan");
    setShowForm(false);
    setEditData(null);
    fetchDonasi();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditData(null);
  };

  // Filter dan search
  const filteredList = donasiList.filter((donasi) => {
    const matchSearch =
      searchQuery === "" ||
      donasi.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (donasi.mitra_nama || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus =
      filterStatus === "semua" || donasi.status === filterStatus;

    return matchSearch && matchStatus;
  });

  if (showForm) {
    return (
      <DonasiForm
        initialData={editData}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-HeadingColor-0">
            Manajemen Donasi
          </h2>
          <p className="text-sm text-TextColor-0 mt-1">
            Kelola program donasi yang ditampilkan di halaman publik
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-4 px-5 py-2.5.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
        >
          <FiPlus size={18} />
          Tambah Donasi
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-TextColor-0/50" size={18} />
          <input
            type="text"
            placeholder="Cari judul atau mitra..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 placeholder:text-TextColor-0/50 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-5 py-2.5.5 border border-BorderColor-0 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0/30 min-w-[150px]"
        >
          <option value="semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-PrimaryColor-0 border-t-transparent"></div>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg p-6 text-center">
          <FiAlertTriangle className="mx-auto mb-3 text-red-500" size={32} />
          <p className="text-red-700 dark:text-red-300 font-medium mb-3">{error}</p>
          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-4 px-5 py-2.5 bg-red-100 hover:bg-red-200 dark:bg-red-500/20 dark:hover:bg-red-500/30 text-red-700 dark:text-red-300 rounded-lg transition-colors"
          >
            <FiRefreshCw size={16} />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Table */}
      {!isLoading && !error && (
        <div className="bg-card rounded-lg border border-BorderColor-0 overflow-hidden">
          {filteredList.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-TextColor-0 mb-4">
                {searchQuery || filterStatus !== "semua"
                  ? "Tidak ada donasi yang sesuai filter"
                  : "Belum ada program donasi"}
              </p>
              {searchQuery === "" && filterStatus === "semua" && (
                <button
                  onClick={handleAdd}
                  className="inline-flex items-center gap-4 px-5 py-2.5 bg-PrimaryColor-0 hover:bg-PrimaryColor-0/90 text-white rounded-lg transition-colors"
                >
                  <FiPlus size={16} />
                  Tambah Donasi Pertama
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface2 dark:bg-PrimaryColor-0/5 border-b border-BorderColor-0">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-HeadingColor-0 uppercase tracking-wider">
                      Gambar
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-HeadingColor-0 uppercase tracking-wider">
                      Judul & Mitra
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-HeadingColor-0 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-HeadingColor-0 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-5 py-3 text-center text-xs font-semibold text-HeadingColor-0 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-BorderColor-0">
                  {filteredList.map((donasi) => {
                    const percent = calculatePercent(donasi.terkumpul, donasi.target);
                    return (
                      <tr
                        key={donasi.id}
                        className="hover:bg-surface2/50 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-5 py-3">
                          {donasi.gambar_url ? (
                            <img
                              src={optimizeImage(donasi.gambar_url, { w: 120, h: 80 })}
                              alt={donasi.judul}
                              className="w-20 h-14 object-cover rounded border border-BorderColor-0"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-20 h-14 bg-surface2 rounded border border-BorderColor-0 flex items-center justify-center text-TextColor-0/30 text-xs">
                              No Image
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="font-medium text-HeadingColor-0 mb-1">
                            {donasi.judul}
                          </div>
                          {donasi.mitra_nama && (
                            <div className="text-sm text-TextColor-0 flex items-center gap-1.5">
                              {donasi.mitra_logo_url && (
                                <img
                                  src={optimizeImage(donasi.mitra_logo_url, { w: 60, h: 20 })}
                                  alt={donasi.mitra_nama}
                                  className="h-4 w-auto object-contain"
                                  loading="lazy"
                                />
                              )}
                              <span>{donasi.mitra_nama}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-4">
                              <div className="flex-1 h-2 bg-surface2 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-PrimaryColor-0 transition-all duration-300"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-HeadingColor-0 min-w-[40px] text-right">
                                {percent}%
                              </span>
                            </div>
                            <div className="flex justify-between text-xs text-TextColor-0">
                              <span>
                                {formatCurrency(donasi.terkumpul, donasi.mata_uang)}
                              </span>
                              <span>
                                {formatCurrency(donasi.target, donasi.mata_uang)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-block px-5.5 py-1 rounded-full text-xs font-medium ${
                              BADGE_STATUS[donasi.status]?.cls || ""
                            }`}
                          >
                            {BADGE_STATUS[donasi.status]?.label || donasi.status}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-center gap-4">
                            <button
                              onClick={() => handleEdit(donasi)}
                              className="p-5 text-PrimaryColor-0 hover:bg-PrimaryColor-0/10 rounded transition-colors"
                              title="Edit"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(donasi)}
                              className="p-5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors"
                              title="Hapus"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Info */}
      {!isLoading && !error && filteredList.length > 0 && (
        <p className="text-sm text-TextColor-0 text-center">
          Menampilkan {filteredList.length} dari {donasiList.length} donasi
        </p>
      )}
    </div>
  );
};

export default DonasiManager;
