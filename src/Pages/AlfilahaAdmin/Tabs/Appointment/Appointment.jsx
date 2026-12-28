import { useState, useEffect } from "react";
import {
  FiCalendar,
  FiClock,
  FiCheck,
  FiSearch,
  FiFilter,
  FiMail,
  FiX,
  FiTrash2,
  FiMessageSquare,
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

const Appointment = ({
  appointments,
  searchQuery,
  setSearchQuery,
  filterStatus,
  setFilterStatus,
  updateStatusAppointment,
  setDeleteModal,
}) => {
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [menuTerbuka, setMenuTerbuka] = useState(null);
  const layarLebar = useLayarLebar();

  const filtered = appointments.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterStatus === "Semua" || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const menuItems = (item) =>
    item.status === "Pending"
      ? [
          {
            label: "Terima",
            icon: <FiCheck size={15} />,
            onClick: () => updateStatusAppointment(item.id, "Diterima"),
          },
          {
            label: "Tolak",
            icon: <FiX size={15} />,
            danger: true,
            onClick: () => updateStatusAppointment(item.id, "Ditolak"),
          },
          { type: "divider" },
          {
            label: "Hapus",
            icon: <FiTrash2 size={15} />,
            danger: true,
            onClick: () =>
              setDeleteModal({ show: true, id: item.id, type: "appointment" }),
          },
        ]
      : [
          {
            label: "Hapus",
            icon: <FiTrash2 size={15} />,
            danger: true,
            onClick: () =>
              setDeleteModal({ show: true, id: item.id, type: "appointment" }),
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
              <span className="hidden sm:inline">Total Appointment</span>
            </p>
            <p className="text-xl sm:text-3xl font-extrabold leading-tight tabular-nums text-emerald-800 dark:text-emerald-200">
              {appointments.length}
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
              {appointments.filter((r) => r.status === "Pending").length}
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
              {appointments.filter((r) => r.status === "Diterima").length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card rounded-3xl shadow-sm border border-line overflow-hidden animate-fade-in-up">
        <div className="p-4 sm:p-6 border-b border-line flex flex-col min-[1280px]:flex-row min-[1280px]:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              Form Book Appointment
            </h2>
            <p className="text-sm text-muted mt-1 font-medium">
              Kelola daftar konsultasi yang telah dikirim dari website.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
            <div className="relative sm:flex-1 min-[1280px]:flex-none">
              <FiSearch className="pointer-events-none absolute inset-y-0 left-4 my-auto text-muted" />
              <input
                type="text"
                placeholder="Cari nama / email..."
                aria-label="Cari nama atau email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 pr-4 h-11 bg-surface2 border border-line rounded-xl text-sm font-medium text-ink placeholder:text-muted focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none w-full min-[1280px]:w-60"
              />
            </div>
            <div className="relative shrink-0">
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
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-surface2 border border-line rounded-2xl mb-4">
              <FiSearch className="w-7 h-7 text-muted" />
            </div>
            <h3 className="text-base font-bold text-ink">Belum ada appointment</h3>
            <p className="text-sm text-muted mt-1">
              Coba sesuaikan kata kunci pencarian atau filter status Anda.
            </p>
          </div>
        ) : layarLebar ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface2 border-b border-line text-muted text-xs">
                  <th className="px-6 py-4 font-bold uppercase tracking-wider">Klien</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Email & Kontak</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Pesan</th>
                  <th className="px-5 py-4 font-bold uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-bold uppercase tracking-wider text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedAppointment(item)}
                    className="group hover:bg-surface2 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div className="font-extrabold text-ink">{item.name}</div>
                      <div className="text-xs text-muted mt-0.5 font-medium">{item.address || "-"}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center text-ink font-bold text-sm">
                        <FiMail className="mr-2 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="break-all">{item.email}</span>
                      </div>
                      <div className="text-xs text-muted mt-1 font-medium ml-6">No: {item.number || "-"}</div>
                    </td>
                    <td className="px-5 py-4 max-w-[240px]">
                      <div className="flex items-start text-sm">
                        <FiMessageSquare className="mr-2 text-muted mt-0.5 shrink-0" />
                        <p className="text-muted truncate" title={item.message}>{item.message || "-"}</p>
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
                onClick={() => setSelectedAppointment(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedAppointment(item);
                  }
                }}
                className="rounded-2xl border border-line bg-card hover:border-emerald-500/40 hover:bg-surface2/60 p-4 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 min-w-0"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-extrabold shrink-0">
                    {(item.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-extrabold text-ink leading-tight break-words">{item.name}</p>
                    <p className="text-xs text-muted mt-0.5 font-medium truncate">{item.address || "-"}</p>
                  </div>
                  <div className="-mr-1 -mt-1 shrink-0" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    {menuAksi(item)}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-ink min-w-0">
                    <FiMail className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{item.email}</span>
                  </p>
                  <p className="text-muted pl-5">No: {item.number || "-"}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-line flex items-start justify-between gap-3">
                  <p className="text-sm text-muted line-clamp-2 flex items-start gap-1.5 min-w-0">
                    <FiMessageSquare className="mt-0.5 shrink-0" />
                    <span className="break-words">{item.message || "-"}</span>
                  </p>
                  <span className={`${PILL_STATUS} ${gayaStatus(item.status)} shrink-0`}>{item.status}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setSelectedAppointment(null)}
          ></div>
          <div className="bg-card rounded-[2rem] w-full max-w-2xl relative z-10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up">
            <div className="p-5 sm:p-8 border-b border-line flex justify-between items-center gap-3 bg-surface2">
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-ink">
                  Detail Pesan Masuk
                </h3>
                <p className="text-sm text-muted font-medium mt-1">
                  Informasi lengkap dari {selectedAppointment.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedAppointment(null)}
                className="text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 dark:bg-red-500/15 p-2.5 rounded-full transition-all relative z-10"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <div className="p-5 sm:p-8 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    Nama Lengkap
                  </label>
                  <p className="text-ink font-bold text-lg">
                    {selectedAppointment.name}
                  </p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    Nama Mitra
                  </label>
                  <p className="text-ink font-medium">
                    {selectedAppointment.nama_mitra || "-"}
                  </p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    Status
                  </label>
                  <div>
                    <span
                      className={`${PILL_STATUS} ${gayaStatus(selectedAppointment.status)}`}
                    >
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    Email
                  </label>
                  <p className="text-ink font-medium flex items-center gap-2 break-all">
                    <FiMail className="text-emerald-600 dark:text-emerald-400 shrink-0" />{" "}
                    {selectedAppointment.email}
                  </p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    No HP / WhatsApp
                  </label>
                  <p className="text-ink font-medium">
                    {selectedAppointment.number || "-"}
                  </p>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-xs font-bold text-muted uppercase tracking-wider">
                    Alamat
                  </label>
                  <p className="text-ink font-medium">
                    {selectedAppointment.address || "-"}
                  </p>
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl p-4 sm:p-6 border border-emerald-200 dark:border-emerald-500/30">
                <label className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-2 mb-3">
                  <FiMessageSquare /> Isi Pesan
                </label>
                <p className="text-ink font-medium leading-relaxed whitespace-pre-wrap">
                  {selectedAppointment.message || "-"}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 border-t border-line bg-surface2 flex flex-wrap justify-between items-center gap-3">
              <button
                onClick={() => setSelectedAppointment(null)}
                className="px-6 py-2.5 bg-card text-ink hover:bg-surface2 border border-line font-bold rounded-xl transition-all"
              >
                Tutup
              </button>
              {selectedAppointment.status === "Pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      updateStatusAppointment(
                        selectedAppointment.id,
                        "Ditolak",
                      );
                      setSelectedAppointment(null);
                    }}
                    className="px-6 py-2.5 bg-card text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-700 dark:text-red-300 border border-red-200 dark:border-red-500/30 hover:border-red-300 dark:hover:border-red-500/50 font-bold rounded-xl transition-all duration-300"
                  >
                    Tolak
                  </button>
                  <button
                    onClick={() => {
                      updateStatusAppointment(
                        selectedAppointment.id,
                        "Diterima",
                      );
                      setSelectedAppointment(null);
                    }}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-all duration-300 flex items-center gap-2"
                  >
                    Terima
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointment;
