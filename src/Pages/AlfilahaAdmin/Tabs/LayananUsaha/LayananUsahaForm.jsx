import { useState, useRef, useEffect, useMemo } from "react";
import { FiSave, FiArrowLeft, FiTrash2, FiPlus, FiPower, FiEyeOff } from "react-icons/fi";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { optimizeImage, validateImageFile } from "../../../../utils/cloudinary";

const API = import.meta.env.VITE_PUBLIC_API || "http://localhost:5000";

const LayananUsahaForm = ({
  initialData,
  onSave,
  onSaveAndContinue,
  onCancel,
  onToggleStatus,
  isTogglingStatus,
}) => {
  const isNew = !initialData?.id;
  const fileInputRef = useRef(null);
  const quillRef = useRef(null);

  const [formData, setFormData] = useState({
    nama: "",
    ringkasan: "",
    deskripsi: "",
    foto: null,
    harga_mulai: "",
    satuan_harga: "",
    nomor_wa: "",
    judul_blok: "",
    label_tombol: "Ajukan kunjungan",
    url_eksternal: "",
    teks_tombol_eksternal: "",
    urutan: 0,
    status: "draft",
    items: [],
    fasilitas: [],
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [newItem, setNewItem] = useState({ nama: "", keterangan: "" });
  const [newFasilitas, setNewFasilitas] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nama: initialData.nama || "",
        ringkasan: initialData.ringkasan || "",
        deskripsi: initialData.deskripsi || "",
        foto: initialData.foto || null,
        harga_mulai: initialData.harga_mulai || "",
        satuan_harga: initialData.satuan_harga || "",
        nomor_wa: initialData.nomor_wa || "",
        judul_blok: initialData.judul_blok || "",
        label_tombol: initialData.label_tombol || "Ajukan kunjungan",
        url_eksternal: initialData.url_eksternal || "",
        teks_tombol_eksternal: initialData.teks_tombol_eksternal || "",
        urutan: initialData.urutan || 0,
        status: initialData.status || "draft",
        items: initialData.items || [],
        fasilitas: initialData.fasilitas || [],
      });

      if (initialData.foto && typeof initialData.foto === "string") {
        setImagePreview(optimizeImage(initialData.foto, { w: 400 }));
      }
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEditorChange = (value) => {
    setFormData({ ...formData, deskripsi: value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const pesanError = validateImageFile(file);
    if (pesanError) {
      alert(pesanError);
      e.target.value = "";
      return;
    }
    setFormData({ ...formData, foto: file });
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setFormData({ ...formData, foto: null });
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addItem = () => {
    if (newItem.nama.trim()) {
      setFormData({
        ...formData,
        items: [...formData.items, { ...newItem, id: Date.now() }],
      });
      setNewItem({ nama: "", keterangan: "" });
    }
  };

  const removeItem = (id) => {
    setFormData({
      ...formData,
      items: formData.items.filter((item) => item.id !== id),
    });
  };

  const addFasilitas = () => {
    if (newFasilitas.trim()) {
      setFormData({
        ...formData,
        fasilitas: [
          ...formData.fasilitas,
          { teks: newFasilitas, id: Date.now() },
        ],
      });
      setNewFasilitas("");
    }
  };

  const removeFasilitas = (id) => {
    setFormData({
      ...formData,
      fasilitas: formData.fasilitas.filter((fas) => fas.id !== id),
    });
  };

  const handleSubmit = async (e, shouldContinue = false) => {
    if (e) e.preventDefault();
    setIsSaving(true);

    try {
      const data = new FormData();
      data.append("nama", formData.nama);
      data.append("ringkasan", formData.ringkasan);
      data.append("deskripsi", formData.deskripsi || "");
      data.append("harga_mulai", formData.harga_mulai || "");
      data.append("satuan_harga", formData.satuan_harga || "");
      data.append("nomor_wa", formData.nomor_wa || "");
      data.append("judul_blok", formData.judul_blok || "");
      data.append("label_tombol", formData.label_tombol || "Ajukan kunjungan");
      data.append("url_eksternal", formData.url_eksternal || "");
      data.append("teks_tombol_eksternal", formData.teks_tombol_eksternal || "");
      data.append("urutan", formData.urutan || 0);
      data.append("status", formData.status || "draft");
      data.append("slug", initialData?.slug || "");

      if (formData.foto instanceof File) {
        data.append("foto", formData.foto);
      }

      data.append("items", JSON.stringify(formData.items || []));
      data.append("fasilitas", JSON.stringify(formData.fasilitas || []));
      data.append("slug", initialData?.slug || "");

      const url = initialData?.id
        ? `${API}/api/admin/layanan-usaha/${initialData.id}`
        : `${API}/api/admin/layanan-usaha`;
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("alfilaha_admin_token")}`,
        },
        body: data,
      });

      if (res.ok) {
        const resultData = await res.json().catch(() => ({}));
        if (shouldContinue && onSaveAndContinue) {
          onSaveAndContinue(resultData);
        } else {
          onSave();
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Gagal menyimpan data.");
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Terjadi kesalahan koneksi.");
    } finally {
      setIsSaving(false);
    }
  };


  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link"],
          ["clean"],
        ],
      },
    }),
    []
  );

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "list",
    "bullet",
    "link",
  ];

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-line overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-line flex items-center justify-between bg-card sticky top-0 z-10">
        <div>
          <h2 className="text-2xl font-bold text-ink">
            {initialData?.id ? initialData?.nama : `Tambah ${initialData?.slug || "Layanan"}`}
          </h2>
          <p className="text-sm text-muted mt-1">
            {initialData?.id ? "Edit data layanan kunjungan" : "Tambah data layanan kunjungan baru"}
          </p>
        </div>
        {initialData?.id && (
          <button
            type="button"
            onClick={onToggleStatus}
            disabled={isTogglingStatus}
            className={`px-5 py-2.5 rounded-lg transition font-semibold text-sm ${
              initialData?.status === "draft"
                ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 hover:bg-green-200"
                : "bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-amber-200"
            } ${isTogglingStatus ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {initialData?.status === "draft" ? (
              <>
                <FiPower size={16} className="inline mr-2" />
                Publikasikan
              </>
            ) : (
              <>
                <FiEyeOff size={16} className="inline mr-2" />
                Tarik
              </>
            )}
          </button>
        )}
      </div>

      <div className="p-6 sm:p-8 max-h-[calc(100vh-200px)] overflow-y-auto">
        {isNew ? (
          /* 1. Form TAMBAH */
          <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6 max-w-4xl">
            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Nama <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Ringkasan <span className="text-red-500">*</span>
              </label>
              <textarea
                name="ringkasan"
                value={formData.ringkasan}
                onChange={handleChange}
                maxLength={200}
                rows={3}
                className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium resize-none"
                required
              />
              <p className="text-xs text-muted mt-1">
                {formData.ringkasan.length}/200
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Foto <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  ref={fileInputRef}
                  className="flex-1 px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  required
                />
                {imagePreview && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="px-4 py-4 bg-red-50 dark:bg-red-500/15 hover:bg-red-100 text-red-500 font-bold rounded-xl transition whitespace-nowrap"
                  >
                    Hapus
                  </button>
                )}
              </div>
              {imagePreview && (
                <div className="mt-4">
                  <p className="text-xs text-muted mb-2">Preview:</p>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-40 rounded-xl border border-line object-cover"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-ink mb-2">
                  Harga Mulai
                </label>
                <input
                  type="number"
                  name="harga_mulai"
                  value={formData.harga_mulai}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-ink mb-2">
                  Satuan Harga
                </label>
                <input
                  type="text"
                  name="satuan_harga"
                  value={formData.satuan_harga}
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  placeholder="per peserta"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Nomor WhatsApp
              </label>
              <input
                type="text"
                name="nomor_wa"
                value={formData.nomor_wa}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                placeholder="62812345678"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
              >
                <option value="dipublikasikan">Aktif</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-line">
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                disabled={isSaving}
              >
                <FiSave className="w-5 h-5" />
                {isSaving ? "Menyimpan..." : "Simpan"}
              </button>
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                disabled={isSaving}
              >
                <FiSave className="w-5 h-5" />
                Simpan & Lengkapi Detail
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          /* 2. Halaman EDIT dengan Tab */
          <Tabs className="space-y-6">
            <TabList className="flex flex-wrap gap-4 border-b border-line pb-4 mb-6">
              <Tab className="px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer bg-surface2 text-ink selected:bg-green-600 selected:text-white transition focus:outline-none">Info Dasar</Tab>
              <Tab className="px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer bg-surface2 text-ink selected:bg-green-600 selected:text-white transition focus:outline-none">Deskripsi</Tab>
              <Tab className="px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer bg-surface2 text-ink selected:bg-green-600 selected:text-white transition focus:outline-none">Paket/Items</Tab>
              <Tab className="px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer bg-surface2 text-ink selected:bg-green-600 selected:text-white transition focus:outline-none">Fasilitas</Tab>
              <Tab className="px-5 py-2.5 rounded-xl font-semibold text-sm cursor-pointer bg-surface2 text-ink selected:bg-green-600 selected:text-white transition focus:outline-none">Tombol & Link</Tab>
            </TabList>

            {/* Tab 1: Info Dasar */}
            <TabPanel>
              <div className="space-y-6 max-w-4xl">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Nama <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nama"
                    value={formData.nama}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Ringkasan <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="ringkasan"
                    value={formData.ringkasan}
                    onChange={handleChange}
                    maxLength={200}
                    rows={3}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium resize-none"
                    required
                  />
                  <p className="text-xs text-muted mt-1">{formData.ringkasan.length}/200</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">
                    Foto <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      ref={fileInputRef}
                      className="flex-1 px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    />
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={removeImage}
                        className="px-4 py-4 bg-red-50 text-red-500 font-bold rounded-xl transition"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  {imagePreview && (
                    <div className="mt-4">
                      <img src={imagePreview} alt="Preview" className="h-40 rounded-xl border border-line object-cover" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">Harga Mulai</label>
                    <input
                      type="number"
                      name="harga_mulai"
                      value={formData.harga_mulai}
                      onChange={handleChange}
                      className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-2">Satuan Harga</label>
                    <input
                      type="text"
                      name="satuan_harga"
                      value={formData.satuan_harga}
                      onChange={handleChange}
                      className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Nomor WhatsApp</label>
                  <input
                    type="text"
                    name="nomor_wa"
                    value={formData.nomor_wa}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Urutan</label>
                  <input
                    type="number"
                    name="urutan"
                    value={formData.urutan}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  />
                </div>

                <div className="pt-6 border-t border-line flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <FiSave className="w-5 h-5" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button type="button" onClick={onCancel} className="px-8 py-4 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition">
                    Kembali
                  </button>
                </div>
              </div>
            </TabPanel>

            {/* Tab 2: Deskripsi */}
            <TabPanel>
              <div className="space-y-6 max-w-4xl">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Deskripsi (Rich Text)</label>
                  <div className="bg-card rounded-xl border border-line overflow-hidden">
                    <ReactQuill
                      ref={quillRef}
                      theme="snow"
                      value={formData.deskripsi}
                      onChange={handleEditorChange}
                      modules={modules}
                      formats={formats}
                      className="h-48 mb-12"
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-line flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <FiSave className="w-5 h-5" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button type="button" onClick={onCancel} className="px-8 py-4 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition">
                    Kembali
                  </button>
                </div>
              </div>
            </TabPanel>

            {/* Tab 3: Paket/Items */}
            <TabPanel>
              <div className="space-y-6 max-w-4xl">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Judul Blok</label>
                  <input
                    type="text"
                    name="judul_blok"
                    value={formData.judul_blok}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    placeholder="Misal: Pilihan Paket Kegiatan"
                  />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-ink mb-4">Daftar Items ({formData.items.length})</h3>
                  <div className="space-y-3 mb-4">
                    {formData.items.map((item, idx) => (
                      <div key={item.id} className="flex gap-4 items-start p-4 bg-surface2 rounded-xl border border-line">
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={item.nama}
                            onChange={(e) => {
                              const updated = [...formData.items];
                              updated[idx].nama = e.target.value;
                              setFormData({ ...formData, items: updated });
                            }}
                            className="w-full px-5 py-2 rounded-lg border border-line bg-card text-ink text-sm"
                            placeholder="Nama item"
                          />
                          <input
                            type="text"
                            value={item.keterangan || ""}
                            onChange={(e) => {
                              const updated = [...formData.items];
                              updated[idx].keterangan = e.target.value;
                              setFormData({ ...formData, items: updated });
                            }}
                            className="w-full px-5 py-2 rounded-lg border border-line bg-card text-ink text-sm"
                            placeholder="Keterangan"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-5 bg-red-100 text-red-600 rounded-lg transition"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <input
                      type="text"
                      value={newItem.nama}
                      onChange={(e) => setNewItem({ ...newItem, nama: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && addItem()}
                      className="flex-1 px-5 py-3 rounded-lg border border-line bg-card text-ink text-sm"
                      placeholder="Nama item baru"
                    />
                    <button
                      type="button"
                      onClick={addItem}
                      className="px-5 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition flex items-center gap-4"
                    >
                      <FiPlus size={18} />
                      Tambah
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-line flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <FiSave className="w-5 h-5" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button type="button" onClick={onCancel} className="px-8 py-4 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition">
                    Kembali
                  </button>
                </div>
              </div>
            </TabPanel>

            {/* Tab 4: Fasilitas */}
            <TabPanel>
              <div className="space-y-6 max-w-4xl">
                <div>
                  <h3 className="text-lg font-bold text-ink mb-4">Daftar Fasilitas ({formData.fasilitas.length})</h3>
                  <div className="space-y-2 mb-4">
                    {formData.fasilitas.map((fas) => (
                      <div key={fas.id} className="flex gap-4 items-center p-5 bg-surface2 rounded-lg border border-line">
                        <span className="flex-1 text-ink text-sm">{fas.teks}</span>
                        <button
                          type="button"
                          onClick={() => removeFasilitas(fas.id)}
                          className="p-5 bg-red-100 text-red-600 rounded-lg transition"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-4">
                    <input
                      type="text"
                      value={newFasilitas}
                      onChange={(e) => setNewFasilitas(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addFasilitas()}
                      className="flex-1 px-5 py-3 rounded-lg border border-line bg-card text-ink text-sm"
                      placeholder="Fasilitas baru"
                    />
                    <button
                      type="button"
                      onClick={addFasilitas}
                      className="px-5 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition flex items-center gap-4"
                    >
                      <FiPlus size={18} />
                      Tambah
                    </button>
                  </div>
                </div>

                <div className="pt-6 border-t border-line flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <FiSave className="w-5 h-5" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button type="button" onClick={onCancel} className="px-8 py-4 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition">
                    Kembali
                  </button>
                </div>
              </div>
            </TabPanel>

            {/* Tab 5: Tombol & Link */}
            <TabPanel>
              <div className="space-y-6 max-w-4xl">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Label Tombol Pengajuan</label>
                  <input
                    type="text"
                    name="label_tombol"
                    value={formData.label_tombol}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">URL Eksternal</label>
                  <input
                    type="url"
                    name="url_eksternal"
                    value={formData.url_eksternal}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Teks Tombol Eksternal</label>
                  <input
                    type="text"
                    name="teks_tombol_eksternal"
                    value={formData.teks_tombol_eksternal}
                    onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl border border-line focus:ring-2 focus:ring-green-500 outline-none transition bg-surface2 focus:bg-card text-ink font-medium"
                  />
                </div>

                <div className="pt-6 border-t border-line flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-4 disabled:opacity-50"
                    disabled={isSaving}
                  >
                    <FiSave className="w-5 h-5" />
                    {isSaving ? "Menyimpan..." : "Simpan"}
                  </button>
                  <button type="button" onClick={onCancel} className="px-8 py-4 bg-surface2 text-ink hover:bg-line font-bold rounded-xl transition">
                    Kembali
                  </button>
                </div>
              </div>
            </TabPanel>
          </Tabs>
        )}
      </div>
    </div>
  );
};


export default LayananUsahaForm;
