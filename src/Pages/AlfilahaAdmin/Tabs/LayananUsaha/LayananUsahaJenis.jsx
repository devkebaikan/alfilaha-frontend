import { useState, useEffect } from "react";
import { 
  FiPlus, FiSearch, FiCalendar, FiUsers, FiClock, 
  FiChevronRight, FiEdit2, FiTrash2, FiAlertCircle, FiCheckCircle, FiX
} from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import LayananUsahaForm from "./LayananUsahaForm";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const CONFIG = {
  eduwisata: {
    label: "Eduwisata",
    kategori: "Kunjungan Eduwisata"
  },
  kamping: {
    label: "Kamping",
    kategori: "Kunjungan Kamping"
  },
  "studi-banding": {
    label: "Studi Banding",
    kategori: "Kunjungan Studi Banding"
  },
  olahraga: {
    label: "Olahraga",
    kategori: "Kunjungan Olahraga"
  },
  resto: {
    label: "Resto",
    kategori: "Kunjungan Resto"
  }
};

const STATUS_GAYA = {
  Baru: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  Dikonfirmasi: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  Berlangsung: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  Selesai: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
  Batal: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
};

const LayananUsahaJenis = ({ jenis }) => {
  const conf = CONFIG[jenis] || CONFIG.eduwisata;
  const kategori = conf.kategori;

  const [data, setData] = useState([]);
  const [ringkasan, setRingkasan] = useState({
    bulan_ini: 0,
    akan_datang: 0,
    total_peserta: 0,
    selesai: 0,
    per_status: { semua: 0, baru: 0, dikonfirmasi: 0, berlangsung: 0, selesai: 0, batal: 0 },
    jadwal_terdekat: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua");
  const [bulan, setBulan] = useState(new Date().toISOString().slice(0, 7));
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: "" });
  const [view, setView] = useState("list"); // "list", "form"
  const [editId, setEditId] = useState(null);
  const [toast, setToast] = useState(null); // { type: "success" | "error", message: "" }

  useEffect(() => {
    fetchData();
    fetchRingkasan();
  }, [kategori, status, bulan, page]);

  // Reset page saat filter berubah
  useEffect(() => { setPage(1); }, [status, bulan, search]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const qStatus = status === "Semua" ? "" : `&status=${status}`;
      const qSearch = search ? `&q=${encodeURIComponent(search)}` : "";
      const res = await adminFetch(`${API}/api/layanan-usaha?kategori=${encodeURIComponent(kategori)}${qStatus}${qSearch}&bulan=${bulan}&page=${page}`);
      const json = await res.json();
      if (res.ok) {
        const items = Array.isArray(json) ? json : (json.data || []);
        setData(items);
        setTotal(json.total || items.length);
      } else throw new Error(json.error || "Gagal muat data");
    } catch (err) { 
      setError(err.message);
      setData([]);
    } finally { 
      setLoading(false); 
    }
  };

  const fetchRingkasan = async () => {
    try {
      // Ambil semua data untuk hitung ringkasan
      const res = await adminFetch(`${API}/api/layanan-usaha?kategori=${encodeURIComponent(kategori)}`);
      const json = await res.json();
      if (res.ok) {
        const allData = Array.isArray(json) ? json : (json.data || []);
        
        // Hitung ringkasan
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const bulan_ini = allData.filter(item => {
          const d = new Date(item.tanggal_kunjungan);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        }).length;

        const akan_datang = allData.filter(item => {
          const d = new Date(item.tanggal_kunjungan);
          d.setHours(0, 0, 0, 0);
          now.setHours(0, 0, 0, 0);
          return d >= now && (item.status === "Baru" || item.status === "Dikonfirmasi");
        }).length;

        const total_peserta = allData.reduce((sum, item) => sum + (item.jumlah_peserta || 0) + (item.jumlah_pendamping || 0), 0);
        const selesai = allData.filter(item => item.status === "Selesai").length;

        const per_status = {
          semua: allData.length,
          baru: allData.filter(i => i.status === "Baru").length,
          dikonfirmasi: allData.filter(i => i.status === "Dikonfirmasi").length,
          berlangsung: allData.filter(i => i.status === "Berlangsung").length,
          selesai: allData.filter(i => i.status === "Selesai").length,
          batal: allData.filter(i => i.status === "Batal").length
        };

        // Jadwal terdekat (3 kunjungan berikutnya)
        const jadwal_terdekat = allData
          .filter(item => {
            const d = new Date(item.tanggal_kunjungan);
            return d >= now && (item.status === "Baru" || item.status === "Dikonfirmasi");
          })
          .sort((a, b) => new Date(a.tanggal_kunjungan) - new Date(b.tanggal_kunjungan))
          .slice(0, 3);

        setRingkasan({ bulan_ini, akan_datang, total_peserta, selesai, per_status, jadwal_terdekat });
      }
    } catch (err) { 
      console.error("Ringkasan error:", err); 
    }
  };

  const handleDelete = async () => {
    const idToDelete = deleteModal.id;
    const namaToDelete = deleteModal.nama;
    setDeleteModal({ show: false, id: null, nama: "" });
    
    try {
      const res = await adminFetch(`${API}/api/layanan-usaha/${idToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus");
      
      // Refresh data
      await fetchData();
      await fetchRingkasan();
      
      // Show success toast
      showToast("success", `Kunjungan "${namaToDelete}" berhasil dihapus`);
    } catch (err) {
      showToast("error", "Gagal menghapus kunjungan: " + err.message);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleFormSuccess = async (result) => {
    await fetchData();
    await fetchRingkasan();
    if (result.addAnother) {
      showToast("success", result.message);
    } else {
      showToast("success", result.message);
      setView("list");
      setEditId(null);
    }
  };

  // Render form view
  if (view === "form") {
    return (
      <LayananUsahaForm
        jenis={jenis}
        kunjunganId={editId}
        onBack={() => {
          setView("list");
          setEditId(null);
        }}
        onSuccess={handleFormSuccess}
      />
    );
  }

  const formatTgl = (tgl) => {
    const d = new Date(tgl);
    const bln = d.toLocaleDateString("id-ID", { month: "short" });
    return { tgl: d.getDate(), bln };
  };

  const formatJam = (jam) => {
    if (!jam) return "--:--";
    return jam.slice(0, 5).replace(":", ".");
  };

  const getPaketChips = (item) => {
    // Parse data_khusus jika string JSON
    let dataKhusus = item.data_khusus;
    if (typeof dataKhusus === "string") {
      try {
        dataKhusus = JSON.parse(dataKhusus);
      } catch (e) {
        dataKhusus = {};
      }
    }
    
    // Ambil array paket dari data_khusus
    const paket = dataKhusus?.paket;
    if (!paket || !Array.isArray(paket) || paket.length === 0) return ["-"];
    
    return paket;
  };

  if (error) return (
    <div className="py-20 text-center">
      <FiAlertCircle className="mx-auto text-4xl text-red-500 mb-4" />
      <p className="text-ink font-bold">{error}</p>
      <button onClick={fetchData} className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-xl">Coba Lagi</button>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-muted uppercase tracking-widest mb-1">
            <span>Layanan & Usaha</span>
          </div>
          <h1 className="text-3xl font-black text-ink tracking-tight">Kunjungan {conf.label}</h1>
          <p className="text-muted text-sm mt-1">Catatan kunjungan rombongan. Hanya tampil di dashboard, tidak dipublikasikan.</p>
        </div>
        <button 
          onClick={() => {
            setEditId(null);
            setView("form");
          }}
          className="h-12 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl flex items-center justify-center gap-2 font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0">
          <FiPlus strokeWidth={3} />
          <span>Tambah Kunjungan</span>
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Bulan Ini", val: ringkasan.bulan_ini, color: "bg-emerald-600", text: "text-white" },
          { label: "Akan Datang", val: ringkasan.akan_datang, color: "bg-gray-800 dark:bg-gray-700", text: "text-white" },
          { label: "Total Peserta", val: ringkasan.total_peserta, color: "bg-gray-800 dark:bg-gray-700", text: "text-white" },
          { label: "Selesai", val: ringkasan.selesai, color: "bg-gray-800 dark:bg-gray-700", text: "text-white" }
        ].map((s, i) => (
          <div key={i} className={`${s.color} p-5 rounded-[2rem] border border-line shadow-sm`}>
            <p className={`text-xs font-bold uppercase tracking-[0.15em] ${s.text} opacity-70 mb-1`}>{s.label}</p>
            <p className={`text-3xl font-black ${s.text}`}>{s.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* TABLE SECTION */}
        <div className="space-y-4">
          <div className="bg-card rounded-[2.5rem] border border-line shadow-sm overflow-hidden">
            {/* TABS & FILTERS */}
            <div className="p-6 border-b border-line space-y-6">
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; }`}</style>
                {["Semua", "Baru", "Dikonfirmasi", "Berlangsung", "Selesai", "Batal"].map(t => {
                  const count = t === "Semua" ? ringkasan.per_status.semua : ringkasan.per_status[t.toLowerCase()];
                  return (
                    <button 
                      key={t}
                      onClick={() => setStatus(t)}
                      className={`h-10 px-5 rounded-full text-sm font-bold transition-all shrink-0 flex items-center gap-2 ${
                        status === t 
                          ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" 
                          : "hover:bg-muted/50 text-muted hover:text-ink"
                      }`}
                    >
                      {t}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        status === t ? "bg-white/20 text-white" : "bg-muted/10 text-muted"
                      }`}>{count || 0}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                  <input 
                    type="text" 
                    placeholder="Cari rombongan atau PIC..." 
                    className="w-full h-12 pl-11 pr-4 bg-muted/30 border-transparent focus:bg-canvas focus:border-emerald-500 rounded-2xl text-sm transition-all text-ink"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <input 
                  type="month" 
                  className="h-12 px-4 bg-muted/30 border-transparent focus:bg-canvas focus:border-emerald-500 rounded-2xl text-sm font-bold text-ink"
                  value={bulan}
                  onChange={e => setBulan(e.target.value)}
                />
              </div>
            </div>

            {/* LIST */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <tbody className="divide-y divide-line">
                  {loading ? (
                    <tr><td colSpan="7" className="p-20 text-center text-muted font-bold">Memuat data...</td></tr>
                  ) : data.length === 0 ? (
                    <tr><td colSpan="7" className="p-20 text-center text-muted font-bold italic">Belum ada kunjungan {conf.label}</td></tr>
                  ) : data.map(item => {
                    const tgl = formatTgl(item.tanggal_kunjungan);
                    const paketList = getPaketChips(item);
                    const showChips = paketList.slice(0, 2);
                    const moreCount = paketList.length > 2 ? paketList.length - 2 : 0;
                    
                    return (
                      <tr key={item.id} className="hover:bg-muted/20 transition-colors group">
                        <td className="py-4 pl-6 pr-4 w-20">
                          <div className="text-center bg-muted/50 rounded-2xl p-3 min-w-[50px]">
                            <p className="text-lg font-black leading-none">{tgl.tgl}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted">{tgl.bln}</p>
                          </div>
                        </td>
                        <td className="py-4 px-4 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs uppercase shrink-0">
                              {item.nama_rombongan.slice(0, 2)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-ink leading-tight truncate">{item.nama_rombongan}</p>
                              <p className="text-[10px] text-muted font-medium mt-0.5 truncate">{item.jenis_rombongan || "-"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5 text-ink font-bold text-sm whitespace-nowrap">
                            <FiUsers className="text-muted" size={14} />
                            {(item.jumlah_peserta || 0) + (item.jumlah_pendamping || 0)}
                          </div>
                        </td>
                        <td className="py-4 px-4 min-w-[140px]">
                          <div className="flex flex-wrap gap-1">
                            {showChips.map((chip, idx) => (
                              <span key={idx} className="inline-block px-2.5 py-1 bg-muted/50 rounded-lg text-[10px] font-bold uppercase tracking-wider text-muted truncate max-w-[80px]">
                                {chip}
                              </span>
                            ))}
                            {moreCount > 0 && (
                              <span className="inline-block px-2.5 py-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-lg text-[10px] font-bold">
                                +{moreCount}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${STATUS_GAYA[item.status]}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => {
                                setEditId(item.id);
                                setView("form");
                              }}
                              className="p-2 hover:bg-blue-100 dark:hover:bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400 transition-colors"
                              title="Edit"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button 
                              onClick={() => setDeleteModal({ show: true, id: item.id, nama: item.nama_rombongan })}
                              className="p-2 hover:bg-red-100 dark:hover:bg-red-500/10 rounded-lg text-red-600 dark:text-red-400 transition-colors"
                              title="Hapus"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                        <td className="py-4 pr-6 pl-2 text-right">
                          <button 
                            onClick={() => {
                              // Untuk sementara arahkan ke edit
                              setEditId(item.id);
                              setView("form");
                            }}
                            className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-500/10 rounded-xl text-muted group-hover:text-emerald-600 transition-colors"
                            title="Lihat Detail"
                          >
                            <FiChevronRight size={20} strokeWidth={3} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {total > 0 && (
              <div className="p-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-muted font-bold">Menampilkan {data.length} dari {total} kunjungan</p>
                <div className="flex gap-2">
                  <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="h-10 px-4 rounded-xl border border-line font-bold text-sm text-ink hover:bg-muted/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >Prev</button>
                  <div className="h-10 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center min-w-[40px]">
                    {page}
                  </div>
                  <button 
                    disabled={data.length < 10}
                    onClick={() => setPage(p => p + 1)}
                    className="h-10 px-4 rounded-xl border border-line font-bold text-sm text-ink hover:bg-muted/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >Next</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SIDE PANEL */}
        <div className="space-y-4 lg:sticky lg:top-6">
          {/* JADWAL TERDEKAT */}
          <div className="bg-card rounded-[2.5rem] border border-line shadow-sm p-5">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
              <FiCalendar /> Jadwal Terdekat
            </h3>
            <div className="space-y-3">
              {ringkasan.jadwal_terdekat.length === 0 ? (
                <p className="text-sm text-muted italic">Tidak ada jadwal terdekat</p>
              ) : ringkasan.jadwal_terdekat.map(j => {
                const tglJ = formatTgl(j.tanggal_kunjungan);
                return (
                  <div key={j.id} className="flex gap-3 group">
                    <div className="shrink-0 text-center">
                      <p className="text-xs font-black text-emerald-600 uppercase">{tglJ.bln}</p>
                      <p className="text-lg font-black leading-tight">{tglJ.tgl}</p>
                    </div>
                    <div className="flex-1 min-w-0 border-l border-line pl-3 py-1">
                      <p className="text-sm font-black text-ink truncate group-hover:text-emerald-600 transition-colors">{j.nama_rombongan}</p>
                      <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-muted uppercase tracking-tighter">
                        <span className="flex items-center gap-1"><FiClock size={10} /> {formatJam(j.jam_mulai)}</span>
                        <span className="flex items-center gap-1"><FiUsers size={10} /> {(j.jumlah_peserta || 0) + (j.jumlah_pendamping || 0)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TOTAL PESERTA BULAN INI */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-[2.5rem] p-6 text-white shadow-lg shadow-emerald-600/20">
            <FiUsers className="text-3xl opacity-50 mb-4" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-70">Peserta Bulan Ini</p>
            <p className="text-5xl font-black mt-2 leading-none">{ringkasan.total_peserta}</p>
            <p className="text-sm font-bold mt-4 opacity-70">Total rombongan {ringkasan.bulan_ini}</p>
          </div>
        </div>
      </div>

      {/* DELETE MODAL */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-[2rem] p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-5">
              <FiTrash2 size={32} />
            </div>
            <h3 className="text-xl font-black text-ink text-center mb-2">Hapus Kunjungan?</h3>
            <p className="text-muted text-center text-sm mb-6">
              Apakah Anda yakin ingin menghapus kunjungan{" "}
              <strong className="text-ink">{deleteModal.nama}</strong>? 
              Data dan foto dokumentasinya ikut terhapus. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal({ show: false, id: null, nama: "" })}
                className="flex-1 h-12 border-2 border-line rounded-xl font-bold hover:bg-muted/30 transition-all text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg transition-all"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 animate-in slide-in-from-right duration-300">
          <div className={`flex items-start gap-3 min-w-[320px] max-w-md px-5 py-4 rounded-2xl shadow-2xl ${
            toast.type === "success" 
              ? "bg-emerald-600 text-white" 
              : "bg-red-600 text-white"
          }`}>
            <div className="shrink-0 mt-0.5">
              {toast.type === "success" ? (
                <FiCheckCircle size={20} />
              ) : (
                <FiAlertCircle size={20} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">{toast.type === "success" ? "Berhasil" : "Gagal"}</p>
              <p className="text-sm opacity-90 mt-0.5">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="shrink-0 hover:bg-white/10 rounded-lg p-1 transition-colors"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayananUsahaJenis;
