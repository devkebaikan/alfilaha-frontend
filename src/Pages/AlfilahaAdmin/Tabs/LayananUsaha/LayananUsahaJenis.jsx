import { useState, useEffect } from "react";
import { 
  FiPlus, FiSearch, FiCalendar, FiUsers, FiClock, 
  FiChevronRight, FiEdit2, FiTrash2, FiAlertCircle, FiCheckCircle, FiX
} from "react-icons/fi";
import { adminFetch } from "../../../../adminAuth";
import LayananUsahaForm from "./LayananUsahaForm";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import { PAKET_OPTIONS } from "./LayananUsahaForm";

const API = import.meta.env.VITE_PUBLIC_API;

// Mapping jenis frontend → jenis yang valid di backend (VALID_JENIS_KUNJUNGAN)
const JENIS_BACKEND = {
  eduwisata: "eduwisata",
  kamping: "kamping",
  "studi-banding": "studi_banding",
  olahraga: "olahraga",
  resto: "resto",
};

const STATUS_DISPLAY = {
  baru: "Baru",
  dikonfirmasi: "Dikonfirmasi",
  berlangsung: "Berlangsung",
  selesai: "Selesai",
  batal: "Batal",
};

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

// Status: palet hijau untuk alur normal, kuning = sedang berjalan,
// abu = selesai, merah = batal. Tiap status beda tipis agar mudah dibedakan.
const STATUS_GAYA = {
  Baru: "bg-surface2 text-emerald-700 border border-emerald-500/30 dark:text-emerald-300",
  Dikonfirmasi: "bg-emerald-100 text-emerald-700 border border-transparent dark:bg-emerald-500/20 dark:text-emerald-300",
  Berlangsung: "bg-amber-100 text-amber-700 border border-transparent dark:bg-amber-500/15 dark:text-amber-300",
  Selesai: "bg-surface2 text-muted border border-line",
  Batal: "bg-red-50 text-red-600 border border-transparent dark:bg-red-500/15 dark:text-red-300"
};

const KARTU = "bg-card rounded-3xl border border-line shadow-sm";

