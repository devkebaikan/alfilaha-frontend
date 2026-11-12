# Fitur Dashboard Admin Donasi - Dokumentasi Implementasi

## 📋 Overview

Fitur dashboard admin donasi lengkap untuk website Alfilaha dengan integrasi backend Express, database MySQL, dan frontend React. Fitur ini memungkinkan admin mengelola program donasi yang ditampilkan di halaman publik `/donation_inner`.

---

## 🗂️ File yang Dibuat/Diubah

### 1. **Database Migration**
```
migrations/003_donasi.sql
```
- Membuat tabel `donasi` dengan struktur lengkap
- Includes sample data untuk testing
- Idempoten (aman dijalankan berulang kali)

### 2. **Backend (Express)**
```
server-update.cjs
```
**Perubahan:**
- ✅ Import `cloudinary` package
- ✅ Konfigurasi Cloudinary dengan environment variables
- ✅ Helper functions: `uploadToCloudinary()` dan `deleteFromCloudinary()`
- ✅ Modifikasi endpoint `/api/upload` untuk upload ke Cloudinary
- ✅ Endpoint `GET /api/donasi` (publik & admin)
- ✅ Endpoint `GET /api/donasi/:id`
- ✅ Endpoint `POST /api/donasi` (admin only, multi-file upload)
- ✅ Endpoint `PUT /api/donasi/:id` (admin only)
- ✅ Endpoint `DELETE /api/donasi/:id` (admin only)

### 3. **Frontend Utils**
```
src/utils/currency.js (new)
```
**Functions:**
- `formatCurrency(amount, currency)` - Format angka ke format mata uang
- `calculatePercent(current, target)` - Hitung persentase progress donasi
- `formatCompactNumber(amount)` - Format angka singkat (1K, 1M)

### 4. **Frontend Dashboard Admin**
```
src/Pages/AlfilahaAdmin/Tabs/Donasi/DonasiManager.jsx (new)
src/Pages/AlfilahaAdmin/Tabs/Donasi/DonasiForm.jsx (new)
src/Pages/AlfilahaAdmin/AlfilahaAdmin.jsx (modified)
```

**DonasiManager.jsx:**
- Tabel donasi dengan thumbnail, progress bar, status
- Search dan filter status (Aktif/Nonaktif)
- CRUD operations (Create, Read, Update, Delete)
- Loading dan error states
- Responsive design (mobile, tablet, desktop)
- Dark mode support

**DonasiForm.jsx:**
- Form tambah/edit donasi
- Upload gambar utama & logo mitra dengan preview
- Validasi client-side (judul, target, link wajib)
- Validasi terkumpul tidak melebihi target
- Multi-currency support (IDR, USD, EUR, MYR)
- Status publikasi (Aktif/Nonaktif)

**AlfilahaAdmin.jsx:**
- ✅ Import `FiHeart` icon untuk menu donasi
- ✅ Lazy load `DonasiManager` component
- ✅ Tambah menu "Donasi" di sidebar (dengan icon heart)
- ✅ Routing untuk `activeTab === "donasi"`
- ✅ Tambah "Manajemen Donasi" di title breadcrumb
- ✅ Update `NAMA_TAB` dan `MENU_SECTIONS`

### 5. **Frontend Halaman Publik**
```
src/Pages/InnerPage/DonationInner/DonationInner.jsx (modified)
```
**Perubahan:**
- ✅ Remove data statis `DonationData`
- ✅ Fetch data dari API `/api/donasi?status=aktif`
- ✅ Loading state dengan spinner
- ✅ Error state dengan tombol retry
- ✅ Empty state informatif (icon + message + CTA button)
- ✅ Dynamic data mapping dengan `formatCurrency()` dan `calculatePercent()`
- ✅ Gunakan `import.meta.env.VITE_PUBLIC_API`

### 6. **Environment & Dependencies**
```
.env (modified)
package.json (modified)
```

