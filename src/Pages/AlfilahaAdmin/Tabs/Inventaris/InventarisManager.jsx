import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiAlertCircle, FiPackage, FiCalendar, FiMapPin } from "react-icons/fi";
import InventarisForm from "./InventarisForm";
import { adminFetch } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";

// Map kondisi dari DB (lowercase) ke label display
const KONDISI_DB_TO_DISPLAY = {
  baik: "Baik",
  "rusak ringan": "Rusak Ringan",
  "rusak berat": "Rusak Berat",
  hilang: "Hilang",
};

const KondisiBadge = ({ kondisi, className = "" }) => (
  <span className={`px-2.5 py-1 inline-flex text-xs leading-4 font-semibold rounded-full whitespace-nowrap ${className}`}>
    {KONDISI_DB_TO_DISPLAY[String(kondisi || "").toLowerCase()] || kondisi || "-"}
  </span>
);

const AksiButton = ({ jenis, onClick, label }) => {
  const Ikon = jenis === "edit" ? FiEdit2 : FiTrash2;
  const warna =
    jenis === "edit"
      ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25"
      : "text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-300 dark:bg-red-500/15 dark:hover:bg-red-500/25";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={jenis === "edit" ? "Edit" : "Hapus"}
      className={`w-9 h-9 grid place-items-center rounded-lg transition-colors ${warna}`}
    >
      <Ikon className="w-4 h-4" aria-hidden="true" />
    </button>
  );
};

const InventarisManager = () => {
  const notif = useNotifikasi();

  const [inventaris, setInventaris] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKondisi, setFilterKondisi] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: "" });

  useEffect(() => {
    if (!deleteModal.show) return;
    const data = deleteModal;
    (async () => {
      const yakin = await notif.confirm({
        judul: "Konfirmasi Hapus",
        pesan: `Apakah Anda yakin ingin menghapus barang "${data.nama}"? Tindakan ini tidak dapat dibatalkan.`,
        confirmText: "Hapus",
        cancelText: "Batal",
      });
      if (yakin) await handleDelete(data.id);
      else setDeleteModal({ show: false, id: null, nama: "" });
    })();
  }, [deleteModal.show]);


  const showToast = (message, type = "success") => {
    if (type === "error") notif.error(message);
    else notif.success(message);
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
        key={editingItem?.id ?? "baru"}
        initialData={editingItem}
        onSubmit={handleFormSubmit}
        onCancel={handleFormCancel}
        showToast={showToast}
      />
    );
  }

  return (
    <div className="space-y-6">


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
            placeholder="Cari nama barang atau lokasi..."
            aria-label="Cari inventaris"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
          />
        </div>
        <select
          value={filterKondisi}
          onChange={(e) => setFilterKondisi(e.target.value)}
          aria-label="Filter kondisi"
          className="w-full sm:w-auto px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-card text-HeadingColor-0 focus:outline-none focus:ring-2 focus:ring-PrimaryColor-0"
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

      {!loading && !error && filteredInventaris.length > 0 && (
        <>
          <p className="text-sm text-TextColor-0 -mt-2">
            Menampilkan <span className="font-semibold text-HeadingColor-0">{filteredInventaris.length}</span>
            {filteredInventaris.length !== inventaris.length && <> dari {inventaris.length}</>} barang
          </p>

          {/* Desktop (≥ lg): tabel dengan lebar kolom tetap agar tidak melebar keluar kartu. */}
          <div className="hidden xl:block bg-card rounded-2xl border border-gray-200 dark:border-line shadow-sm overflow-hidden">
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[15%]" />
                <col className="w-[15%]" />
                <col className="w-[12%]" />
                <col />
                <col className="w-[104px]" />
              </colgroup>
              <thead className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-line">
                <tr>
                  {["Nama Barang", "Tanggal Pengadaan", "Lokasi Simpan", "Kondisi", "Keterangan"].map((h) => (
                    <th key={h} scope="col" className="px-5 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                  <th scope="col" className="px-5 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-line">
                {filteredInventaris.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4 align-top">
                      <div className="font-semibold text-HeadingColor-0 break-words">{item.nama_barang}</div>
                    </td>
                    <td className="px-5 py-4 align-top text-sm text-TextColor-0">
                      {formatTanggal(item.tanggal_pengadaan)}
                    </td>
                    <td className="px-5 py-4 align-top text-sm text-TextColor-0 break-words">
                      {item.lokasi_simpan || "-"}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <KondisiBadge kondisi={item.kondisi} className={getKondisiBadge(item.kondisi)} />
                    </td>
                    <td className="px-5 py-4 align-top">
                      <p className="text-sm text-TextColor-0 line-clamp-2 break-words" title={item.keterangan || ""}>
                        {item.keterangan || "-"}
                      </p>
                    </td>
                    <td className="px-5 py-3 align-top">
                      <div className="flex justify-end gap-1.5">
                        <AksiButton jenis="edit" onClick={() => handleEdit(item)} label={`Edit ${item.nama_barang}`} />
                        <AksiButton
                          jenis="hapus"
                          onClick={() => setDeleteModal({ show: true, id: item.id, nama: item.nama_barang })}
                          label={`Hapus ${item.nama_barang}`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* HP & tablet (< lg): daftar kartu, semua info & aksi terlihat tanpa geser ke samping. */}
          <ul className="xl:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredInventaris.map((item) => (
              <li key={item.id} className="bg-card rounded-2xl border border-gray-200 dark:border-line shadow-sm p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-HeadingColor-0 leading-snug break-words min-w-0">{item.nama_barang}</h3>
                  <KondisiBadge kondisi={item.kondisi} className={`shrink-0 ${getKondisiBadge(item.kondisi)}`} />
                </div>
                <dl className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-TextColor-0">
                  <div className="flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    <dt className="sr-only">Tanggal pengadaan</dt>
                    <dd>{formatTanggal(item.tanggal_pengadaan)}</dd>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FiMapPin className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    <dt className="sr-only">Lokasi simpan</dt>
                    <dd className="break-words min-w-0">{item.lokasi_simpan || "-"}</dd>
                  </div>
                </dl>
                {item.keterangan && (
                  <p className="text-sm text-TextColor-0 line-clamp-3 break-words">{item.keterangan}</p>
                )}
                <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="h-10 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FiEdit2 className="w-4 h-4" aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModal({ show: true, id: item.id, nama: item.nama_barang })}
                    className="h-10 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" aria-hidden="true" /> Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

    </div>
  );
};

export default InventarisManager;
