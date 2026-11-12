import { useState, useEffect } from "react";
import { 
  FiPlus, FiSearch, FiCalendar, FiUsers, FiClock, 
  FiChevronRight, FiMapPin, FiUser, FiInfo, FiMoreVertical,
  FiArrowLeft, FiFilter, FiDownload, FiCheckCircle, FiAlertCircle
} from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const CONFIG = {
  eduwisata: {
    label: "Eduwisata",
    icon: <FiInfo />,
    color: "emerald",
    specialChip: (d) => d?.paket?.join(", ") || "-"
  },
  kamping: {
    label: "Kemah",
    icon: <FiMapPin />,
    color: "blue",
    specialChip: (d) => d?.area_kamping || "-"
  },
  "studi-banding": {
    label: "Studi Banding",
    icon: <FiUsers />,
    color: "purple",
    specialChip: (d) => d?.tujuan_studi || "-"
  },
  olahraga: {
    label: "Olahraga",
    icon: <FiInfo />,
    color: "orange",
    specialChip: (d) => d?.jenis_olahraga || "-"
  },
  resto: {
    label: "Resto",
    icon: <FiInfo />,
    color: "amber",
    specialChip: (d) => d?.paket_menu || "-"
  }
};

const STATUS_GAYA = {
  baru: "bg-PrimaryColor-0/10 text-PrimaryColor-0 dark:bg-PrimaryColor-0/20",
  dikonfirmasi: "bg-PrimaryColor-0/10 text-PrimaryColor-0 dark:bg-PrimaryColor-0/20",
  berlangsung: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  selesai: "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300",
  batal: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
};