**.env:**
```bash
CLOUDINARY_CLOUD_NAME=wmywxouj
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

**package.json:**
- ✅ Added `cloudinary: ^2.5.1` dependency

---

## 🚀 Cara Menjalankan

### Step 1: Install Dependencies
```bash
cd /home/fauzan/alfilaha-react
npm install
```

### Step 2: Setup Environment Variables
Edit file `.env` dan isi dengan Cloudinary credentials yang valid:
```bash
VITE_PUBLIC_API=http://localhost:5000
JWT_SECRET=rahasia_negara_jangan_disebar_123

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=wmywxouj
CLOUDINARY_API_KEY=<your_actual_api_key>
CLOUDINARY_API_SECRET=<your_actual_api_secret>
```

> **Catatan:** Untuk mendapatkan Cloudinary API key & secret:
> 1. Login ke [Cloudinary Dashboard](https://cloudinary.com/console)
> 2. Copy **API Key** dan **API Secret** dari dashboard
> 3. Paste ke file `.env`

### Step 3: Run Database Migration
**Di server produksi** (tim lain yang menjalankan):
```bash
mysql -u root -p db_alfilaha < migrations/003_donasi.sql
```

**Atau via MySQL client:**
```sql
USE db_alfilaha;
SOURCE migrations/003_donasi.sql;
```

**Verifikasi tabel berhasil dibuat:**
```sql
SHOW TABLES LIKE 'donasi';
DESCRIBE donasi;
SELECT COUNT(*) FROM donasi;
```

### Step 4: Start Backend
```bash
npm run backend
```

Backend akan berjalan di `http://localhost:5000`

### Step 5: Start Frontend Development
```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

### Step 6: Build untuk Production
```bash
npm run build
```

Build output akan tersimpan di folder `dist/`

---

## 🧪 Testing

### 1. Test Backend API dengan cURL

**Get all donasi (public):**
```bash
curl http://localhost:5000/api/donasi
```

**Get all donasi (admin):**
```bash
curl -H "Authorization: Bearer <admin_token>" http://localhost:5000/api/donasi
```

**Get single donasi:**
```bash
curl http://localhost:5000/api/donasi/1
```

**Create donasi (admin):**
```bash
curl -X POST http://localhost:5000/api/donasi \
  -H "Authorization: Bearer <admin_token>" \
  -F "judul=Test Donasi" \
  -F "deskripsi=Deskripsi test" \
  -F "mitra_nama=Yayasan Test" \
  -F "terkumpul=5000000" \
  -F "target=10000000" \
  -F "mata_uang=IDR" \
  -F "link_donasi=https://example.com" \
  -F "status=aktif" \
  -F "gambar=@/path/to/image.jpg" \
  -F "mitra_logo=@/path/to/logo.png"
```

### 2. Test Frontend

**Halaman Publik:**
1. Buka `http://localhost:5173/donation_inner`
2. Verifikasi data donasi muncul dari database
3. Test empty state (disable semua donasi via admin)
4. Test loading state (network throttling di DevTools)
5. Test error state (matikan backend)

**Dashboard Admin:**
1. Login ke admin: `http://localhost:5173/admin`
2. Klik menu "Donasi" di sidebar
3. Test search donasi (by judul atau mitra)
4. Test filter status (Aktif/Nonaktif)
5. Test tambah donasi baru:
   - Upload gambar & logo
   - Isi semua field wajib
   - Validasi terkumpul tidak melebihi target
   - Submit dan verify data tersimpan
6. Test edit donasi:
   - Klik edit, form terisi data lama
   - Ganti gambar (verify gambar lama terhapus dari Cloudinary)
   - Submit dan verify data terupdate
7. Test delete donasi:
   - Klik delete, muncul konfirmasi
   - Confirm delete
   - Verify gambar terhapus dari Cloudinary
8. Test responsive (resize browser: mobile, tablet, desktop)
9. Test dark mode (toggle theme di sidebar)

---

## 📊 Database Schema

