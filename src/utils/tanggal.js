// Helper tanggal untuk <input type="date"> dan perbandingan per hari.
//
// API mengirim kolom DATE sebagai UTC, mis. "2023-11-09T17:00:00.000Z" yang
// artinya 10 November WIB. Memotong string mentah (slice/split "T") memberi
// "2023-11-09", tanggal yang mundur sehari. Helper ini memakai zona waktu
// lokal browser, sama seperti tampilan tanggal di tabel.

const dua = (n) => String(n).padStart(2, "0");

/** Date → "YYYY-MM-DD" menurut zona waktu lokal. */
export const formatTanggalLokal = (d) =>
  `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;

/**
 * Nilai tanggal apa pun dari API → "YYYY-MM-DD" lokal ("" bila kosong/invalid).
 * - "2024-03-04"                  → apa adanya
 * - "2024-03-04 21:00", "...T21:00" (tanpa zona) → 10 karakter pertama
 * - "2024-03-03T17:00:00.000Z" / "+07:00" (ada zona) → dikonversi ke lokal
 */
export const keTanggalInput = (value) => {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : formatTanggalLokal(value);
  }
  const s = String(value).trim();
  const adaZona = /(Z|[+-]\d{2}:?\d{2})$/i.test(s);
  if (!adaZona) {
    const awal = s.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(awal) ? awal : "";
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? "" : formatTanggalLokal(d);
};

/** Tanggal hari ini "YYYY-MM-DD" lokal (bukan UTC seperti toISOString). */
export const hariIniLokal = () => formatTanggalLokal(new Date());
