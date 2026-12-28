import { useState, useEffect } from "react";
import {
  FiCalendar,
  FiClock,
  FiCheck,
  FiSearch,
  FiFilter,
  FiMap,
  FiUsers,
  FiX,
  FiTrash2,
} from "react-icons/fi";
import ActionMenu from "../../../../Shared/ActionMenu";


// Tabel hanya muat di layar lebar (≥1280px, sidebar admin ikut makan tempat).
// Di bawahnya tampil daftar kartu. Dirender salah satu saja (bukan disembunyikan
// via CSS) karena state ⋮ ActionMenu memakai id item yang sama.
const QUERY_TABEL = "(min-width: 1280px)";
const useLayarLebar = () => {
  const [lebar, setLebar] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(QUERY_TABEL).matches
      : true,
  );
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(QUERY_TABEL);
    const ubah = () => setLebar(mq.matches);
    ubah();
    mq.addEventListener?.("change", ubah);
    return () => mq.removeEventListener?.("change", ubah);
  }, []);
  return lebar;
};

// Pill status: amber = menunggu, hijau = diterima, merah = ditolak
const gayaStatus = (status) =>
  status === "Pending"
    ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30"
    : status === "Diterima"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30";

const PILL_STATUS =
  "inline-flex items-center px-2.5 py-1 rounded-full border text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap";