```sql
CREATE TABLE IF NOT EXISTS donasi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  deskripsi TEXT,
  gambar_url VARCHAR(500),
  mitra_nama VARCHAR(255),
  mitra_logo_url VARCHAR(500),
  terkumpul DECIMAL(15,2) DEFAULT 0,
  target DECIMAL(15,2) NOT NULL,
  mata_uang VARCHAR(10) DEFAULT 'IDR',
  link_donasi VARCHAR(500),
  status ENUM('aktif', 'nonaktif') DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Field Descriptions:**
- `id`: Primary key auto increment
- `judul`: Nama program donasi (required)
- `deskripsi`: Deskripsi lengkap program
- `gambar_url`: URL gambar utama dari Cloudinary
- `mitra_nama`: Nama mitra galang dana
- `mitra_logo_url`: URL logo mitra dari Cloudinary
- `terkumpul`: Dana terkumpul (DECIMAL untuk akurasi)
- `target`: Target dana yang ingin dicapai (required)
- `mata_uang`: Kode mata uang (IDR, USD, EUR, dll)
- `link_donasi`: URL eksternal untuk tombol donasi
- `status`: Status publikasi (aktif/nonaktif)
- `created_at`: Timestamp saat dibuat
- `updated_at`: Timestamp saat diupdate

---

## 🔌 API Endpoints

### Public Endpoints

#### `GET /api/donasi`
**Description:** Get list donasi aktif (untuk halaman publik)

**Response:**
```json
[
  {
    "id": 1,
    "judul": "Penggalangan Dana Penanaman Pohon 2024",
    "deskripsi": "Membangun lingkungan asri...",
    "gambar_url": "https://res.cloudinary.com/wmywxouj/...",
    "mitra_nama": "Yayasan Al Filaha",
    "mitra_logo_url": "https://res.cloudinary.com/wmywxouj/...",
    "terkumpul": "8500000.00",
    "target": "10000000.00",
    "mata_uang": "IDR",
    "link_donasi": "https://beramalbersama.com/home",
    "status": "aktif",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z"
  }
]
```

#### `GET /api/donasi/:id`
**Description:** Get detail single donasi

**Response:** Single donasi object (sama seperti di atas)

---

### Admin Endpoints (Requires Authentication)

#### `GET /api/donasi` (with Authorization header)
**Description:** Get all donasi (termasuk nonaktif) untuk dashboard admin

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:** Array of donasi objects

#### `POST /api/donasi`
**Description:** Tambah donasi baru

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data
```

**Body (FormData):**
- `judul` (string, required)
- `deskripsi` (string, optional)
- `mitra_nama` (string, optional)
- `gambar` (file, required)
- `mitra_logo` (file, optional)
- `terkumpul` (number, default: 0)
- `target` (number, required)
- `mata_uang` (string, default: 'IDR')
- `link_donasi` (string, required)
- `status` (enum: 'aktif'|'nonaktif', default: 'aktif')

**Response:**
```json
{
  "message": "Donasi berhasil ditambahkan",
  "id": 5
}
```

#### `PUT /api/donasi/:id`
**Description:** Update donasi

**Headers:** Same as POST

**Body:** Same as POST (semua field optional kecuali judul, target, link_donasi)

**Response:**
```json
{
  "message": "Donasi berhasil diupdate"
}
```

