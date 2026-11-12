// Helper gambar Alfilaha.
//
// - resolveImageUrl(): menormalkan nilai dari database menjadi URL siap pakai.
//   Data baru berisi nama file lokal (mis. "1786....JPG") atau "/uploads/...";
//   URL absolut (data lama, termasuk Cloudinary) dipakai apa adanya.
// - optimizeImage(): menambahkan transformasi (f_auto, q_auto, w_*, h_*, c_*)
//   hanya bila nilainya URL Cloudinary lama; gambar lokal dikembalikan apa adanya.
// - uploadImage(): unggah satu gambar ke /api/upload (field "file").
import { adminFetch } from "../adminAuth";

const API_BASE = String(
  import.meta.env?.VITE_PUBLIC_API || "http://localhost:5000",
).replace(/\/+$/, "");

const EKSTENSI_GAMBAR = /\.(jpe?g|png|webp|gif|avif|svg)$/i;

export const isAbsoluteImageUrl = (value) => {
  const src = String(value ?? "").trim();
  return /^(https?:)?\/\//i.test(src) || src.startsWith("data:") || src.startsWith("blob:");
};

export const isCloudinaryUrl = (value) =>
  /^https?:\/\/res\.cloudinary\.com\//i.test(String(value ?? "").trim());

export const TIPE_GAMBAR_DIIZINKAN = ["image/jpeg", "image/png", "image/webp"];
export const UKURAN_GAMBAR_MAKS = 10 * 1024 * 1024; // 10 MB

/**
 * Validasi file gambar sebelum diunggah/dipreview.
 * @returns {string|null} pesan kesalahan, atau null bila valid.
 */
export const validateImageFile = (file) => {
  if (!file) return "Pilih file gambar terlebih dahulu.";
  const tipe = String(file.type || "").toLowerCase();
  if (!TIPE_GAMBAR_DIIZINKAN.includes(tipe)) {
    return "Hanya file gambar JPG, PNG, atau WebP yang diperbolehkan.";
  }
  if (file.size > UKURAN_GAMBAR_MAKS) {
    return "Ukuran gambar maksimal 10 MB.";
  }
  return null;
};

/**
 * Ubah nilai gambar dari database menjadi URL absolut.
 * - URL absolut / data: / blob: dikembalikan apa adanya.
 * - "/uploads/x.jpg" atau "uploads/x.jpg" → `${API}/uploads/x.jpg`.
 * - "x.jpg" (data lama) → `${API}/uploads/x.jpg`.
 */
export const resolveImageUrl = (value) => {
  const src = String(value ?? "").trim();
  if (!src) return "";
  if (isAbsoluteImageUrl(src)) return src;

  if (src.startsWith("/")) return `${API_BASE}${src}`;
  if (/^uploads[\\/]/i.test(src)) return `${API_BASE}/${src.replace(/\\/g, "/")}`;
  if (EKSTENSI_GAMBAR.test(src) || !src.includes("/")) {
    return `${API_BASE}/uploads/${src.replace(/\\/g, "/")}`;
  }
  return `${API_BASE}/${src}`;
};

// Segmen transformasi Cloudinary, mis. "f_auto", "q_auto,w_400", "c_fill".
const TRANSFORM_PREFIX =
  /^(f_|q_|w_|h_|c_|g_|e_|dpr_|ar_|x_|y_|r_|o_|b_|bo_|co_|dn_|dl_|fl_|fn_|fps_|if_|ki_|l_|p_|pg_|so_|sp_|t_|vc_|vs_|z_)/;

const segmenTransformasi = (segment) =>
  Boolean(segment) && (segment.includes(",") || TRANSFORM_PREFIX.test(segment));

/**
 * Optimasi URL Cloudinary.
 * @param {string} url URL Cloudinary (atau nilai DB; akan di-resolve dulu).
 * @param {{w?:number,h?:number,crop?:string}} opsi
 * @returns {string}
 *
 * Catatan: URL yang sudah memiliki segmen transformasi tidak diubah lagi
 * (mencegah transformasi ganda).
 */
export const optimizeImage = (url, { w, h, crop = "fill" } = {}) => {
  const src = resolveImageUrl(url);
  if (!src || !isCloudinaryUrl(src)) return src;

  const token = "/upload/";
  const index = src.indexOf(token);
  if (index === -1) return src;

  const head = src.slice(0, index + token.length);
  const tail = src.slice(index + token.length);
  const slash = tail.indexOf("/");
  const segmenAwal = slash === -1 ? "" : tail.slice(0, slash);

  if (segmenTransformasi(segmenAwal)) return src;

  const params = ["f_auto", "q_auto"];
  if (w) params.push(`w_${Math.round(Number(w))}`);
  if (h) params.push(`h_${Math.round(Number(h))}`);
  if (w || h) params.push(`c_${crop || "fill"}`);

  return `${head}${params.join(",")}/${tail}`;
};

/**
 * Unggah satu gambar ke backend (/api/upload).
 * @param {File} file
 * @param {{folder?:string, field?:string, signal?:AbortSignal}} opsi
 * @returns {Promise<{url:string, secure_url:string, public_id:string}>}
 */
export const uploadImage = async (file, { folder = "lainnya", field = "file", signal } = {}) => {
  if (!(file instanceof File)) {
    throw new Error("File gambar tidak valid.");
  }
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
    throw new Error("Hanya file JPG, PNG, atau WebP yang diperbolehkan.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 10 MB.");
  }

  const formData = new FormData();
  formData.append(field, file);
  formData.append("folder", folder);

  const response = await adminFetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData,
    signal,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.error || data?.message || `Gagal mengunggah gambar (${response.status}).`,
    );
  }

  return {
    ...data,
    url: data?.url || data?.secure_url || "",
  };
};

export { API_BASE as IMAGE_API_BASE };