const Reservasi = ({
  reservasi,
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  updateStatusReservasi,
  setRejectModal,
  setDeleteModal,
}) => {
  const [selectedReservasi, setSelectedReservasi] = useState(null);
  const [menuTerbuka, setMenuTerbuka] = useState(null);

  const layarLebar = useLayarLebar();

  const filtered = reservasi.filter((item) => {
    const matchesSearch =
      String(item.nama ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(item.whatsapp ?? "").includes(searchQuery);
    const matchesFilter =
      filterStatus === "Semua" || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const paketDari = (item) => String(item.jumlah ?? "").split(" - ")[1] || item.jumlah || "-";
  const pesertaDari = (item) => String(item.jumlah ?? "").split(" - ")[0] || "-";

  const menuItems = (item) =>
    item.status === "Pending"
      ? [
          {
            label: "Konfirmasi",
            icon: <FiCheck size={15} />,
            onClick: () => updateStatusReservasi(item.id, "Diterima"),
          },
          {
            label: "Tolak",
            icon: <FiX size={15} />,
            danger: true,
            onClick: () =>
              setRejectModal({ show: true, id: item.id, nama: item.nama }),
          },
          { type: "divider" },
          {
            label: "Hapus",
            icon: <FiTrash2 size={15} />,
            danger: true,
            onClick: () =>
              setDeleteModal({ show: true, id: item.id, nama: item.nama }),
          },
        ]
      : [
          {
            label: "Hapus",
            icon: <FiTrash2 size={15} />,
            danger: true,
            onClick: () =>
              setDeleteModal({ show: true, id: item.id, nama: item.nama }),
          },
        ];

  const menuAksi = (item) => (
    <ActionMenu
      terbuka={menuTerbuka === item.id}
      onToggle={() =>
        setMenuTerbuka((cur) => (cur === item.id ? null : item.id))
      }
      onTutup={() => setMenuTerbuka(null)}
      items={menuItems(item)}
    />
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* RINGKASAN — 3 tile ringkas, satu baris di semua ukuran */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 animate-fade-in-up">
        <div className="bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/25 border rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 bg-emerald-600 text-white dark:bg-emerald-500">
            <FiCalendar className="text-base sm:text-xl" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-muted font-semibold leading-tight">
              <span className="sm:hidden">Total</span>
              <span className="hidden sm:inline">Total Reservasi Hari Ini</span>
            </p>
            <p className="text-xl sm:text-3xl font-extrabold leading-tight tabular-nums text-emerald-800 dark:text-emerald-200">
              {reservasi.length}
            </p>
          </div>
        </div>
        <div className="bg-card border-line border rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
            <FiClock className="text-base sm:text-xl" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-muted font-semibold leading-tight">
              <span className="sm:hidden">Menunggu</span>
              <span className="hidden sm:inline">Menunggu Konfirmasi</span>
            </p>
            <p className="text-xl sm:text-3xl font-extrabold leading-tight tabular-nums text-ink">
              {reservasi.filter((r) => r.status === "Pending").length}
            </p>
          </div>
        </div>
        <div className="bg-card border-line border rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <FiCheck className="text-base sm:text-xl" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-muted font-semibold leading-tight">
              <span className="sm:hidden">Selesai</span>
              <span className="hidden sm:inline">Selesai</span>
            </p>
            <p className="text-xl sm:text-3xl font-extrabold leading-tight tabular-nums text-ink">
              {reservasi.filter((r) => r.status === "Diterima").length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-3xl shadow-sm border border-line overflow-hidden animate-fade-in-up">
        <div className="p-4 sm:p-6 border-b border-line flex flex-col min-[1280px]:flex-row min-[1280px]:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              Form Pesan Tempat
            </h2>
            <p className="text-sm text-muted mt-1 font-medium">
              Kelola daftar pelanggan yang telah melakukan reservasi dari
              website.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
            <div className="relative sm:flex-1 min-[1280px]:flex-none">
              <FiSearch className="pointer-events-none absolute inset-y-0 left-4 my-auto text-muted" />
              <input
                type="text"
                placeholder="Cari nama / kontak..."
                aria-label="Cari nama atau kontak"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-4 h-11 bg-surface2 border border-line rounded-xl text-sm font-medium text-ink placeholder:text-muted focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none w-full min-[1280px]:w-60"
              />
            </div>
            <div className="flex gap-2.5 sm:gap-3">
              <div className="relative flex-1 min-w-0 sm:flex-none">
                <FiFilter className="pointer-events-none absolute inset-y-0 left-4 my-auto text-muted" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  aria-label="Filter status"
                  className="pl-11 pr-10 h-11 bg-surface2 border border-line rounded-xl text-sm font-bold text-ink focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none appearance-none cursor-pointer w-full sm:w-auto"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Diterima">Diterima</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted text-xs">
                  ▼
                </div>
              </div>
              <div title={`${reservasi.length} reservasi`} className="h-11 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-3.5 sm:px-4 rounded-xl text-sm font-bold border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center gap-2 shrink-0">
                <FiCalendar className="w-4 h-4" />
                <span>
                  {reservasi.length}
                  <span className="hidden sm:inline"> Reservasi</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-surface2 border border-line rounded-2xl mb-4">
              <FiSearch className="w-7 h-7 text-muted" />
            </div>
            <h3 className="text-base font-bold text-ink">Belum ada reservasi</h3>
            <p className="text-sm text-muted mt-1">
              Coba sesuaikan kata kunci pencarian atau filter status Anda.
            </p>
          </div>
        ) : layarLebar ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface2 border-b border-line text-muted text-xs">
                  <th className="px-6 py-4 font-bold uppercase tracking-wider">Pemesan</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Waktu Kunjungan</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Paket & Peserta</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedReservasi(item)}
                    className="group hover:bg-surface2 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div className="font-extrabold text-ink">{item.nama}</div>
                      <div className="text-xs text-muted mt-0.5 font-medium">{item.whatsapp}</div>
                      {item.instansi && (
                        <div className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 inline-block px-2 py-0.5 rounded-md mt-2 border border-emerald-200 dark:border-emerald-500/30">
                          {item.instansi}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center text-ink font-bold text-sm">
                        <FiCalendar className="mr-2 text-emerald-600 dark:text-emerald-400" />
                        {item.tanggal.split(" ")[0]}
                      </div>
                      <div className="text-xs text-muted mt-1 font-medium ml-6">
                        Jam: {item.tanggal.split(" ")[1] || "-"}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center text-ink font-bold text-sm">
                        <FiMap className="mr-2 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        {paketDari(item)}
                      </div>
                      <div className="flex items-center text-xs text-muted mt-1 font-medium ml-6">
                        <FiUsers className="mr-1.5" />
                        {pesertaDari(item)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`${PILL_STATUS} ${gayaStatus(item.status)}`}>{item.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end">{menuAksi(item)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ul className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((item) => (
              <li
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedReservasi(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedReservasi(item);
                  }
                }}
                className="rounded-2xl border border-line bg-card hover:border-emerald-500/40 hover:bg-surface2/60 p-4 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 min-w-0"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-extrabold shrink-0">
                    {item.nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-ink leading-tight break-words">{item.nama}</p>
                    <p className="text-xs text-muted mt-0.5 font-medium truncate">{item.whatsapp}</p>
                  </div>
                  <div className="-mr-1 -mt-1 shrink-0" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    {menuAksi(item)}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className={`${PILL_STATUS} ${gayaStatus(item.status)}`}>{item.status}</span>
                  {item.instansi && (
                    <span className="text-[10px] uppercase font-bold tracking-wider text-ink bg-surface2 border border-line px-2 py-1 rounded-md">
                      {item.instansi}
                    </span>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-line grid grid-cols-2 gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Kunjungan</p>
                    <p className="mt-1 font-bold text-ink flex items-center gap-1.5">
                      <FiCalendar className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                      {item.tanggal.split(" ")[0]}
                    </p>
                    <p className="mt-0.5 text-muted flex items-center gap-1.5">
                      <FiClock className="shrink-0" /> {item.tanggal.split(" ")[1] || "-"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Paket</p>
                    <p className="mt-1 font-bold text-ink flex items-start gap-1.5">
                      <FiMap className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="break-words">{paketDari(item)}</span>
                    </p>
                    <p className="mt-0.5 text-muted flex items-center gap-1.5">
                      <FiUsers className="shrink-0" /> {pesertaDari(item)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* MODAL DETAIL RESERVASI */}
      {selectedReservasi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setSelectedReservasi(null)}
          ></div>

          <div className="bg-card rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl relative z-10 flex flex-col animate-fade-in-up">
            <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-line flex justify-between items-center gap-3 bg-card relative overflow-hidden">
              <div className="absolute right-0 top-0 w-40 h-40 bg-[#DCFCE7] dark:bg-[#12331F] rounded-full blur-3xl opacity-50 translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
              <div className="relative z-10">
                <h3 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
                  Detail Reservasi
                </h3>
                <p className="text-sm text-muted font-medium mt-1">
                  Informasi lengkap pesanan pelanggan.
                </p>
              </div>
              <button
                onClick={() => setSelectedReservasi(null)}
                className="text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 dark:bg-red-500/15 p-2.5 rounded-full transition-all relative z-10"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-8 custom-scrollbar">
              <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full bg-gradient-to-br from-[#16804B] to-[#14532D] text-white flex items-center justify-center font-bold text-2xl sm:text-3xl shadow-lg border-4 border-white dark:border-card ring-2 ring-line">
                  {selectedReservasi.nama.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xl sm:text-2xl font-bold text-ink break-words">
                    {selectedReservasi.nama}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-sm font-bold">
                    <span
                      className={`px-3 py-1 rounded-full ${selectedReservasi.status === "Diterima" ? "bg-[#DCFCE7] dark:bg-[#12331F] text-[#14532D] dark:text-[#6EE7A0]" : selectedReservasi.status === "Ditolak" ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300" : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}
                    >
                      {selectedReservasi.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F5FAF7] dark:bg-[#18211D] border border-[#E5EEE8] dark:border-[#2A3530] p-5 rounded-[20px] mb-8">
                <h5 className="text-xs font-bold text-[#16804B] dark:text-[#4ADE80] uppercase tracking-wider mb-2">
                  Paket & Peserta
                </h5>
                <div>
                  <p className="font-extrabold text-[#263238] dark:text-[#E2E8E6] text-lg">
                    {paketDari(selectedReservasi)}
                  </p>
                  <p className="text-muted text-sm font-medium mt-1 flex items-center gap-1">
                    <FiUsers /> {pesertaDari(selectedReservasi)}{" "}
                    Peserta
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Nomor WhatsApp
                    </p>
                    <p className="font-bold text-[#16804B] dark:text-[#4ADE80] text-lg">
                      {selectedReservasi.whatsapp}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Instansi / Asal Sekolah
                    </p>
                    <p className="font-bold text-ink">
                      {selectedReservasi.instansi || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Alamat Email
                    </p>
                    <p className="font-bold text-ink">
                      {selectedReservasi.email || "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Tanggal Kunjungan
                    </p>
                    <p className="font-bold text-ink flex items-center gap-2">
                      <FiCalendar className="text-[#16804B] dark:text-[#4ADE80]" />{" "}
                      {selectedReservasi.tanggal.split(" ")[0]}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Jam Kedatangan
                    </p>
                    <p className="font-bold text-ink flex items-center gap-2">
                      <FiClock className="text-[#16804B] dark:text-[#4ADE80]" />{" "}
                      {selectedReservasi.tanggal.split(" ")[1] || "-"}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">
                  Pesan Tambahan
                </p>
                <div className="bg-surface2 border border-line p-4 rounded-xl text-sm font-medium text-ink leading-relaxed">
                  {selectedReservasi.pesan || (
                    <span className="text-muted italic">
                      Tidak ada pesan tambahan.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-5 sm:px-8 py-4 sm:py-5 border-t border-line bg-surface2 flex flex-wrap justify-end gap-2 sm:gap-3">
              {selectedReservasi.status === "Pending" && (
                <>
                  <button
                    onClick={() => {
                      updateStatusReservasi(selectedReservasi.id, "Diterima");
                      setSelectedReservasi(null);
                    }}
                    className="px-5 sm:px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all duration-300 flex items-center gap-2"
                  >
                    <FiCheck /> Konfirmasi
                  </button>
                  <button
                    onClick={() => {
                      setRejectModal({
                        show: true,
                        id: selectedReservasi.id,
                        nama: selectedReservasi.nama,
                      });
                      setSelectedReservasi(null);
                    }}
                    className="px-5 sm:px-6 py-2.5 bg-card text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 border border-red-200 dark:border-red-500/30 font-bold rounded-xl transition-all duration-300 flex items-center gap-2"
                  >
                    <FiX /> Tolak
                  </button>
                </>
              )}
              <button
                onClick={() => setSelectedReservasi(null)}
                className="px-6 py-2.5 bg-card text-ink hover:bg-surface2 border border-line font-bold rounded-xl transition-all"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `,
        }}
      />
    </div>
  );
};

export default Reservasi;
