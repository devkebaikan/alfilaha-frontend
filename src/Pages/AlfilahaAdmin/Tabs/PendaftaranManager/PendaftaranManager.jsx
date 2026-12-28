import { useState, useEffect } from "react";
import {
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiUploadCloud,
  FiUsers,
  FiFileText,
  FiSearch,
  FiClock,
  FiCheck,
  FiX,
  FiMapPin,
  FiCalendar,
  FiMessageCircle,
  FiEdit3,
  FiArrowLeft,
} from "react-icons/fi";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { adminFetch, getAdminHeaders } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import useMediaQuery from "../../../../utils/useMediaQuery";
import ActionMenu from "../../../../Shared/ActionMenu";
import { getStatusProgram } from "../../../../utils/programStatus.js";
import { keTanggalInput } from "../../../../utils/tanggal";

const PendaftaranManager = () => {
  const notif = useNotifikasi();

  const [activeTab, setActiveTab] = useState("pendaftar");
  const [menuTerbuka, setMenuTerbuka] = useState(null);
  // Render satu layout saja (kartu < 1200px, tabel ≥ 1200px) agar menu ⋮ tidak terduplikasi
  const layarLebar = useMediaQuery("(min-width: 1200px)");

  // States for Pendaftar Santri
  const [pendaftar, setPendaftar] = useState([]);
  const [loadingPendaftar, setLoadingPendaftar] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSantri, setSelectedSantri] = useState(null);

  // States for Program
  const [programs, setPrograms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    type: null,
  });

  useEffect(() => {
    if (!deleteModal.isOpen) return;
    const data = deleteModal;
    (async () => {
      const yakin = await notif.confirm({
        judul: "Konfirmasi Hapus",
        pesan: `Apakah Anda yakin ingin menghapus ${data.type === "pendaftar" ? "data santri" : "program pendaftaran"} ini? Tindakan ini tidak dapat dibatalkan.`,
        confirmText: "Hapus",
        cancelText: "Batal",
      });
      if (yakin) await handleConfirmDelete();
      else setDeleteModal({ isOpen: false, id: null, type: null });
    })();
  }, [deleteModal.isOpen]);
  const [formData, setFormData] = useState({
    judul_program: "",
    jenis: "pesantren",
    nama_program: "",
    poster: null,
    keterangan: "",
    batas_akhir: "",
    status: "aktif",
  });

  useEffect(() => {
    fetchPendaftar();
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/programs`,
      );
      if (response.ok) {
        const data = await response.json();
        setPrograms(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Gagal mengambil data program:", error);
      setPrograms([]);
    }
  };

  const fetchPendaftar = async () => {
    setLoadingPendaftar(true);
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/pendaftar_santri`,
        { headers: getAdminHeaders() },
      );
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        setPendaftar(list);
      }
    } catch (error) {
      console.error("Gagal mengambil data pendaftar:", error);
      setPendaftar([]);
    } finally {
      setLoadingPendaftar(false);
    }
  };

  const handleUpdateStatusPendaftar = async (id, newStatus) => {
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/pendaftar_santri/${id}/status`,
        {
          method: "PUT",
          headers: { ...getAdminHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        },
      );
      if (response.ok) {
        fetchPendaftar();
        const labelStatus = {
          pending: "Sedang Diproses",
          diterima: "Diterima",
          ditolak: "Ditolak",
          batal: "Batal",
        };
        notif.success(
          `Status pendaftar diubah menjadi "${labelStatus[newStatus] || newStatus}".`,
        );
      } else {
        notif.error("Gagal mengubah status pendaftar.");
      }
    } catch (error) {
      console.error("Gagal update status:", error);
      notif.error("Koneksi ke server gagal.");
    }
  };

  const handleDeletePendaftar = (id) => {
    setDeleteModal({ isOpen: true, id, type: "pendaftar" });
  };

  const handleToggleStatusProgram = async (id) => {
    const prog = programs.find((p) => p.id === id);
    if (!prog) return;
    const status = getStatusProgram(prog);
    const newStatus = prog.status === "aktif" ? "non_aktif" : "aktif";
    try {
      const response = await adminFetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/programs/${id}/status`,
        {
          method: "PUT",
          headers: { ...getAdminHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        },
      );
      if (response.ok) {
        fetchPrograms();
        if (newStatus === "aktif" && status.batasLewat) {
          notif.warning(
            "Batas akhir sudah lewat, ubah tanggal agar pendaftaran terbuka.",
          );
        } else {
          notif.success(
            `Program "${prog.nama || prog.judul}" diubah menjadi ${newStatus === "aktif" ? "aktif" : "non-aktif"}.`,
          );
        }
      } else if (response.status === 401 || response.status === 403) {
        notif.error("Sesi login sudah berakhir. Silakan login ulang.");
      } else {
        const data = await response.json().catch(() => ({}));
        notif.error(data.error || "Gagal mengubah status program.");
      }
    } catch (err) {
      console.error(err);
      notif.error("Koneksi ke server gagal.");
    }
  };

  const handleDeleteProgram = (id) => {
    setDeleteModal({ isOpen: true, id, type: "program" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;
    const { id, type } = deleteModal;

    if (type === "pendaftar") {
      try {
        const response = await adminFetch(
          `${import.meta.env.VITE_PUBLIC_API}/api/pendaftar_santri/${id}`,
          { method: "DELETE", headers: getAdminHeaders() },
        );
        if (response.ok) {
          fetchPendaftar();
          notif.success("Data pendaftar berhasil dihapus.");
        } else {
          notif.error("Gagal menghapus data pendaftar.");
        }
      } catch (error) {
        console.error("Gagal menghapus data:", error);
        notif.error("Koneksi ke server gagal.");
      }
    } else if (type === "program") {
      try {
        const response = await adminFetch(
          `${import.meta.env.VITE_PUBLIC_API}/api/programs/${id}`,
          { method: "DELETE", headers: getAdminHeaders() },
        );
        if (response.ok) {
          fetchPrograms();
          notif.success("Program berhasil dihapus.");
        } else {
          notif.error("Gagal menghapus program.");
        }
      } catch (err) {
        console.error(err);
        notif.error("Koneksi ke server gagal.");
      }
    }

    setDeleteModal({ isOpen: false, id: null, type: null });
  };

  const handleSubmitProgram = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("judul", formData.judul_program);
    fd.append("jenis", formData.jenis);
    fd.append("nama", formData.nama_program);
    fd.append("status", formData.status);

    // Pastikan format batas_akhir YYYY-MM-DD (tanggal lokal, bukan UTC)
    fd.append("batas_akhir", keTanggalInput(formData.batas_akhir));
    fd.append("keterangan", formData.keterangan);
    if (formData.poster && typeof formData.poster !== "string") {
      fd.append("poster", formData.poster);
    }

    try {
      const url = isEditing
        ? `${import.meta.env.VITE_PUBLIC_API}/api/programs/${editId}`
        : `${import.meta.env.VITE_PUBLIC_API}/api/programs`;
      const method = isEditing ? "PUT" : "POST";

      const response = await adminFetch(url, {
        method,
        headers: getAdminHeaders(),
        body: fd,
      });
      if (response.ok) {
        setIsModalOpen(false);
        setIsEditing(false);
        setEditId(null);
        setFormData({
          judul_program: "",
          jenis: "pesantren",
          nama_program: "",
          poster: null,
          keterangan: "",
          batas_akhir: "",
          status: "aktif",
        });
        fetchPrograms();
        notif.success(`Program ${isEditing ? "diperbarui" : "ditambahkan"} berhasil!`);
      } else {
        notif.error("Gagal menyimpan program.");
      }
    } catch (err) {
      console.error(err);
      notif.error("Koneksi ke server gagal.");
    }
  };

  const handleEditProgram = (prog) => {
    setIsEditing(true);
    setEditId(prog.id);
    const formattedDate = keTanggalInput(prog.batas_akhir);
    setFormData({
      judul_program: prog.judul,
      jenis: prog.jenis,
      nama_program: prog.nama,
      poster: prog.poster, // string URL atau nama file
      keterangan: prog.keterangan || "",
      batas_akhir: formattedDate,
      status: prog.status,
    });
    setIsModalOpen(true);
  };

  // Filter pendaftar based on search
  const filteredPendaftar = pendaftar.filter(
    (p) =>
      (p?.nama || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p?.no_wa || "").includes(searchQuery),
  );

  // Stats
  const totalMenunggu = pendaftar.filter(
    (p) => p?.status_pendaftaran === "Menunggu Verifikasi",
  ).length;
  const totalDiterima = pendaftar.filter(
    (p) => p?.status_pendaftaran === "Diterima",
  ).length;
  const totalDitolak = pendaftar.filter(
    (p) => p?.status_pendaftaran === "Ditolak" || p?.status_pendaftaran === "Tertolak",
  ).length;

  /* ── Tampilan bersama (kartu HP & tabel) ── */
  const labelKelamin = (p) =>
    p?.jenis_kelamin === "L"
      ? "Laki-Laki"
      : p?.jenis_kelamin === "P"
        ? "Perempuan"
        : "Tidak Disebutkan";

  const tanggalDaftar = (p) =>
    p?.created_at
      ? new Date(p.created_at).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  const avatarSantri = (p, ukuran) => (
    <div
      className={`${ukuran} shrink-0 rounded-full bg-[#16804B]/10 dark:bg-[#4ADE80]/15 text-[#14532D] dark:text-[#6EE7A0] flex items-center justify-center font-bold`}
    >
      {(p?.nama || "U").charAt(0).toUpperCase()}
    </div>
  );

  // Hijau = diterima, merah = ditolak, kuning = menunggu verifikasi
  const badgeStatus = (st, kecil = false) => {
    const diterima = st === "Diterima";
    const ditolak = st === "Ditolak" || st === "Tertolak";
    const cls = diterima
      ? "bg-[#16804B]/10 dark:bg-[#4ADE80]/15 text-[#14532D] dark:text-[#6EE7A0] border-[#16804B]/20 dark:border-[#4ADE80]/25"
      : ditolak
        ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/30"
        : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30";
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-bold border whitespace-nowrap ${
          kecil ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"
        } ${cls}`}
      >
        {diterima ? <FiCheck size={kecil ? 11 : 13} /> : ditolak ? <FiX size={kecil ? 11 : 13} /> : <FiClock size={kecil ? 11 : 13} />}
        {st}
      </span>
    );
  };

  const menuPendaftar = (p) => (
    <ActionMenu
      terbuka={menuTerbuka === `pendaftar-${p.id}`}
      onToggle={() =>
        setMenuTerbuka((cur) =>
          cur === `pendaftar-${p.id}` ? null : `pendaftar-${p.id}`,
        )
      }
      onTutup={() => setMenuTerbuka(null)}
      items={[
        {
          label: "Terima Santri",
          icon: <FiCheck size={15} />,
          onClick: () => handleUpdateStatusPendaftar(p.id, "Diterima"),
        },
        {
          label: "Menunggu Verifikasi",
          icon: <FiClock size={15} />,
          onClick: () => handleUpdateStatusPendaftar(p.id, "Menunggu Verifikasi"),
        },
        {
          label: "Tolak",
          icon: <FiX size={15} />,
          danger: true,
          onClick: () => handleUpdateStatusPendaftar(p.id, "Ditolak"),
        },
        { type: "divider" },
        {
          label: "Hapus",
          icon: <FiTrash2 size={15} />,
          danger: true,
          onClick: () => handleDeletePendaftar(p.id),
        },
      ]}
    />
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      {!isModalOpen && (
        <>
          {/* HEADER SECTION */}
          <div className="bg-gradient-to-r from-[#14532D] to-[#16804B] rounded-2xl sm:rounded-3xl p-5 sm:p-7 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
              <div className="min-w-0">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Pusat Pendaftaran
                </h2>
                <p className="text-green-100/90 font-medium text-sm sm:text-base mt-1">
                  Kelola data pendaftaran santri dan program yang tersedia.
                </p>
              </div>

              {/* Tabs / Segmented Control */}
              <div className="grid grid-cols-2 bg-black/20 p-1 rounded-2xl w-full md:w-auto shrink-0" role="tablist">
                {[
                  { id: "pendaftar", label: "Data Santri", Icon: FiUsers },
                  { id: "program", label: "Program", Icon: FiFileText },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === id}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center justify-center gap-2 h-11 px-4 sm:px-6 rounded-xl text-sm sm:text-base font-bold whitespace-nowrap transition-all duration-300 ${
                      activeTab === id
                        ? "bg-white text-[#14532D] shadow-md"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon size={17} /> {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* TAB CONTENT: PENDAFTAR */}
          {activeTab === "pendaftar" && (
            <div className="space-y-5 animate-fade-in-up">
              {/* TOOLBAR: pencarian + ringkasan status dalam satu kartu */}
              <div className="bg-card p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-sm border border-line space-y-4">
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
                    <FiSearch size={18} />
                  </span>
                  <input
                    type="text"
                    placeholder="Cari nama santri atau No. WA..."
                    aria-label="Cari nama santri atau nomor WhatsApp"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-12 pl-11 pr-4 bg-surface2 border border-line rounded-2xl focus:bg-card focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B] outline-none transition-all text-ink placeholder:text-muted font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
                  {[
                    { label: "Total Pendaftar", val: pendaftar.length, Icon: FiUsers, cls: "bg-[#16804B]/[0.07] dark:bg-[#4ADE80]/10 border-[#16804B]/20 dark:border-[#4ADE80]/20", ikon: "text-[#16804B] dark:text-[#4ADE80]" },
                    { label: "Menunggu", val: totalMenunggu, Icon: FiClock, cls: "bg-surface2 border-line", ikon: "text-amber-600 dark:text-amber-300" },
                    { label: "Diterima", val: totalDiterima, Icon: FiCheck, cls: "bg-surface2 border-line", ikon: "text-[#16804B] dark:text-[#4ADE80]" },
                    { label: "Tertolak", val: totalDitolak, Icon: FiX, cls: "bg-surface2 border-line", ikon: "text-red-600 dark:text-red-300" },
                  ].map(({ label, val, Icon, cls, ikon }) => (
                    <div key={label} className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl border min-w-0 ${cls}`}>
                      <div className={`w-9 h-9 shrink-0 rounded-xl bg-card border border-line flex items-center justify-center ${ikon}`}>
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted leading-tight">
                          {label}
                        </p>
                        <p className="text-xl font-black leading-tight text-ink tabular-nums">{val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DATA PENDAFTAR: kartu (<1200px) / tabel (≥1200px) */}
              <div className="bg-card rounded-2xl sm:rounded-3xl shadow-sm border border-line overflow-hidden">
                {loadingPendaftar ? (
                  <div className="p-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#16804B]"></div>
                    <p className="mt-2 text-muted font-medium">Memuat data pendaftar...</p>
                  </div>
                ) : filteredPendaftar.length === 0 ? (
                  <div className="p-12 sm:p-16 text-center">
                    <div className="w-16 h-16 bg-surface2 border border-line rounded-2xl flex items-center justify-center mx-auto mb-4 text-muted">
                      <FiUsers size={28} />
                    </div>
                    <p className="text-lg font-bold text-ink">Tidak ada data pendaftar</p>
                    <p className="text-muted text-sm mt-1">
                      Belum ada santri yang mendaftar atau cocok dengan pencarian.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Kartu: HP, tablet, laptop kecil */}
                    {!layarLebar && (
                    <ul className="xl:hidden divide-y divide-line">
                      {filteredPendaftar.map((p) => (
                        <li
                          key={p.id}
                          onClick={() => setSelectedSantri(p)}
                          className="p-4 sm:px-5 hover:bg-surface2 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-3">
                            {avatarSantri(p, "w-11 h-11 text-base")}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <p className="font-bold text-ink leading-tight break-words">
                                  {p?.nama || "Tanpa Nama"}
                                </p>
                                {badgeStatus(p.status_pendaftaran, true)}
                              </div>
                              <p className="text-xs text-muted mt-0.5">{labelKelamin(p)}</p>
                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
                                <span className="font-semibold text-ink">{p?.no_wa || "-"}</span>
                                <span className="inline-flex items-center gap-1 min-w-0">
                                  <FiMapPin className="shrink-0" size={12} />
                                  <span className="truncate max-w-[140px]">{p?.tempat_lahir || "-"}</span>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <FiCalendar size={12} /> {tanggalDaftar(p)}
                                </span>
                              </div>
                              {p.program_judul && (
                                <p
                                  className="mt-2 inline-block max-w-full truncate text-[11px] font-bold text-[#16804B] dark:text-[#4ADE80] bg-[#16804B]/[0.08] dark:bg-[#4ADE80]/10 px-2 py-0.5 rounded-md"
                                  title={p.program_judul}
                                >
                                  {p.program_judul}
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 -mr-1" onClick={(e) => e.stopPropagation()}>
                              {menuPendaftar(p)}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                    )}

                    {/* Tabel: layar lebar */}
                    {layarLebar && (
                    <div className="hidden xl:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-surface2 text-muted text-xs uppercase tracking-wider border-b border-line">
                            <th className="py-4 px-6 font-bold w-[30%]">Profil Santri</th>
                            <th className="py-4 px-6 font-bold">Kontak & Asal</th>
                            <th className="py-4 px-6 font-bold">Tanggal Daftar</th>
                            <th className="py-4 px-6 font-bold">Status Verifikasi</th>
                            <th className="py-4 px-6 font-bold text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                          {filteredPendaftar.map((p) => (
                            <tr
                              key={p.id}
                              onClick={() => setSelectedSantri(p)}
                              className="group hover:bg-surface2 transition-colors cursor-pointer"
                            >
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-4">
                                  {avatarSantri(p, "w-11 h-11 text-base")}
                                  <div className="min-w-0">
                                    <div className="font-bold text-ink text-[15px] truncate">
                                      {p?.nama || "Tanpa Nama"}
                                    </div>
                                    <div className="text-xs font-medium text-muted mt-0.5">{labelKelamin(p)}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-6 whitespace-nowrap">
                                <div className="font-bold text-ink text-sm">{p?.no_wa || "-"}</div>
                                <div className="text-xs text-muted mt-1 flex items-center gap-1">
                                  <FiMapPin className="shrink-0" />
                                  <span className="truncate max-w-[150px]">{p?.tempat_lahir || "-"}</span>
                                </div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface2 border border-line rounded-lg text-xs font-bold text-muted whitespace-nowrap">
                                  <FiCalendar /> {tanggalDaftar(p)}
                                </div>
                                {p.program_judul && (
                                  <div
                                    className="mt-2 text-[11px] font-bold text-[#16804B] dark:text-[#4ADE80] bg-[#16804B]/[0.08] dark:bg-[#4ADE80]/10 px-2 py-0.5 rounded-md w-max truncate max-w-[170px]"
                                    title={p.program_judul}
                                  >
                                    {p.program_judul}
                                  </div>
                                )}
                              </td>
                              <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                                {badgeStatus(p.status_pendaftaran)}
                              </td>
                              <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                                <div className="flex justify-center">{menuPendaftar(p)}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    )}
                  </>
                )}

                <div className="px-5 sm:px-6 py-3.5 border-t border-line bg-surface2 text-sm text-muted">
                  Menampilkan {filteredPendaftar.length} pendaftar
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: PROGRAM */}
          {activeTab === "program" && (
            <div className="animate-fade-in-up space-y-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <h3 className="text-lg sm:text-xl font-bold text-ink">
                  Daftar Program Publik
                </h3>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditId(null);
                    setFormData({
                      judul_program: "",
                      jenis: "pesantren",
                      nama_program: "",
                      poster: null,
                      keterangan: "",
                      batas_akhir: "",
                      status: "aktif",
                    });
                    setIsModalOpen(true);
                  }}
                  className="bg-[#16804B] hover:bg-[#14532D] text-white h-11 px-5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-green-900/20 hover:-translate-y-0.5"
                >
                  <FiPlus size={19} /> Buat Program Baru
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-6">
                {programs.map((prog) => {
                  const status = getStatusProgram(prog);
                  return (
                  <div
                    key={prog.id}
                    className="bg-card rounded-2xl sm:rounded-3xl shadow-sm border border-line overflow-hidden group hover:shadow-lg transition-all duration-300"
                  >
                    <div className="h-32 bg-surface2 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                      {/* Dynamic Image for poster */}
                      <img loading="lazy" decoding="async"
                        src={
                          prog.poster
                            ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${prog.poster}`
                            : "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
                        }
                        alt="Poster"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 z-20">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${prog.jenis === "pesantren" ? "bg-[#DCFCE7] dark:bg-[#12331F] text-[#14532D] dark:text-[#6EE7A0]" : "bg-white/90 dark:bg-black/50 text-ink dark:text-white"}`}
                        >
                          {prog.jenis === "pesantren" ? "Pesantren" : "Event"}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 z-20 right-4">
                        <h4 className="font-bold text-white text-lg leading-tight line-clamp-1">
                          {prog.judul}
                        </h4>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <p className="text-sm font-bold text-muted mb-4">
                        {prog?.nama}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted mb-5 bg-surface2 p-3 rounded-xl border border-line">
                        <FiCalendar className="text-[#16804B] dark:text-[#4ADE80]" />
                        <span className="font-medium">Batas Akhir:</span>
                        <span className="font-bold text-ink">
                          {prog?.batas_akhir
                            ? new Date(prog.batas_akhir).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "-"}
                        </span>
                        {status.batasLewat && (
                          <span
                            title="Tanggal batas akhir pendaftaran sudah berlalu"
                            className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300"
                          >
                            Batas lewat
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-line">
                        <div className="flex items-center gap-3">
                          <label
                            className="relative inline-flex items-center cursor-pointer hover:opacity-80 transition-opacity"
                            title={
                              status.batasLewat
                                ? "Pendaftaran ditutup otomatis karena batas akhir sudah lewat"
                                : undefined
                            }
                          >
                            <input
                              type="checkbox"
                              className="sr-only peer"
                              checked={status.terbuka}
                              onChange={() =>
                                handleToggleStatusProgram(prog.id)
                              }
                            />
                            <div className="w-12 h-6 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-card after:border-line after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#16804B]"></div>
                          </label>
                          <span
                            className={`text-sm font-bold ${status.terbuka ? "text-[#16804B] dark:text-[#4ADE80]" : "text-muted"}`}
                          >
                            {status.label === "Non-Aktif"
                              ? status.label
                              : `Status: ${status.label}`}
                          </span>
                        </div>

                        <ActionMenu
                          terbuka={menuTerbuka === `program-${prog.id}`}
                          onToggle={() =>
                            setMenuTerbuka((cur) =>
                              cur === `program-${prog.id}`
                                ? null
                                : `program-${prog.id}`,
                            )
                          }
                          onTutup={() => setMenuTerbuka(null)}
                          items={[
                            {
                              label: "Edit",
                              icon: <FiEdit3 size={15} />,
                              onClick: () => handleEditProgram(prog),
                            },
                            { type: "divider" },
                            {
                              label: "Hapus",
                              icon: <FiTrash2 size={15} />,
                              danger: true,
                              onClick: () => handleDeleteProgram(prog.id),
                            },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* INLINE FORM CREATE PROGRAM */}
      {isModalOpen && (
        <div className="bg-card rounded-[2rem] shadow-sm border border-line overflow-hidden animate-fade-in-up">
          <div className="p-8 border-b border-line flex items-center gap-4 bg-card">
            <button
              onClick={() => setIsModalOpen(false)}
              className="p-2 bg-surface2 hover:bg-surface2 text-muted rounded-xl transition"
            >
              <FiArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-2xl font-extrabold text-ink tracking-tight">
                {isEditing
                  ? "Edit Program Pendaftaran"
                  : "Buat Program Pendaftaran"}
              </h3>
              <p className="text-sm text-muted font-medium mt-1">
                {isEditing
                  ? "Perbarui informasi program."
                  : "Publikasikan program baru ke halaman pendaftaran publik."}
              </p>
            </div>
          </div>

          {/* Modal Body */}
          <div className="overflow-y-auto p-8 custom-scrollbar">
            <form
              id="programForm"
              onSubmit={handleSubmitProgram}
              className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8"
            >
              {/* KOLOM KIRI */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Judul Pendaftaran Utama{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.judul_program}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        judul_program: e.target.value,
                      })
                    }
                    placeholder="Misal: Pendaftaran Santri Baru 2026"
                    className="w-full min-h-[48px] px-4 rounded-2xl border border-line focus:ring-2 focus:ring-[#16804B] focus:border-[#16804B] outline-none bg-surface2 focus:bg-card transition-all text-ink font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Nama Program Spesifik{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama_program}
                    onChange={(e) =>
                      setFormData({ ...formData, nama_program: e.target.value })
                    }
                    placeholder="Misal: Kelas Tahfidz Intensif"
                    className="w-full min-h-[48px] px-4 rounded-2xl border border-line focus:ring-2 focus:ring-[#16804B] focus:border-[#16804B] outline-none bg-surface2 focus:bg-card transition-all text-ink font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">
                      Jenis <span className="text-red-500">*</span>
                    </label>
                    <div className="flex bg-surface2 p-1.5 rounded-2xl border border-line">
                      <label
                        className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-bold transition-all ${formData.jenis === "pesantren" ? "bg-card shadow-sm text-[#14532D] dark:text-[#6EE7A0]" : "text-muted"}`}
                      >
                        <input
                          type="radio"
                          name="jenis"
                          value="pesantren"
                          className="hidden"
                          onChange={(e) =>
                            setFormData({ ...formData, jenis: e.target.value })
                          }
                          checked={formData.jenis === "pesantren"}
                        />
                        Pesantren
                      </label>
                      <label
                        className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-bold transition-all ${formData.jenis === "event" ? "bg-card shadow-sm text-purple-700 dark:text-purple-300" : "text-muted"}`}
                      >
                        <input
                          type="radio"
                          name="jenis"
                          value="event"
                          className="hidden"
                          onChange={(e) =>
                            setFormData({ ...formData, jenis: e.target.value })
                          }
                          checked={formData.jenis === "event"}
                        />
                        Event
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">
                      Batas Akhir <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.batas_akhir}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          batas_akhir: e.target.value,
                        })
                      }
                      className="w-full min-h-[48px] px-4 rounded-2xl border border-line focus:ring-2 focus:ring-[#16804B] focus:border-[#16804B] outline-none bg-surface2 focus:bg-card transition-all text-ink font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN */}
              <div className="space-y-6 flex flex-col">
                <div className="flex-1 flex flex-col">
                  <label className="block text-sm font-bold text-ink mb-2">
                    Poster Program
                  </label>
                  <label className="flex-1 border-2 border-dashed border-line rounded-[24px] flex flex-col items-center justify-center text-center bg-surface2 hover:bg-[#F5FAF7] dark:hover:bg-[#1E2A25] dark:bg-[#18211D] hover:border-[#16804B] transition-colors cursor-pointer group min-h-[160px]">
                    <div className="w-14 h-14 bg-card rounded-full flex items-center justify-center text-[#16804B] dark:text-[#4ADE80] shadow-sm mb-3 group-hover:scale-110 transition-transform">
                      <FiUploadCloud size={24} />
                    </div>
                    <p className="text-ink font-bold mb-1 text-sm">
                      {formData.poster
                        ? typeof formData.poster === "string"
                          ? formData.poster
                          : formData.poster.name
                        : "Upload Poster"}
                    </p>
                    <p className="text-muted text-xs">
                      Rekomendasi 16:9 (Max. 2MB)
                    </p>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) =>
                        setFormData({ ...formData, poster: e.target.files[0] })
                      }
                    />
                  </label>
                </div>

                {/* TOGGLE STATUS */}
                <div className="bg-[#F5FAF7] dark:bg-[#18211D] p-5 rounded-[20px] border border-[#E5EEE8] dark:border-[#2A3530] flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-[#14532D] dark:text-[#6EE7A0] text-sm">
                      Status Publikasi
                    </h4>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      Langsung buka pendaftaran?
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={formData.status === "aktif"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          status: e.target.checked ? "aktif" : "non_aktif",
                        })
                      }
                    />
                    <div className="w-14 h-8 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-card after:border-line after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#16804B]"></div>
                  </label>
                </div>
              </div>

              {/* FULL WIDTH */}
              <div className="lg:col-span-2">
                <label className="block text-sm font-bold text-ink mb-2">
                  Informasi Tambahan / Syarat Ketentuan
                </label>
                <div className="bg-card rounded-[20px] border border-line overflow-hidden focus-within:ring-2 focus-within:ring-[#16804B] focus-within:border-[#16804B] transition-all">
                  <ReactQuill
                    theme="snow"
                    value={formData.keterangan}
                    onChange={(val) =>
                      setFormData({ ...formData, keterangan: val })
                    }
                    className="h-40 border-none"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Form Footer */}
          <div className="pt-10 border-t border-line flex items-center gap-4 mt-8">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-4 bg-surface2 dark:bg-white/[0.06] hover:bg-gray-200 dark:hover:bg-white/[0.07] text-ink font-bold rounded-xl transition"
            >
              Batal
            </button>
            <button
              form="programForm"
              type="submit"
              className="px-8 py-4 bg-[#16804B] hover:bg-[#14532D] text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <FiCheckCircle size={20} />{" "}
              {isEditing ? "Simpan Perubahan" : "Publish Program"}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DETAIL SANTRI */}
      {selectedSantri && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setSelectedSantri(null)}
          ></div>

          <div className="bg-card rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl relative z-10 flex flex-col animate-fade-in-up">
            <div className="px-8 py-6 border-b border-line flex justify-between items-center bg-card relative overflow-hidden">
              <div className="absolute right-0 top-0 w-40 h-40 bg-[#DCFCE7] dark:bg-[#12331F] rounded-full blur-3xl opacity-50 translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
              <div className="relative z-10">
                <h3 className="text-2xl font-extrabold text-ink tracking-tight">
                  Detail Pendaftar
                </h3>
                <p className="text-sm text-muted font-medium mt-1">
                  Informasi lengkap calon santri.
                </p>
              </div>
              <button
                onClick={() => setSelectedSantri(null)}
                className="text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 dark:bg-red-500/15 p-2.5 rounded-full transition-all relative z-10"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="overflow-y-auto p-8 custom-scrollbar">
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#16804B] to-[#14532D] text-white flex items-center justify-center font-bold text-3xl shadow-lg border-4 border-white ring-2 ring-line">
                  {(selectedSantri?.nama || "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-[#263238] dark:text-[#E2E8E6]">
                    {selectedSantri?.nama || "Tanpa Nama"}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-sm font-bold">
                    <span
                      className={`px-3 py-1 rounded-full ${selectedSantri?.status_pendaftaran === "Diterima" ? "bg-[#DCFCE7] dark:bg-[#12331F] text-[#14532D] dark:text-[#6EE7A0]" : selectedSantri?.status_pendaftaran === "Ditolak" || selectedSantri?.status_pendaftaran === "Tertolak" ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300" : "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300"}`}
                    >
                      {selectedSantri?.status_pendaftaran === "Ditolak" || selectedSantri?.status_pendaftaran === "Tertolak"
                        ? "Ditolak"
                        : selectedSantri?.status_pendaftaran || "Menunggu"}
                    </span>
                    <span className="text-muted flex items-center gap-1">
                      <FiCalendar />{" "}
                      {selectedSantri?.created_at
                        ? new Date(
                            selectedSantri.created_at,
                          ).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "-"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F5FAF7] dark:bg-[#18211D] border border-[#E5EEE8] dark:border-[#2A3530] p-5 rounded-[20px] mb-8">
                <h5 className="text-xs font-bold text-[#16804B] dark:text-[#4ADE80] uppercase tracking-wider mb-2">
                  Program Pilihan
                </h5>
                {selectedSantri.program_judul ? (
                  <div>
                    <p className="font-extrabold text-[#263238] dark:text-[#E2E8E6] text-lg">
                      {selectedSantri.program_judul}
                    </p>
                    <p className="text-muted text-sm font-medium">
                      {selectedSantri.program_nama}
                    </p>
                  </div>
                ) : (
                  <p className="text-muted text-sm italic font-medium">
                    Belum terhubung ke program spesifik (Data Lama)
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Tempat, Tanggal Lahir
                    </p>
                    <p className="font-bold text-ink">
                      {selectedSantri?.tempat_lahir || "-"},{" "}
                      {selectedSantri?.tanggal_lahir
                        ? new Date(
                            selectedSantri.tanggal_lahir,
                          ).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Jenis Kelamin
                    </p>
                    <p className="font-bold text-ink">
                      {selectedSantri?.jenis_kelamin === "L"
                        ? "Laki-Laki"
                        : selectedSantri?.jenis_kelamin === "P"
                          ? "Perempuan"
                          : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Username Akun
                    </p>
                    <p className="font-bold text-ink">
                      {selectedSantri?.username || "-"}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Nomor WhatsApp
                    </p>
                    <p className="font-bold text-[#16804B] dark:text-[#4ADE80] flex items-center gap-2">
                      <FiMessageCircle /> {selectedSantri?.no_wa || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Alamat Email
                    </p>
                    <p className="font-bold text-ink">
                      {selectedSantri?.email || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Alamat Lengkap
                    </p>
                    <p className="font-bold text-ink leading-relaxed">
                      {selectedSantri?.alamat || "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-8 py-5 border-t border-line bg-surface2 flex justify-end">
              <button
                onClick={() => setSelectedSantri(null)}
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
        .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid #e5e7eb !important; background: #f8fafc; }
        .ql-container.ql-snow { border: none !important; }
      `,
        }}
      />

    </div>
  );
};

export default PendaftaranManager;