const LayananUsahaJenis = ({ jenis }) => {
  const notif = useNotifikasi();

  const conf = CONFIG[jenis] || CONFIG.eduwisata;
  const kategori = conf.kategori;
  const jenisBackend = JENIS_BACKEND[jenis] || "eduwisata";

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

  useEffect(() => {
    if (!deleteModal.show) return;
    const data = deleteModal;
    (async () => {
      const yakin = await notif.confirm({
        judul: "Hapus Kunjungan",
        pesan: `Apakah Anda yakin ingin menghapus kunjungan "${data.nama}"? Data dan foto dokumentasinya ikut terhapus. Tindakan ini tidak dapat dibatalkan.`,
        confirmText: "Hapus",
        cancelText: "Batal",
      });
      if (yakin) await handleDelete();
      else setDeleteModal({ show: false, id: null, nama: "" });
    })();
  }, [deleteModal.show]);
  const [view, setView] = useState("list"); // "list", "form"
  const [editId, setEditId] = useState(null);


  useEffect(() => {
    fetchData();
    fetchRingkasan();
  }, [jenisBackend, status, bulan, page]);

  // Reset page saat filter berubah
  useEffect(() => { setPage(1); }, [status, bulan, search]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const qStatus = status === "Semua" ? "" : `&status=${status.toLowerCase()}`;
      const qSearch = search ? `&q=${encodeURIComponent(search)}` : "";
      const res = await adminFetch(`${API}/api/admin/kunjungan?jenis=${jenisBackend}${qStatus}${qSearch}&bulan=${bulan}&page=${page}`);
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
      const res = await adminFetch(`${API}/api/admin/kunjungan/ringkasan?jenis=${jenisBackend}`);
      const json = await res.json();
      if (res.ok) {
        // Backend sudah mengembalikan ringkasan terstruktur
        setRingkasan({
          bulan_ini: json.bulan_ini || 0,
          akan_datang: json.akan_datang || 0,
          total_peserta: json.total_peserta || 0,
          selesai: json.selesai || 0,
          per_status: json.per_status || { semua: 0, baru: 0, dikonfirmasi: 0, berlangsung: 0, selesai: 0, batal: 0 },
          jadwal_terdekat: json.jadwal_terdekat || [],
        });
        return;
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
      const res = await adminFetch(`${API}/api/admin/kunjungan/${idToDelete}`, { method: "DELETE" });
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
    if (type === "error") notif.error(message);
    else notif.success(message);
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

  const rentangJam = (mulai, selesai) => {
    if (!mulai) return null;
    return selesai ? `${formatJam(mulai)}–${formatJam(selesai)}` : formatJam(mulai);
  };

  const bukaEdit = (id) => {
    setEditId(id);
    setView("form");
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
    if (!paket || !Array.isArray(paket) || paket.length === 0) return [];

    // Tampilkan label ("Kebun anggur"), bukan nilai mentah ("kebun_anggur")
    return paket.map(
      (p) => PAKET_OPTIONS.find((o) => o.value === p)?.label || p,
    );
  };

  if (error) return (
    <div className="py-20 text-center">
      <FiAlertCircle className="mx-auto text-4xl text-red-500 mb-4" />
      <p className="text-ink font-bold">{error}</p>
      <button onClick={fetchData} className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-xl">Coba Lagi</button>
    </div>
  );

  const STATISTIK = [
    { label: "Bulan Ini", val: ringkasan.bulan_ini, satuan: "rombongan", Icon: FiCalendar },
    { label: "Akan Datang", val: ringkasan.akan_datang, satuan: "rombongan", Icon: FiClock },
    { label: "Total Peserta", val: ringkasan.total_peserta, satuan: "orang bulan ini", Icon: FiUsers },
    { label: "Selesai", val: ringkasan.selesai, satuan: "bulan ini", Icon: FiCheckCircle },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-500">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs font-bold text-muted uppercase tracking-widest mb-1">
            Layanan & Usaha
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
            Kunjungan {conf.label}
          </h1>
          <p className="text-muted text-sm mt-1">
            Catatan kunjungan rombongan. Hanya tampil di dashboard, tidak dipublikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => bukaEdit(null)}
          className="h-11 sm:h-12 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl flex items-center justify-center gap-2 font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <FiPlus strokeWidth={3} />
          <span>Tambah Kunjungan</span>
        </button>
      </div>

      {/* STATISTIK — kartu netral dengan aksen hijau (2 kolom HP/tablet, 4 di laptop) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {STATISTIK.map(({ label, val, satuan, Icon }) => (
          <div key={label} className={`${KARTU} p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-3 sm:gap-4 min-w-0`}>
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 flex items-center justify-center">
              <Icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-muted leading-tight">
                {label}
              </p>
              <p className="text-2xl sm:text-3xl font-black text-ink leading-tight tabular-nums">{val}</p>
              <p className="text-[11px] text-muted truncate">{satuan}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Daftar + panel jadwal. Panel di kanan hanya bila ruang cukup (≥1300px);
          di bawahnya panel turun ke bawah daftar agar tidak terpotong. */}
      <div className="grid grid-cols-1 min-[1300px]:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <div className={`${KARTU} overflow-hidden min-w-0`}>
          {/* TABS & FILTER */}
          <div className="p-4 sm:p-6 border-b border-line space-y-4">
            <div
              className="flex items-center gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              role="tablist"
              aria-label="Filter status kunjungan"
            >
              <style>{`.scrollbar-hide::-webkit-scrollbar { display: none; }`}</style>
              {["Semua", "Baru", "Dikonfirmasi", "Berlangsung", "Selesai", "Batal"].map((t) => {
                const count = t === "Semua" ? ringkasan.per_status.semua : ringkasan.per_status[t.toLowerCase()];
                const aktif = status === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={aktif}
                    onClick={() => setStatus(t)}
                    className={`h-9 sm:h-10 px-3.5 sm:px-4 rounded-full text-[13px] sm:text-sm font-bold transition-all shrink-0 flex items-center gap-2 ${
                      aktif
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "text-muted hover:text-ink hover:bg-surface2"
                    }`}
                  >
                    {t}
                    <span
                      className={`min-w-[1.25rem] h-5 px-1.5 inline-flex items-center justify-center rounded-full text-[10px] font-bold ${
                        aktif ? "bg-white/20 text-white" : "bg-surface2 text-muted border border-line"
                      }`}
                    >
                      {count || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Cari rombongan atau PIC..."
                  aria-label="Cari rombongan atau PIC"
                  className="w-full h-11 pl-11 pr-4 bg-surface2 border border-line focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-sm transition-all text-ink placeholder:text-muted"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <input
                type="month"
                aria-label="Filter bulan"
                className="h-11 px-4 sm:w-48 bg-surface2 border border-line focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none rounded-2xl text-sm font-bold text-ink"
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
              />
            </div>
          </div>

          {/* DAFTAR — baris fleksibel (bukan tabel) agar rapi dari HP sampai laptop */}
          {loading ? (
            <div className="py-16 text-center text-muted font-bold">Memuat data...</div>
          ) : data.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-surface2 border border-line flex items-center justify-center text-muted">
                <FiCalendar size={22} />
              </div>
              <p className="font-bold text-ink">Belum ada kunjungan {conf.label}</p>
              <p className="text-sm text-muted mt-1">Coba ubah filter bulan/status, atau tambah kunjungan baru.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {data.map((item) => {
                const tgl = formatTgl(item.tanggal_kunjungan);
                const paketList = getPaketChips(item);
                const showChips = paketList.slice(0, 2);
                const moreCount = paketList.length - showChips.length;
                const nama = item.nama_instansi || item.nama_rombongan || "-";
                const label = STATUS_DISPLAY[item.status] || item.status;
                const jam = rentangJam(item.jam_mulai, item.jam_selesai);

                return (
                  <li key={item.id} className="px-4 sm:px-6 py-4 hover:bg-surface2/60 transition-colors">
                    <div className="flex items-start gap-3 sm:gap-4">
                      {/* Tanggal */}
                      <div className="w-12 sm:w-14 shrink-0 text-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 py-2">
                        <p className="text-lg sm:text-xl font-black leading-none text-emerald-700 dark:text-emerald-300">{tgl.tgl}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700/70 dark:text-emerald-300/70 mt-1">{tgl.bln}</p>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="font-bold text-ink leading-tight break-words">{nama}</p>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${STATUS_GAYA[label] || STATUS_GAYA.Selesai}`}>
                            {label}
                          </span>
                        </div>
                        <p className="text-xs text-muted mt-0.5 truncate">
                          {item.jenis_rombongan || "-"}
                          {item.nama_pic ? ` · PIC ${item.nama_pic}` : ""}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                            <FiUsers size={13} className="text-muted" />
                            {(item.jumlah_peserta || 0) + (item.jumlah_pendamping || 0)} orang
                          </span>
                          {jam && (
                            <span className="inline-flex items-center gap-1.5">
                              <FiClock size={13} /> {jam}
                            </span>
                          )}
                          {showChips.map((chip) => (
                            <span key={chip} className="px-2 py-0.5 rounded-lg bg-surface2 border border-line text-[11px] font-semibold text-ink">
                              {chip}
                            </span>
                          ))}
                          {moreCount > 0 && (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                              +{moreCount}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Aksi */}
                      <div className="flex flex-col sm:flex-row items-center gap-1 shrink-0 -mr-1">
                        <button
                          type="button"
                          onClick={() => bukaEdit(item.id)}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-muted hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/10 transition-colors"
                          title="Edit"
                          aria-label={`Edit kunjungan ${nama}`}
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteModal({ show: true, id: item.id, nama })}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-muted hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors"
                          title="Hapus"
                          aria-label={`Hapus kunjungan ${nama}`}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* PAGINATION */}
          {total > 0 && (
            <div className="px-4 sm:px-6 py-4 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-muted font-bold">Menampilkan {data.length} dari {total} kunjungan</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-9 px-4 rounded-xl border border-line font-bold text-sm text-ink hover:bg-surface2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Sebelumnya
                </button>
                <div className="h-9 min-w-[36px] px-3 rounded-xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center">
                  {page}
                </div>
                <button
                  type="button"
                  disabled={data.length < 10}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-9 px-4 rounded-xl border border-line font-bold text-sm text-ink hover:bg-surface2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PANEL JADWAL TERDEKAT */}
        <aside className={`${KARTU} p-4 sm:p-5 min-[1300px]:sticky min-[1300px]:top-6`}>
          <h3 className="text-xs font-black uppercase tracking-widest text-muted mb-4 flex items-center gap-2">
            <FiCalendar className="text-emerald-600 dark:text-emerald-400" /> Jadwal Terdekat
          </h3>
          {ringkasan.jadwal_terdekat.length === 0 ? (
            <p className="text-sm text-muted">Tidak ada jadwal terdekat.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 min-[1300px]:grid-cols-1">
              {ringkasan.jadwal_terdekat.map((j) => {
                const tglJ = formatTgl(j.tanggal_kunjungan);
                const jamJ = rentangJam(j.jam_mulai, j.jam_selesai);
                return (
                  <li key={j.id}>
                    <button
                      type="button"
                      onClick={() => bukaEdit(j.id)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-2xl text-left hover:bg-surface2 transition-colors group"
                    >
                      <div className="w-11 shrink-0 text-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10 py-1.5">
                        <p className="text-base font-black leading-none text-emerald-700 dark:text-emerald-300">{tglJ.tgl}</p>
                        <p className="text-[9px] font-black uppercase tracking-widest text-emerald-700/70 dark:text-emerald-300/70 mt-0.5">{tglJ.bln}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-ink truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                          {j.nama_instansi || j.nama_rombongan || "-"}
                        </p>
                        <div className="flex items-center gap-3 mt-0.5 text-[11px] font-semibold text-muted">
                          {jamJ && (
                            <span className="inline-flex items-center gap-1"><FiClock size={11} /> {jamJ}</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <FiUsers size={11} /> {(j.jumlah_peserta || 0) + (j.jumlah_pendamping || 0)}
                          </span>
                        </div>
                      </div>
                      <FiChevronRight className="shrink-0 text-muted group-hover:text-emerald-500" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
};

export default LayananUsahaJenis;
