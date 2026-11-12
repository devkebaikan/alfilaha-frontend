# 📝 Dokumentasi Garis Dekoratif Hero Section - IMPROVED VERSION

## ✨ Fitur: Garis Coretan Tangan yang Lebih Natural

Garis dekoratif bergaya coretan tangan telah ditambahkan di bawah teks **"Bertumbuh Bersama Alam"** pada hero section halaman beranda dengan desain yang lebih cantik dan organik.

---

## 🎨 Perubahan dari Versi Sebelumnya

### ❌ Versi Lama:
- Garis full width (100%)
- Terlalu lurus dan kaku
- Kurang natural

### ✅ Versi Baru (IMPROVED):
- **Garis hanya 70% dari lebar teks** (centered dengan offset 15% dari kiri dan kanan)
- **Kurva lebih organik** dengan multiple control points
- **Lebih natural** - terlihat seperti goresan tangan sungguhan
- **Tidak terlalu lurus** - ada variasi tinggi dan gelombang alami

---

## 📍 File yang Diubah

**File:** `/src/Pages/Home1/Home1.jsx`

**Baris:** Sekitar line 104-150 (section hero h1)

---

## 🎨 Cara Mengubah Warna Garis

Cari bagian `<defs><style>` dalam SVG garis, lalu ubah variabel CSS:

```jsx
<style>{`
  .hero-underline-path {
    --hero-underline: #0c7f6e;  /* ← UBAH WARNA DI SINI */
    stroke: var(--hero-underline);
    ...
  }
`}</style>
```

**Warna Default:** `#0c7f6e` (teal, sama dengan tombol "Jelajahi Alfilaha")

**Contoh Warna Alternatif:**
- Teal Terang: `#10b981` (emerald)
- Hijau Lime (sesuai teks): `#a5d15a` atau `#84cc16`
- Teal Cyan: `#14b8a6`
- Biru: `#3b82f6`
- Oranye/Amber: `#f59e0b`

---

## 🔧 Spesifikasi Teknis

### Posisi & Ukuran
```jsx
width: 70%           // Hanya 70% dari lebar teks
left: 15%            // Offset dari kiri (centered)
bottom: -0.15em      // Jarak dari bawah teks
height: 0.4em        // Tinggi area garis
```

### SVG Paths (Kurva Natural)
```jsx
// Goresan pertama (tebal) - stroke-width: 3.8
d="M 8 14 Q 25 9, 50 11 T 95 13 Q 130 15, 165 12 T 192 13"

// Goresan kedua (tipis) - stroke-width: 2.2  
d="M 12 17 Q 30 15, 55 16 T 100 18 Q 135 19, 170 16 T 195 17"
```

**Penjelasan Path:**
- `M` = Move to (titik awal)
- `Q` = Quadratic curve (kurva dengan 1 control point)
- `T` = Smooth curve continuation
- Kombinasi Q dan T menciptakan gelombang yang lebih organik

### Animasi
- **Durasi:** 0.9 detik (lebih smooth dari sebelumnya)
- **Easing:** `cubic-bezier(0.65, 0, 0.35, 1)` (custom easing lebih natural)
- **Delay goresan kedua:** 0.15 detik
- **Accessibility:** Animasi disabled jika `prefers-reduced-motion` aktif

---

## 🎨 Customization Options

### 1. Mengubah Lebar Garis

```jsx
// Di SVG container
width: 70%    // Ubah nilai ini (50%-90% recommended)
left: 15%     // Sesuaikan: (100 - width) / 2
```

**Contoh:**
- 60% width → left: 20%
- 80% width → left: 10%
- 50% width → left: 25%

### 2. Mengubah Ketebalan

```jsx
<path strokeWidth="3.8" />  // Goresan pertama (3-5 recommended)
<path strokeWidth="2.2" />  // Goresan kedua (1.5-3 recommended)
```

### 3. Mengubah Tinggi Variasi Kurva

Edit nilai Y di path untuk membuat kurva lebih/kurang bergelombang:

```jsx
// Nilai Y yang lebih bervariasi = lebih bergelombang
d="M 8 14 Q 25 9, 50 11 ..."
         ↑    ↑      ↑
      Ubah nilai Y ini (9-19 range)
```

### 4. Mengubah Posisi Vertikal

```jsx
style={{ bottom: '-0.15em' }}  // Ubah nilai ini
// Nilai negatif lebih besar = lebih jauh dari teks
```

### 5. Mengubah Kecepatan Animasi

```jsx
animation: drawUnderline 0.9s cubic-bezier(0.65, 0, 0.35, 1) forwards;
                       // ↑ Ubah durasi (detik)
```

---

## 📱 Responsivitas

Garis akan:
- ✅ **Tetap 70% dari lebar teks** di semua ukuran layar
- ✅ **Centered otomatis** dengan offset 15% kiri-kanan
- ✅ **Menyesuaikan saat teks wrap** di mobile
- ✅ **Tidak menimbulkan scroll horizontal**
- ✅ **Padding bottom mencegah overlap** dengan elemen di bawahnya

---

## 🧪 Testing

### Desktop
1. Buka http://localhost:5173
2. Perhatikan garis muncul dengan animasi "menggambar" di tengah teks
3. Garis harus:
   - Tidak sampai ujung kiri/kanan
   - Memiliki kurva natural (tidak lurus)
   - Warna teal #0c7f6e

### Mobile (< 768px)
1. Buka DevTools → Toggle device toolbar (Ctrl+Shift+M)
2. Pilih device iPhone/Android
3. Verify:
   - Garis tetap centered di bawah teks
   - Tetap 70% width meski teks wrap
   - Tidak ada horizontal scroll
   - Animasi smooth

### Accessibility
- **Screen Reader:** `aria-hidden="true"` (tidak dibaca)
- **Reduced Motion:** Animasi otomatis disabled
- **Keyboard:** Tidak mengganggu navigation

---

## 🎭 Visual Comparison

**Sebelum (Full Width):**
```
Bertumbuh Bersama Alam
~~~~~~~~~~~~~~~~~~~~~~~  ← Terlalu panjang dan lurus
```

**Sesudah (70% + Kurva Natural):**
```
Bertumbuh Bersama Alam
   ~~~~~~~~~~~~~~       ← Lebih cantik, tidak sampai ujung
```

---

## 🐛 Troubleshooting

### Garis terlalu pendek/panjang
→ Ubah `width: 70%` dan sesuaikan `left: 15%`

### Kurva terlalu lurus
→ Edit path dengan variasi Y lebih besar (lihat customization)

### Posisi tidak centered
→ Pastikan `left: (100 - width) / 2`
→ Contoh: width 70% → left 15%

### Animasi terlalu cepat/lambat
→ Ubah durasi di `animation: drawUnderline 0.9s ...`

---

## 💡 Tips Design

1. **Jangan terlalu panjang:** 60-75% width ideal untuk kesan "coretan"
2. **Variasi kurva:** Campurkan Q dan T untuk hasil organik
3. **Ketebalan kontras:** Path pertama 1.5-2x lebih tebal dari kedua
4. **Warna:** Gunakan warna yang kontras dengan background gelap
5. **Testing:** Selalu test di mobile untuk memastikan wrap dengan baik

---

## 📚 Path Design Tools

Untuk custom path lebih lanjut:
- SVG Path Editor: https://yqnn.github.io/svg-path-editor/
- SVG Path Visualizer: https://svg-path-visualizer.netlify.app/

---

**Last Updated:** November 9, 2026  
**Version:** 2.0 (Improved - Centered & Natural Curves)  
**Modified By:** Kiro AI

