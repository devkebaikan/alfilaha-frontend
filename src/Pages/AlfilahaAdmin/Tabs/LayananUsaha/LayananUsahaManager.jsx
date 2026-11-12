import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiChevronDown, FiChevronUp, FiCalendar, FiUsers, FiClock } from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import LayananUsahaForm from "./LayananUsahaForm";

const KATEGORI_LIST = [
  "Kunjungan Eduwisata",
  "Kunjungan Kamping",
  "Kunjungan Studi Banding",
  "Kunjungan Olahraga",
  "Kunjungan Resto",
];

const STATUS_COLORS = {
  "Baru": "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
  "Dikonfirmasi": "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400",
  "Berlangsung": "bg-yellow-500/10 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400",
  "Selesai": "bg-gray-500/10 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400",
  "Batal": "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400",
};

const LayananUsahaManager = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKategori, setSelectedKategori] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: "" });
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState(new Set([KATEGORI_LIST[0]]));

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan-usaha`
      );
      if (!response.ok) throw new Error("Gagal mengambil data");
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching data:", error);
      alert("Gagal memuat data kunjungan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleCategory = (kategori) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(kategori)) {
      newExpanded.delete(kategori);
    } else {
      newExpanded.add(kategori);
    }
    setExpandedCategories(newExpanded);
  };

  const handleAddNew = (kategori) => {
    setSelectedKategori(kategori);
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setSelectedKategori(item.kategori);
    setEditingItem(item);
    setShowForm(true);
  };

  const confirmDelete = (id, nama) => {
    setDeleteModal({ show: true, id, nama });
  };

  const handleDelete = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/layanan-usaha/${deleteModal.id}`,
        { method: "DELETE" }
      );
      if (!response.ok) throw new Error("Gagal menghapus data");
      await fetchData();
      setDeleteModal({ show: false, id: null, nama: "" });
      alert("Kunjungan berhasil dihapus!");
    } catch (error) {
      console.error("Error deleting:", error);
      alert("Gagal menghapus kunjungan");
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingItem(null);
    setSelectedKategori(null);
    fetchData();
  };

  // Group data by kategori
  const groupedData = KATEGORI_LIST.reduce((acc, kategori) => {
    acc[kategori] = data.filter((item) => {
      const matchKategori = item.kategori === kategori;
      const matchStatus = filterStatus === "Semua" || item.status === filterStatus;
      const matchSearch =
        searchQuery === "" ||
        item.nama_rombongan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nama_pic.toLowerCase().includes(searchQuery.toLowerCase());
      return matchKategori && matchStatus && matchSearch;
    });
    return acc;
  }, {});

  // Stats
  const stats = {
    total: data.length,
    bulanIni: data.filter((item) => {
      const tanggal = new Date(item.tanggal_kunjungan);
      const now = new Date();
      return tanggal.getMonth() === now.getMonth() && tanggal.getFullYear() === now.getFullYear();
    }).length,
    akanDatang: data.filter((item) => {
      const tanggal = new Date(item.tanggal_kunjungan);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return tanggal >= now && (item.status === "Baru" || item.status === "Dikonfirmasi");
    }).length,
    selesai: data.filter((item) => item.status === "Selesai").length,
  };

  if (showForm) {
    return (
      <LayananUsahaForm
        kategori={selectedKategori}
        initialData={editingItem}
        onSuccess={handleFormSuccess}
        onCancel={() => {
          setShowForm(false);
          setEditingItem(null);
          setSelectedKategori(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Layanan & Usaha</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Catatan kunjungan rombongan. Hanya tampil di dashboard, tidak dipublikasikan.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-teal-500 to-teal-600 dark:from-teal-600 dark:to-teal-700 rounded-xl p-5 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90">BULAN INI</div>
          <div className="text-4xl font-bold mt-2">{stats.bulanIni}</div>
        </div>
        <div className="bg-gradient-to-br from-gray-700 to-gray-800 dark:from-gray-600 dark:to-gray-700 rounded-xl p-5 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90">AKAN DATANG</div>
          <div className="text-4xl font-bold mt-2">{stats.akanDatang}</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-xl p-5 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90">TOTAL PESERTA</div>
          <div className="text-4xl font-bold mt-2">
            {data.reduce((sum, item) => sum + (item.jumlah_peserta || 0), 0)}
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 rounded-xl p-5 text-white shadow-lg">
          <div className="text-sm font-medium opacity-90">SELESAI</div>
          <div className="text-4xl font-bold mt-2">{stats.selesai}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Cari rombongan atau PIC..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="Semua">Semua Status</option>
          <option value="Baru">Baru</option>
          <option value="Dikonfirmasi">Dikonfirmasi</option>
          <option value="Berlangsung">Berlangsung</option>
          <option value="Selesai">Selesai</option>
          <option value="Batal">Batal</option>
        </select>
      </div>

      {/* Categories */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin h-10 w-10 border-4 border-teal-500 rounded-full border-t-transparent mx-auto" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat data...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {KATEGORI_LIST.map((kategori) => {
            const items = groupedData[kategori];
            const isExpanded = expandedCategories.has(kategori);

            return (
              <div
                key={kategori}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                {/* Category Header */}
                <div
                  className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  onClick={() => toggleCategory(kategori)}
                >
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300"
                    >
                      {isExpanded ? <FiChevronUp size={24} /> : <FiChevronDown size={24} />}
                    </button>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">{kategori}</h2>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{items.length} kunjungan</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddNew(kategori);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors"
                  >
                    <FiPlus size={18} />
                    Tambah Kunjungan
                  </button>
                </div>

                {/* Category Content */}
                {isExpanded && (
                  <div className="border-t border-gray-200 dark:border-gray-700">
                    {items.length === 0 ? (
                      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                        Belum ada kunjungan untuk kategori ini
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-200 dark:divide-gray-700">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="p-5 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              {/* Info */}
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                      {item.nama_rombongan}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.jenis_rombongan}</p>
                                  </div>
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[item.status]}`}>
                                    {item.status}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                                  <div className="flex items-center gap-2">
                                    <FiCalendar />
                                    <span>{new Date(item.tanggal_kunjungan).toLocaleDateString("id-ID", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</span>
                                  </div>
                                  {item.jam_mulai && (
                                    <div className="flex items-center gap-2">
                                      <FiClock />
                                      <span>{item.jam_mulai} - {item.jam_selesai || "Selesai"}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-2">
                                    <FiUsers />
                                    <span>{item.jumlah_peserta} peserta</span>
                                    {item.jumlah_pendamping > 0 && <span>+ {item.jumlah_pendamping} pendamping</span>}
                                  </div>
                                </div>
                                <div className="text-sm">
                                  <span className="font-semibold text-gray-700 dark:text-gray-300">PIC:</span>{" "}
                                  <span className="text-gray-600 dark:text-gray-400">{item.nama_pic} ({item.no_whatsapp})</span>
                                </div>
                                {item.paket_kegiatan && item.paket_kegiatan.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    {item.paket_kegiatan.map((paket, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2 py-1 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs rounded-md"
                                      >
                                        {paket}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Actions */}
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEdit(item)}
                                  className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                                  title="Edit"
                                >
                                  <FiEdit2 size={18} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => confirmDelete(item.id, item.nama_rombongan)}
                                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                  title="Hapus"
                                >
                                  <FiTrash2 size={18} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Konfirmasi Hapus</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Apakah Anda yakin ingin menghapus kunjungan <strong>{deleteModal.nama}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setDeleteModal({ show: false, id: null, nama: "" })}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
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

export default LayananUsahaManager;