#### `DELETE /api/donasi/:id`
**Description:** Hapus donasi (dan gambar dari Cloudinary)

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "message": "Donasi berhasil dihapus"
}
```

---

## ⚙️ Key Features

### 1. **Upload ke Cloudinary (Bukan Lokal)**
- ✅ Gambar disimpan di Cloudinary dengan folder `donasi/` dan `donasi/mitra/`
- ✅ URL Cloudinary dengan transformasi otomatis: `f_auto,q_auto` (HD tapi ringan)
- ✅ Gambar lama dihapus dari Cloudinary saat edit/delete

### 2. **Auto-Calculate Progress**
- ✅ Persentase progress dihitung otomatis: `(terkumpul / target) × 100`
- ✅ Tidak disimpan di database (menghindari data redundan)

### 3. **Multi-Currency Support**
- ✅ Support IDR, USD, EUR, MYR
- ✅ Format angka sesuai locale masing-masing mata uang

### 4. **Validation**
- ✅ Client-side: Judul, target, link wajib; terkumpul ≤ target
- ✅ Server-side: Validasi ulang untuk security

### 5. **Responsive & Accessible**
- ✅ Mobile-first design
- ✅ Dark mode support
- ✅ Loading states
- ✅ Error handling with retry
- ✅ Empty state informatif

---

## 🐛 Troubleshooting

### 1. **Error: Cloudinary upload failed**
**Solusi:**
- Pastikan `CLOUDINARY_API_KEY` dan `CLOUDINARY_API_SECRET` sudah diisi dengan benar di `.env`
- Restart backend setelah ubah `.env`
- Verify credentials di Cloudinary Dashboard

### 2. **Error: Table 'db_alfilaha.donasi' doesn't exist**
**Solusi:**
- Jalankan migration SQL: `mysql -u root -p db_alfilaha < migrations/003_donasi.sql`
- Verify tabel sudah dibuat: `SHOW TABLES LIKE 'donasi';`

### 3. **Gambar tidak muncul di halaman publik**
**Solusi:**
- Buka DevTools Network tab, lihat apakah request ke `/api/donasi` berhasil
- Pastikan status donasi = 'aktif'
- Verify `gambar_url` berisi URL Cloudinary yang valid

### 4. **CORS error saat upload gambar**
**Solusi:**
- Pastikan `cors` middleware di `server-update.cjs` include method `['PUT', 'DELETE']`
- Restart backend

### 5. **Persentase tidak muncul di card donasi**
**Solusi:**
- Pastikan `terkumpul` dan `target` bertipe DECIMAL di database
- Verify `calculatePercent()` dipanggil dengan benar di `DonationInner.jsx`

---

## 📝 Notes untuk Tim

### 1. **Database Migration**
- File SQL sudah idempoten (CREATE TABLE IF NOT EXISTS)
- Aman dijalankan berulang kali
- Includes sample data untuk testing (boleh dihapus jika tidak perlu)

### 2. **Cloudinary Setup**
- Cloud name sudah hardcoded: `wmywxouj`
- Tim perlu mendapatkan API key & secret dari Cloudinary dashboard
- Upload folder: `donasi/` (gambar utama) dan `donasi/mitra/` (logo)

### 3. **Backend & Frontend Terpisah**
- Backend: `npm run backend` (port 5000)
- Frontend: `npm run dev` (port 5173)
- TIDAK digabung menjadi satu server

### 4. **Environment Variables**
- `.env` di root project untuk backend
- `VITE_PUBLIC_API` untuk frontend API base URL
- Pastikan `.env` tidak di-commit ke Git (sudah ada di `.gitignore`)

### 5. **Production Deployment**
- Build frontend: `npm run build` → folder `dist/`
- Serve `dist/` dengan nginx/apache
- Backend tetap run terpisah di port 5000
- Cloudinary handle gambar (tidak perlu manage folder `uploads/` lagi)

---

## ✅ Checklist Implementasi

- [x] Database migration SQL file created
- [x] Cloudinary integration in backend
- [x] Backend API endpoints (GET, POST, PUT, DELETE)
- [x] Upload gambar ke Cloudinary (bukan lokal)
- [x] Delete gambar lama dari Cloudinary
- [x] Currency formatting utils
- [x] DonasiManager component (dashboard admin)
- [x] DonasiForm component (create/edit)
- [x] Menu "Donasi" di sidebar admin
- [x] Routing untuk tab donasi
- [x] Update halaman publik DonationInner
- [x] Loading state
- [x] Error state with retry
- [x] Empty state
- [x] Responsive design
- [x] Dark mode support
- [x] Client-side validation
- [x] Server-side validation
- [x] Build test passed (no syntax errors)

---

## 📚 Reference

- **Cloudinary Docs:** https://cloudinary.com/documentation/node_integration
- **React Vite:** https://vitejs.dev/guide/
- **Express.js:** https://expressjs.com/
- **MySQL:** https://dev.mysql.com/doc/

---

**Dibuat oleh:** Kiro AI Assistant  
**Tanggal:** 9 November 2026  
**Status:** ✅ Production Ready

---

## 🎉 Fitur Donasi Siap Digunakan!

Untuk pertanyaan atau bantuan, hubungi tim development.
