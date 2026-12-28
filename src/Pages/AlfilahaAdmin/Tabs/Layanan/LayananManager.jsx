import React from "react";
import { FiEdit, FiTrash2, FiX, FiSearch } from "react-icons/fi";

const LayananManager = ({ layanan, onAdd, onEdit, setDeleteLayananModal }) => {
  const [selectedLayanan, setSelectedLayanan] = React.useState(null);
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredLayanan = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return layanan;
    return layanan.filter((item) =>
      [item.title, item.description]
        .filter(Boolean)
        .some((v) =>
          String(v)
            .replace(/<[^>]+>/g, "")
            .toLowerCase()
            .includes(q),
        ),
    );
  }, [layanan, searchQuery]);

  return (
    <div className="bg-card rounded-[2rem] shadow-sm border border-line overflow-hidden animate-fade-in-up">
      <div className="p-5 sm:p-8 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card">
        <div>
          <h2 className="text-xl font-bold text-ink">Daftar Layanan</h2>
          <p className="text-sm text-muted mt-1">
            Kelola layanan yang ditampilkan di website Alfilaha.
          </p>
        </div>
        <button
          onClick={() => onAdd()}
          className="bg-emerald-600 hover:bg-emerald-700 text-white h-11 px-5 rounded-xl font-bold text-sm transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 whitespace-nowrap w-full sm:w-auto shrink-0"
        >
          + Tambah Layanan
        </button>
      </div>
      <div className="p-5 sm:p-8">
        <div className="mb-6 relative max-w-md">
          <FiSearch className="pointer-events-none absolute inset-y-0 left-4 my-auto text-muted w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau deskripsi layanan..."
            className="w-full pl-12 pr-10 py-3 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-3 flex items-center text-muted hover:text-red-500 transition"
            >
              <FiX className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 xl:gap-8">
          {layanan.length === 0 ? (
            <div className="col-span-full text-center py-10 text-muted font-bold">
              Belum ada layanan yang ditambahkan.
            </div>
          ) : filteredLayanan.length === 0 ? (
            <div className="col-span-full text-center py-10 text-muted font-bold">
              {`Tidak ada layanan yang cocok dengan "${searchQuery}".`}
            </div>
          ) : (
            filteredLayanan.map((item) => (
              <div
                key={`grid-${item.id}`}
                onClick={() => setSelectedLayanan(item)}
                className="bg-card border border-line rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col h-full cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden bg-surface2">
                  <img decoding="async"
                    loading="lazy"
                    src={
                      item.image
                        ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${item.image}`
                        : "/images/about-thumb.png"
                    }
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/images/about-thumb.png";
                    }}
                  />
                  <div className="absolute top-4 right-4 bg-gray-900/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm uppercase tracking-widest">
                    LAYANAN
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-bold text-xl text-ink mb-3 group-hover:text-green-600 dark:text-green-300 transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-muted text-sm mb-6 line-clamp-3 flex-1">
                    {item.description
                      ? typeof item.description === "string"
                        ? item.description.replace(/<[^>]+>/g, "")
                        : item.description
                      : "Tidak ada deskripsi yang tersedia untuk layanan ini."}
                  </p>
                  <div
                    className="flex items-center justify-between pt-4 border-t border-line mt-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => onEdit(item)}
                      className="text-green-600 dark:text-green-300 hover:text-white hover:bg-green-600 bg-green-50 dark:bg-green-500/15 p-2.5 rounded-lg transition shadow-sm text-sm font-semibold flex items-center gap-1"
                    >
                      <FiEdit className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={() =>
                        setDeleteLayananModal({
                          show: true,
                          id: item.id,
                          title: item.title,
                        })
                      }
                      className="text-red-500 hover:text-white hover:bg-red-500 bg-red-50 dark:bg-red-500/15 p-2.5 rounded-lg transition shadow-sm text-sm font-semibold flex items-center gap-1"
                    >
                      <FiTrash2 className="w-4 h-4" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* DETAIL MODAL */}
      {selectedLayanan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            onClick={() => setSelectedLayanan(null)}
          ></div>
          <div className="bg-card rounded-[2rem] w-full max-w-2xl relative z-10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up">
            <div className="p-5 sm:p-8 border-b border-line flex justify-between items-center bg-surface2">
              <div>
                <h3 className="text-2xl font-extrabold text-ink">
                  Detail Layanan
                </h3>
                <p className="text-sm text-muted font-medium mt-1">
                  {selectedLayanan.title}
                </p>
              </div>
              <button
                onClick={() => setSelectedLayanan(null)}
                className="text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 dark:bg-red-500/15 p-2.5 rounded-full transition-all relative z-10"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <div className="p-5 sm:p-8 overflow-y-auto">
              {selectedLayanan.image && (
                <div className="mb-6 rounded-2xl overflow-hidden shadow-sm border border-line h-64">
                  <img loading="lazy" decoding="async"
                    src={
                      typeof selectedLayanan.image === "string"
                        ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${selectedLayanan.image}`
                        : URL.createObjectURL(selectedLayanan.image)
                    }
                    alt={selectedLayanan.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="bg-green-50 dark:bg-green-500/15 rounded-2xl p-6 border border-green-100 dark:border-green-500/30">
                <label className="text-xs font-bold text-green-600 dark:text-green-300 uppercase tracking-wider flex items-center gap-2 mb-3">
                  Deskripsi
                </label>
                <div
                  className="text-ink font-medium leading-relaxed prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: selectedLayanan.description,
                  }}
                ></div>
              </div>
            </div>

            <div className="p-6 border-t border-line bg-surface2 flex justify-end gap-3">
              <button
                onClick={() => setSelectedLayanan(null)}
                className="px-6 py-2.5 bg-card text-ink hover:bg-surface2 border border-line font-bold rounded-xl transition-all"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setSelectedLayanan(null);
                  onEdit(selectedLayanan);
                }}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-2"
              >
                Edit Layanan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LayananManager;
