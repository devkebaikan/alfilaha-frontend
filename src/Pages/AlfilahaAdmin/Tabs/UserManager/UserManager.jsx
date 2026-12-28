import { useState, useEffect } from "react";
import {
  FiCheck,
  FiX,
  FiTrash2,
  FiUserCheck,
  FiClock,
  FiSearch,
  FiPlus,
} from "react-icons/fi";
import { getAdminHeaders } from "../../../../adminAuth";
import { useNotifikasi } from "../../../../Context/NotifikasiContext";
import useMediaQuery from "../../../../utils/useMediaQuery";
import ActionMenu from "../../../../Shared/ActionMenu";

const UserManager = () => {
  const notif = useNotifikasi();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nama_lengkap: "", username: "", password: "", peran: [] });
  const [menuTerbuka, setMenuTerbuka] = useState(null);
  // Render satu layout saja (kartu < 992px, tabel ≥ 992px) agar menu ⋮ tidak terduplikasi
  const layarLebar = useMediaQuery("(min-width: 992px)");

  const fetchUsers = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/admin/users`,
        { headers: getAdminHeaders() },
      );
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Persetujuan/penolakan user hanya jadi toast — lonceng hanya untuk
  // peristiwa dari luar panel admin.
  const showNotification = (message, type) => {
    notif[type === "success" ? "success" : "error"](message);
  };

  const handleApprove = async (id) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/admin/users/${id}/approve`,
        {
          method: "PUT",
          headers: getAdminHeaders(),
        },
      );
      if (res.ok) {
        showNotification("User berhasil disetujui!", "success");
        setUsers(
          users.map((u) => (u.id === id ? { ...u, status: "approved" } : u)),
        );
        setMenuTerbuka(null);
      }
    } catch (err) {
      showNotification("Gagal menyetujui user.", "error");
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/admin/users/${id}/reject`,
        {
          method: "PUT",
          headers: getAdminHeaders(),
        },
      );
      if (res.ok) {
        showNotification("User berhasil ditolak/dihapus.", "success");
        fetchUsers();
        setMenuTerbuka(null);
      } else {
        showNotification("Gagal menolak user.", "error");
      }
    } catch (err) {
      showNotification("Gagal menolak user.", "error");
    }
  };

  const toggleFormRole = (p) => {
    setForm((prev) => {
      const has = prev.peran.includes(p);
      return {
        ...prev,
        peran: has ? prev.peran.filter((r) => r !== p) : [...prev.peran, p],
      };
    });
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/admin/users`,
        {
          method: "POST",
          headers: { ...getAdminHeaders(), "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      if (res.ok) {
        showNotification("User berhasil ditambahkan.", "success");
        setShowForm(false);
        setForm({ nama_lengkap: "", username: "", password: "", peran: [] });
        fetchUsers();
      } else {
        const data = await res.json().catch(() => ({}));
        showNotification(data.message || "Gagal menambahkan user.", "error");
      }
    } catch (err) {
      showNotification("Gagal menambahkan user.", "error");
    }
  };


  const toggleRole = async (userId, peran, active) => {
    try {
      const url = active
        ? `${import.meta.env.VITE_PUBLIC_API}/api/admin/users/${userId}/roles/${peran}`
        : `${import.meta.env.VITE_PUBLIC_API}/api/admin/users/${userId}/roles`;
      const res = await fetch(url, {
        method: active ? 'DELETE' : 'POST',
        headers: { ...getAdminHeaders(), 'Content-Type': 'application/json' },
        body: active ? null : JSON.stringify({ peran }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (e) {
      console.error(e);
    }
  };


  const filteredUsers = users.filter((u) => {
    const match = u.nama_lengkap.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase());
    if (!roleFilter) return match;
    const list = Array.isArray(u.peran_list) ? u.peran_list : [];
    return match && list.includes(roleFilter);
  });

  const PERAN = ["guru", "santri", "petugas"];

  const badgeStatusUser = (status) =>
    status === "rejected" ? (
      <span className="px-2.5 py-0.5 inline-flex items-center gap-1 text-xs font-bold rounded-full border bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/30 whitespace-nowrap">
        <FiX size={12} /> Ditolak
      </span>
    ) : status === "pending" ? (
      <span className="px-2.5 py-0.5 inline-flex items-center gap-1 text-xs font-bold rounded-full border bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30 whitespace-nowrap">
        <FiClock size={12} /> Menunggu
      </span>
    ) : (
      <span className="px-2.5 py-0.5 inline-flex items-center gap-1 text-xs font-bold rounded-full border bg-[#16804B]/10 dark:bg-[#4ADE80]/15 text-[#14532D] dark:text-[#6EE7A0] border-[#16804B]/20 dark:border-[#4ADE80]/25 whitespace-nowrap">
        <FiCheck size={12} /> Disetujui
      </span>
    );

  // Chip peran = tombol toggle (aktif: hijau, tidak aktif: netral)
  const chipPeran = (user) => (
    <div className="flex gap-1.5 flex-wrap">
      {PERAN.map((p) => {
        const has = Array.isArray(user.peran_list) && user.peran_list.includes(p);
        return (
          <button
            key={p}
            type="button"
            onClick={() => toggleRole(user.id, p, has)}
            aria-pressed={has}
            title={has ? `Cabut peran ${p}` : `Beri peran ${p}`}
            className={`h-7 px-2.5 inline-flex items-center gap-1 text-xs font-semibold capitalize rounded-lg border transition-colors ${
              has
                ? "bg-[#16804B] border-[#16804B] text-white dark:bg-[#4ADE80]/20 dark:border-[#4ADE80]/40 dark:text-[#6EE7A0]"
                : "bg-surface2 border-line text-muted hover:text-ink hover:border-[#16804B]/40"
            }`}
          >
            {has && <FiCheck size={11} />}
            {p}
          </button>
        );
      })}
    </div>
  );

  const menuUser = (user) => (
    <ActionMenu
      terbuka={menuTerbuka === user.id}
      onToggle={() => setMenuTerbuka((cur) => (cur === user.id ? null : user.id))}
      onTutup={() => setMenuTerbuka(null)}
      items={
        user.status === "pending"
          ? [
              { label: "Terima", icon: <FiCheck size={15} />, onClick: () => handleApprove(user.id) },
              { label: "Tolak", icon: <FiTrash2 size={15} />, danger: true, onClick: () => handleReject(user.id) },
            ]
          : [{ label: "Hapus", icon: <FiTrash2 size={15} />, danger: true, onClick: () => handleReject(user.id) }]
      }
    />
  );

  return (
    <div className="bg-card rounded-2xl sm:rounded-3xl shadow-sm p-4 sm:p-6 lg:p-8 border border-line min-h-[500px]">
      {/* Header: judul di atas, filter + aksi di bawahnya (melebar penuh di HP) */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">Manajemen Akun Internal</h2>
          <p className="text-sm text-muted mt-1">
            Persetujuan pendaftaran Santri, Petani, Asstaidz, dan Pengelola
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full xl:w-auto">
          <div className="relative col-span-2 sm:flex-1 xl:w-64 xl:flex-none">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <FiSearch className="text-muted" />
            </div>
            <input
              type="text"
              placeholder="Cari user..."
              aria-label="Cari user"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 pl-10 pr-4 bg-surface2 border border-line rounded-xl text-sm text-ink placeholder:text-muted outline-none focus:bg-card focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B] transition-all"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter peran"
            className="h-11 px-3 bg-surface2 border border-line rounded-xl text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B] sm:w-40"
          >
            <option value="">Semua Peran</option>
            <option value="guru">Guru</option>
            <option value="santri">Santri</option>
            <option value="petugas">Petugas</option>
          </select>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="h-11 px-5 inline-flex items-center justify-center gap-2 bg-[#16804B] hover:bg-[#14532D] text-white rounded-xl text-sm font-bold shadow-md shadow-green-900/20 transition-all active:scale-95 whitespace-nowrap"
          >
            <FiPlus size={16} /> Tambah User
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#16804B]"></div>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-16 bg-surface2 rounded-2xl border border-dashed border-line">
          <FiUserCheck className="mx-auto h-12 w-12 text-muted mb-3" />
          <p className="text-muted font-medium">Belum ada data pendaftar.</p>
        </div>
      ) : (
        <>
          {/* Kartu: HP & tablet */}
          {!layarLebar && (
          <ul className="lg:hidden rounded-2xl border border-line divide-y divide-line overflow-hidden">
            {filteredUsers.map((user) => (
              <li key={user.id} className="p-4 hover:bg-surface2 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-[#16804B]/10 dark:bg-[#4ADE80]/15 text-[#14532D] dark:text-[#6EE7A0] flex items-center justify-center font-bold">
                    {(user.nama_lengkap || user.username || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="font-bold text-ink break-words">{user.nama_lengkap}</p>
                      {badgeStatusUser(user.status)}
                    </div>
                    <p className="text-xs text-muted font-semibold mt-0.5 truncate">@{user.username}</p>
                    <div className="mt-2.5">{chipPeran(user)}</div>
                  </div>
                  <div className="shrink-0 -mr-1">{menuUser(user)}</div>
                </div>
              </li>
            ))}
          </ul>
          )}

          {/* Tabel: laptop */}
          {layarLebar && (
          <div className="hidden lg:block overflow-x-auto rounded-2xl border border-line">
            <table className="min-w-full divide-y divide-line">
              <thead className="bg-surface2">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-muted uppercase tracking-wider">Nama Lengkap</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-muted uppercase tracking-wider">Username</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-muted uppercase tracking-wider">Peran</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-muted uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-right text-xs font-bold text-muted uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-line">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-surface2 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 shrink-0 rounded-full bg-[#16804B]/10 dark:bg-[#4ADE80]/15 text-[#14532D] dark:text-[#6EE7A0] flex items-center justify-center font-bold text-sm">
                          {(user.nama_lengkap || user.username || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-ink">{user.nama_lengkap}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-ink bg-surface2 border border-line px-2 py-0.5 rounded-md text-sm font-semibold">
                        @{user.username}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">{chipPeran(user)}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">{badgeStatusUser(user.status)}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="flex justify-end">{menuUser(user)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-card p-5 sm:p-6 rounded-2xl w-full max-w-md border border-line shadow-2xl">
            <h3 className="font-bold text-lg text-ink mb-4">Tambah User</h3>
            <form onSubmit={handleAddUser} className="space-y-3">
              <input required className="w-full h-11 px-3 bg-surface2 border border-line rounded-xl text-ink placeholder:text-muted outline-none focus:bg-card focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B]" placeholder="Nama Lengkap" value={form.nama_lengkap} onChange={(e)=>setForm({...form,nama_lengkap:e.target.value})} />
              <input required className="w-full h-11 px-3 bg-surface2 border border-line rounded-xl text-ink placeholder:text-muted outline-none focus:bg-card focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B]" placeholder="Username" value={form.username} onChange={(e)=>setForm({...form,username:e.target.value})} />
              <input required type="password" className="w-full h-11 px-3 bg-surface2 border border-line rounded-xl text-ink placeholder:text-muted outline-none focus:bg-card focus:ring-2 focus:ring-[#16804B]/25 focus:border-[#16804B]" placeholder="Password awal" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} />
              <div className="flex gap-2 flex-wrap">
                {["guru","santri","petugas"].map((p)=>(
                  <label key={p} className="flex items-center gap-1.5 px-3 h-9 border border-line bg-surface2 rounded-lg text-sm text-ink capitalize cursor-pointer">
                    <input type="checkbox" checked={form.peran.includes(p)} onChange={()=>toggleFormRole(p)} /> {p}
                  </label>
                ))}
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={()=>setShowForm(false)} className="h-10 px-4 border border-line rounded-xl text-ink font-semibold hover:bg-surface2">Batal</button>
                <button type="submit" className="h-10 px-5 bg-[#16804B] hover:bg-[#14532D] text-white font-bold rounded-xl">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManager;