const KunjunganManager = ({ activeTab, onTabChange }) => {
  const notif = useNotifikasi();
  const jenisSlug = activeTab.replace("layanan-usaha-", "");
  const conf = CONFIG[jenisSlug] || CONFIG.eduwisata;
  const backendJenis = jenisSlug.replace("-", "_");

  const [data, setData] = useState([]);
  const [ringkasan, setRingkasan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua");
  const [bulan, setBulan] = useState(new Date().toISOString().slice(0, 7));
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [view, setView] = useState("list"); // "list" atau "form"
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    fetchData();
    fetchRingkasan();
  }, [jenisSlug, status, bulan, page]);

  // Reset page saat filter berubah
  useEffect(() => { setPage(1); }, [status, bulan, search]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const qStatus = status === "Semua" ? "" : `&status=${status.toLowerCase()}`;
      const qSearch = search ? `&q=${encodeURIComponent(search)}` : "";
      const res = await adminFetch(`${API}/api/admin/kunjungan?jenis=${backendJenis}${qStatus}${qSearch}&bulan=${bulan}&page=${page}`);
      const json = await res.json();
      if (res.ok) {
        setData(json.data || []);
        setTotal(json.total || 0);
      } else throw new Error(json.error || "Gagal muat data");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const fetchRingkasan = async () => {
    try {
      const res = await adminFetch(`${API}/api/admin/kunjungan/ringkasan?jenis=${backendJenis}&bulan=${bulan}`);
      const json = await res.json();
      if (res.ok) setRingkasan(json);
    } catch (err) { console.error("Ringkasan error:", err); }
  };

  const formatTgl = (tgl) => {
    const d = new Date(tgl);
    const bln = d.toLocaleDateString("id-ID", { month: "short" });
    return { tgl: d.getDate(), bln };
  };

  const handleSubmitKunjungan = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    
    try {
      const payload = {
        nama_instansi: fd.get("nama_instansi"),
        jenis_rombongan: fd.get("jenis_rombongan") || "",
        jumlah_peserta: parseInt(fd.get("jumlah_peserta")) || 0,
        jumlah_pendamping: parseInt(fd.get("jumlah_pendamping")) || 0,
        tanggal_kunjungan: fd.get("tanggal_kunjungan"),
        jam_mulai: fd.get("waktu_mulai") || null,
        jam_selesai: fd.get("waktu_selesai") || null,
        nama_pic: fd.get("pic_nama") || "",
        no_wa_pic: fd.get("pic_kontak") || "",
        catatan_internal: fd.get("catatan") || "",
        jenis: backendJenis,
        status: "baru",
        catat_biaya: false,
      };

      const res = await adminFetch(`${API}/api/admin/kunjungan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        notif.success("Kunjungan berhasil ditambahkan");
        setView("list");
        fetchData();
        fetchRingkasan();
      } else {
        const err = await res.json().catch(() => ({}));
        notif.error(err.error || "Gagal menambahkan kunjungan");
      }
    } catch (err) {
      console.error("Submit kunjungan error:", err);
      notif.error("Tidak bisa terhubung ke server");
    }
  };

  // Render halaman form
  if (view === "form") {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Header Form */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setView("list")}
            className="w-10 h-10 rounded-xl border border-line hover:bg-muted/30 flex items-center justify-center transition-colors"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-ink">Tambah Kunjungan {conf.label}</h1>
            <p className="text-sm text-muted mt-1">Isi data kunjungan rombongan baru</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-card rounded-[2.5rem] border border-line shadow-sm p-8">
          <form onSubmit={handleSubmitKunjungan} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-ink mb-2">Nama Instansi / Rombongan *</label>
                <input 
                  required 
                  name="nama_instansi" 
                  type="text" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                  placeholder="Contoh: SMAN 1 Jakarta" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Jenis Rombongan</label>
                <input 
                  name="jenis_rombongan" 
                  type="text" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                  placeholder="Contoh: Siswa SMA, Mahasiswa, dll" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Tanggal Kunjungan *</label>
                <input 
                  required 
                  name="tanggal_kunjungan" 
                  type="date" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Jumlah Peserta *</label>
                <input 
                  required 
                  name="jumlah_peserta" 
                  type="number" 
                  min="0" 
                  defaultValue="0"
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Jumlah Pendamping</label>
                <input 
                  name="jumlah_pendamping" 
                  type="number" 
                  min="0" 
                  defaultValue="0" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Waktu Mulai</label>
                <input 
                  name="waktu_mulai" 
                  type="time" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Waktu Selesai</label>
                <input 
                  name="waktu_selesai" 
                  type="time" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">Nama PIC *</label>
                <input 
                  required 
                  name="pic_nama" 
                  type="text" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                  placeholder="Nama penanggung jawab" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink mb-2">No. WhatsApp PIC *</label>
                <input 
                  required 
                  name="pic_kontak" 
                  type="text" 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-ink transition-all" 
                  placeholder="08xxx" 
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-ink mb-2">Catatan Internal</label>
                <textarea 
                  name="catatan" 
                  rows={4} 
                  className="w-full px-5 py-3 bg-muted/30 border border-line rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none text-ink transition-all" 
                  placeholder="Catatan untuk internal admin (opsional)" 
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                type="submit" 
                className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
              >
                Simpan Kunjungan
              </button>
              <button 
                type="button" 
                onClick={() => setView("list")} 
                className="px-8 h-12 border-2 border-line rounded-xl font-bold hover:bg-muted/30 transition-all text-ink active:scale-95"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render halaman detail
  if (view === "detail" && editData) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        {/* Header Detail */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              setView("list");
              setEditData(null);
            }}
            className="w-10 h-10 rounded-xl border border-line hover:bg-muted/30 flex items-center justify-center transition-colors"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-ink">Detail Kunjungan</h1>
            <p className="text-sm text-muted mt-1">{editData.nama_instansi}</p>
          </div>
        </div>

        {/* Detail Card */}
        <div className="bg-card rounded-[2.5rem] border border-line shadow-sm p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Nama Instansi</p>
              <p className="text-lg font-bold text-ink">{editData.nama_instansi}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Jenis Rombongan</p>
              <p className="text-lg font-bold text-ink">{editData.jenis_rombongan || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Tanggal Kunjungan</p>
              <p className="text-lg font-bold text-ink">{new Date(editData.tanggal_kunjungan).toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Waktu</p>
              <p className="text-lg font-bold text-ink">{editData.jam_mulai || "-"} - {editData.jam_selesai || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Jumlah Peserta</p>
              <p className="text-lg font-bold text-ink">{editData.jumlah_peserta} orang</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Jumlah Pendamping</p>
              <p className="text-lg font-bold text-ink">{editData.jumlah_pendamping} orang</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Nama PIC</p>
              <p className="text-lg font-bold text-ink">{editData.nama_pic || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Kontak PIC</p>
              <p className="text-lg font-bold text-ink">{editData.no_wa_pic || "-"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Status</p>
              <span className={`inline-block px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest ${STATUS_GAYA[editData.status]}`}>
                {editData.status}
              </span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Jenis Layanan</p>
              <p className="text-lg font-bold text-ink">{conf.label}</p>
            </div>
            {editData.catatan_internal && (
              <div className="md:col-span-2">
                <p className="text-xs font-bold uppercase tracking-widest text-muted mb-2">Catatan Internal</p>
                <p className="text-base text-ink leading-relaxed">{editData.catatan_internal}</p>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-8 mt-8 border-t border-line">
            <button 
              onClick={() => setView("list")}
              className="px-8 h-12 border-2 border-line rounded-xl font-bold hover:bg-muted/30 transition-all text-ink active:scale-95"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render halaman list (default)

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
          <div className="flex items-center gap-4 text-xs font-bold text-muted uppercase tracking-widest mb-1">
            <span>Layanan & Usaha</span>
            <FiChevronRight />
            <span className="text-emerald-600 dark:text-emerald-400">Kunjungan {conf.label}</span>
          </div>
          <h1 className="text-3xl font-black text-ink tracking-tight">Kunjungan {conf.label}</h1>
          <p className="text-muted text-sm mt-1">Catatan kunjungan rombongan. Hanya tampil di dashboard, tidak dipublikasikan.</p>
        </div>
        <button 
          onClick={() => setView("form")}
          className="h-12 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl flex items-center justify-center gap-4 font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0">
          <FiPlus strokeWidth={3} />
          <span>Tambah Kunjungan</span>
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Bulan Ini", val: ringkasan?.bulan_ini || 0, color: "bg-emerald-600", text: "text-white" },
          { label: "Akan Datang", val: ringkasan?.akan_datang || 0, color: "bg-white dark:bg-white/5", text: "text-ink" },
          { label: "Total Peserta", val: ringkasan?.total_peserta || 0, color: "bg-white dark:bg-white/5", text: "text-ink" },
          { label: "Selesai", val: ringkasan?.selesai || 0, color: "bg-white dark:bg-white/5", text: "text-ink" }
        ].map((s, i) => (
          <div key={i} className={`${s.color} p-5 rounded-2xl sm:rounded-[2rem] border border-line shadow-sm`}>
            <p className={`text-xs font-bold uppercase tracking-wider ${s.text} opacity-70 mb-1`}>{s.label}</p>
            <p className={`text-3xl font-black ${s.text}`}>{s.val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 lg:items-start">
        {/* TABLE SECTION */}
        <div className="space-y-4">
          <div className="bg-card rounded-[2.5rem] border border-line shadow-sm overflow-hidden">
            {/* TABS & FILTERS */}
            <div className="p-6 border-b border-line space-y-6">
              <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {["Semua", "Baru", "Dikonfirmasi", "Berlangsung", "Selesai", "Batal"].map(t => {
                  const count = ringkasan?.per_status[t.toLowerCase()] || (t === "Semua" ? ringkasan?.per_status.semua : 0);
                  return (
                    <button 
                      key={t}
                      onClick={() => setStatus(t)}
                      className={`h-10 px-5 rounded-full text-sm font-bold transition-all shrink-0 flex items-center gap-4 ${
                        status === t ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : "hover:bg-muted/50 text-muted hover:text-ink"
                      }`}
                    >
                      {t}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${status === t ? "bg-white/20 text-white" : "bg-muted/10 text-muted"}`}>{count || 0}</span>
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
                    className="w-full h-12 pl-11 pr-4 bg-muted/30 border-transparent focus:bg-canvas focus:border-emerald-500 rounded-2xl text-sm transition-all"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <input 
                  type="month" 
                  className="h-12 px-4 bg-muted/30 border-transparent focus:bg-canvas focus:border-emerald-500 rounded-2xl text-sm font-bold"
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
                    <tr><td className="p-20 text-center text-muted font-bold">Memuat data...</td></tr>
                  ) : data.length === 0 ? (
                    <tr><td className="p-20 text-center text-muted font-bold italic">Belum ada kunjungan</td></tr>
                  ) : data.map(item => {
                    const tgl = formatTgl(item.tanggal_kunjungan);
                    return (
                      <tr key={item.id} className="hover:bg-muted/20 transition-colors group">
                        <td className="py-5 pl-6 pr-4 w-20">
                          <div className="text-center bg-muted/50 rounded-2xl p-5 min-w-[50px]">
                            <p className="text-lg font-black leading-none">{tgl.tgl}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-muted">{tgl.bln}</p>
                          </div>
                        </td>
                        <td className="py-5 px-4 min-w-[200px]">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-black text-xs uppercase">
                              {item.nama_instansi.slice(0, 2)}
                            </div>
                            <div>
                              <p className="font-bold text-ink leading-tight">{item.nama_instansi}</p>
                              <p className="text-[10px] text-muted font-medium mt-0.5">{item.jenis_rombongan || "-"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-5 px-4">
                          <div className="flex items-center gap-1.5 text-ink font-bold text-sm">
                            <FiUsers className="text-muted" />
                            {item.jumlah_peserta + item.jumlah_pendamping}
                          </div>
                        </td>
                        <td className="py-5 px-4">
                          <span className="inline-block px-5 py-1 bg-muted/50 rounded-lg text-[10px] font-black uppercase tracking-wider text-muted max-w-[120px] truncate">
                            {conf.specialChip(item.data_khusus)}
                          </span>
                        </td>
                        <td className="py-5 px-4">
                          <span className={`px-5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_GAYA[item.status]}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-5 pr-6 pl-4 text-right">
                          <button 
                            onClick={() => {
                              setEditData(item);
                              setView("detail");
                            }}
                            className="p-5 hover:bg-emerald-100 dark:hover:bg-emerald-500/10 rounded-xl text-muted group-hover:text-emerald-600 transition-colors"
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
                <div className="flex gap-4">
                  <button 
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="h-10 px-4 rounded-xl border border-line font-bold text-sm text-ink hover:bg-muted/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >Prev</button>
                  <button 
                    disabled={page * 10 >= total}
                    onClick={() => setPage(p => p + 1)}
                    className="h-10 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >Next</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SIDE PANEL */}
        <div className="space-y-4">
          {/* JADWAL TERDEKAT */}
          <div className="bg-card rounded-[2.5rem] border border-line shadow-sm p-5">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted mb-4 flex items-center gap-4">
              <FiCalendar /> Jadwal Terdekat
            </h3>
            <div className="space-y-3">
              {ringkasan?.jadwal_terdekat?.length === 0 ? (
                <p className="text-sm text-muted italic">Tidak ada jadwal terdekat</p>
              ) : ringkasan?.jadwal_terdekat?.map(j => (
                <div key={j.id} className="flex gap-4 group">
                  <div className="shrink-0 text-center">
                    <p className="text-xs font-black text-emerald-600 uppercase">{formatTgl(j.tanggal_kunjungan).bln}</p>
                    <p className="text-lg font-black leading-tight">{formatTgl(j.tanggal_kunjungan).tgl}</p>
                  </div>
                  <div className="flex-1 min-w-0 border-l border-line pl-4 py-1">
                    <p className="text-sm font-black text-ink truncate group-hover:text-emerald-600 transition-colors">{j.nama_instansi}</p>
                    <div className="flex items-center gap-4 mt-1 text-[10px] font-bold text-muted uppercase tracking-tighter">
                      <span className="flex items-center gap-1"><FiClock /> {j.jam_mulai?.slice(0, 5) || "--:--"}</span>
                      <span className="flex items-center gap-1"><FiUsers /> {j.jumlah_peserta + j.jumlah_pendamping} org</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TOTAL PESERTA BULAN INI */}
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-[2.5rem] p-6 text-white shadow-lg shadow-emerald-600/20">
            <FiUsers className="text-3xl opacity-50 mb-4" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-70">Peserta Bulan Ini</p>
            <p className="text-5xl font-black mt-2 leading-none">{ringkasan?.total_peserta || 0}</p>
            <p className="text-sm font-bold mt-4 opacity-70">Total rombongan {ringkasan?.bulan_ini || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KunjunganManager;
