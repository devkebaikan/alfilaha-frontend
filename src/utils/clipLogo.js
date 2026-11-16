/**
 * Kliping logo mitra: buang bg putih/off-white + crop tepi kosong,
 * menghasilkan PNG transparan yang fokus ke logo saja.
 *
 * Alur:
 *  1. Tampilkan <img> crossorigin (agar canvas tidak ter-cors).
 *  2. Tarik pixel data, deteksi bounding box non-bg.
 *  3. Buang px dgn jarak ke bg di bawah fuzz (fuzz besar = aggressive).
 *  4. Crop ke bbox, export PNG.
 *
 * @param {string} src URL gambar (wajib CORS aman)
 * @param {object} opts
 * @param {number} [opts.fuzz=40] Jarak warna ke bg yang dianggap bg (0-100).
 * @param {number} [opts.maxSize=512] Sisi panjang maksimal output (px).
 * @returns {Promise<string|null>} dataURL PNG transparan, atau null bila gagal.
 */
export const clipLogo = async (src, opts = {}) => {
  const { fuzz = 40, maxSize = 512 } = opts;

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal memuat gambar"));
      el.src = src;
    });

    if (!img.naturalWidth || !img.naturalHeight) {
      return null;
    }

    // Skala ke sisi panjang ≤ maxSize agar cepat di canvas kecil.
    const scale = Math.min(
      1,
      maxSize / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);

    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    // Ambil sampel 4 sudut + tengah sebagai referensi bg.
    const sampleAt = (x, y) => {
      const i = (y * w + x) * 4;
      return [data[i], data[i + 1], data[i + 2]];
    };
    const samples = [
      sampleAt(0, 0),
      sampleAt(w - 1, 0),
      sampleAt(0, h - 1),
      sampleAt(w - 1, h - 1),
      sampleAt(w >> 1, h >> 1),
    ];
    const mean = [0, 1, 2].map(
      (ch) => samples.reduce((s, p) => s + p[ch], 0) / samples.length,
    );
    const fuzzTol = (fuzz / 100) * 255;

    // Fasa 1: buang bg (px yang mirip bg) + deteksi bbox logo.
    let minX = w,
      minY = h,
      maxX = 0,
      maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const dr = data[i] - mean[0];
        const dg = data[i + 1] - mean[1];
        const db = data[i + 2] - mean[2];
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (dist < fuzzTol) {
          // bg → transparan
          data[i + 3] = 0;
        } else {
          // non-bg → perbarui bbox
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    // bbox kosong → semua px dianggap bg (gambar polos) → gagal.
    if (minX > maxX || minY > maxY) {
      return null;
    }

    const outW = maxX - minX + 1;
    const outH = maxY - minY + 1;

    const out = document.createElement("canvas");
    out.width = outW;
    out.height = outH;
    const outCtx = out.getContext("2d");
    outCtx.putImageData(imageData, 0, 0);

    // Crop ke bbox (region di luar bbox sudah transparan).
    const crop = document.createElement("canvas");
    crop.width = outW;
    crop.height = outH;
    crop.getContext("2d").drawImage(
      out,
      minX,
      minY,
      outW,
      outH,
      0,
      0,
      outW,
      outH,
    );

    return crop.toDataURL("image/png");
  } catch (err) {
    console.error("clipLogo gagal:", err);
    return null;
  }
};
