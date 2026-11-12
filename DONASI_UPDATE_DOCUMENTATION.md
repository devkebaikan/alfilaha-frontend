# Dokumentasi Update Fitur Donasi - Alfilaha React

## 📋 Overview

Fitur donasi telah disesuaikan agar sesuai dengan struktur yang diinginkan:
- **Halaman Publik (`/donation_inner`)**: Menampilkan program donasi dengan gambar, judul, ringkasan, mitra (nama + logo), progress bar, tombol donasi, dan link eksternal
- **Dashboard Admin**: Menu Donasi untuk mengelola program donasi lengkap dengan form input

---

## 🎯 Fitur yang Disesuaikan

### 1. Halaman Publik (`/donation_inner`)
**Path:** `/donation_inner`

**Komponen:**
- `DonationInner.jsx` - Container utama dengan fetch data dari API
- `DonationInnerCard.jsx` - Card individual untuk setiap program donasi

**Fitur:**
- ✅ Fetch data dari API `/api/donasi?status=aktif`
- ✅ Loading state (spinner)
- ✅ Error state dengan tombol retry
- ✅ Empty state (tidak ada program donasi)
- ✅ Gambar program
- ✅ Judul program
- ✅ Ringkasan/deskripsi
- ✅ Informasi mitra (nama + logo)
- ✅ Progress bar (terkumpul/target)
- ✅ Format mata uang (IDR, USD, EUR, MYR)
- ✅ Tombol "Donasi Sekarang" dengan link eksternal
- ✅ Responsive design

### 2. Dashboard Admin
**Path:** `/admin/donasi`

**Komponen:**
- `DonasiManager.jsx` - Halaman daftar donasi dengan search & filter
- `DonasiForm.jsx` - Form tambah/edit donasi

**Fitur:**
- ✅ Daftar program donasi dalam bentuk grid cards
- ✅ Search berdasarkan judul atau mitra
- ✅ Filter status (Aktif/Nonaktif)
- ✅ Tampilan progress bar dan persentase
- ✅ Tombol Edit dan Hapus
- ✅ Form lengkap dengan validasi:
  - Judul (required)
  - Deskripsi (optional)
  - Gambar utama (required, max 5MB)
  - Nama mitra (optional)
  - Logo mitra (optional, max 5MB)
  - Dana terkumpul (default 0)
  - Target dana (required, > 0)
  - Mata uang (IDR, USD, EUR, MYR)
  - Link donasi (required, format URL)
  - Status publikasi (Aktif/Nonaktif)
- ✅ Preview gambar sebelum upload
- ✅ Delete confirmation modal
- ✅ Toast notifications

---

## 🗂️ File yang Dibuat/Diubah

### 1. Frontend - Halaman Publik
```
src/Pages/InnerPage/DonationInner/
├── DonationInner.jsx (MODIFIED)
└── DonationInnerCard.jsx (MODIFIED)
```

**Perubahan:**
- Menghapus data statis `DonationData`
- Fetch data dari API `/api/donasi?status=aktif`
- Menambahkan loading, error, dan empty states
- Menampilkan mitra (nama + logo)
- Format currency dinamis
- Link donasi dari database

### 2. Frontend - Dashboard Admin
```
src/Pages/AlfilahaAdmin/
├── AlfilahaAdmin.jsx (MODIFIED)
└── Tabs/Donasi/
    ├── DonasiManager.jsx (NEW)
    └── DonasiForm.jsx (NEW)
```

**Perubahan AlfilahaAdmin.jsx:**
- ✅ Import `FiHeart` icon
- ✅ Import `DonasiManager` component (lazy)
- ✅ Tambah "donasi" di `NAMA_TAB`
- ✅ Tambah menu "Donasi" di sidebar dengan icon heart
- ✅ Routing untuk `activeTab === "donasi"`
- ✅ Breadcrumb "Manajemen Donasi"

### 3. Backend API
```
server-update.cjs (MODIFIED)
```

**Endpoint yang Ditambahkan:**

#### `GET /api/donasi`
- **Public:** Hanya menampilkan donasi dengan `status = 'aktif'`
- **Admin:** Menampilkan semua donasi (dengan auth token)
- **Query params:** `?status=aktif` atau `?status=nonaktif`

#### `GET /api/donasi/:id`
- Mendapatkan detail satu program donasi

#### `POST /api/donasi` (Admin Only)
- Create program donasi baru
- **Auth:** Requires Bearer token
- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `judul` (required)
  - `deskripsi` (optional)
  - `gambar` (file, required)
  - `mitra_nama` (optional)
  - `mitra_logo` (file, optional)
  - `terkumpul` (number, default 0)
  - `target` (number, required)
  - `mata_uang` (string, default 'IDR')
  - `link_donasi` (url, required)
  - `status` (enum: 'aktif'|'nonaktif', default 'aktif')

#### `PUT /api/donasi/:id` (Admin Only)
- Update program donasi
- **Auth:** Requires Bearer token
- **Content-Type:** `multipart/form-data`
- **Fields:** Same as POST (all optional kecuali judul, target, link_donasi)

#### `DELETE /api/donasi/:id` (Admin Only)
- Hapus program donasi dan file gambar
- **Auth:** Requires Bearer token

### 4. Database Migration
```
migrations/003_donasi.sql (EXISTING)
```

**Table Schema:**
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

---

## 🚀 Cara Menjalankan

### Step 1: Jalankan Migration Database

**Jika database sudah ada tabel donasi:**
Tidak perlu lagi, tabel sudah dibuat sebelumnya

**Jika tabel belum ada:**
```bash
mysql -u root -p db_alfilaha < migrations/003_donasi.sql
```

### Step 2: Verifikasi Tabel
```bash
mysql -u root -p -e "USE db_alfilaha; DESCRIBE donasi;"
```

### Step 3: Restart Backend
```bash
cd /home/fauzan/alfilaha-react
# Stop backend yang sedang berjalan (Ctrl+C)
npm run backend
```

Backend akan berjalan di `http://localhost:5000`

### Step 4: Start/Restart Frontend
```bash
# Jika belum running
npm run dev

# Jika sudah running, tidak perlu restart (HMR akan otomatis reload)
```

Frontend akan berjalan di `http://localhost:5173`

---

## 🧪 Testing

### 1. Test Halaman Publik

**URL:** `http://localhost:5173/donation_inner`

**Test Cases:**
- ✅ Loading state muncul saat fetch data
- ✅ Data donasi aktif ditampilkan
- ✅ Card menampilkan: gambar, judul, deskripsi, mitra (nama+logo), progress bar, terkumpul, target
- ✅ Tombol "Donasi Sekarang" mengarah ke link eksternal
- ✅ Format currency sesuai (IDR, USD, dll)
- ✅ Empty state jika tidak ada donasi aktif
- ✅ Error state jika backend tidak berjalan

### 2. Test Dashboard Admin

**URL:** `http://localhost:5173/admin/donasi`

**Prerequisites:** Login ke admin terlebih dahulu (`http://localhost:5173/admin`)

**Test Cases:**

#### Daftar Donasi
- ✅ Menu "Donasi" muncul di sidebar dengan icon heart
- ✅ Daftar donasi ditampilkan dalam grid
- ✅ Search berfungsi (by judul/mitra)
- ✅ Filter status (Aktif/Nonaktif)
- ✅ Progress bar dan persentase muncul
- ✅ Status badge (hijau untuk aktif, abu-abu untuk nonaktif)

#### Tambah Donasi
- ✅ Klik tombol "Tambah Donasi"
- ✅ Form muncul dengan semua field
- ✅ Upload gambar utama (required)
- ✅ Preview gambar muncul
- ✅ Upload logo mitra (optional)
- ✅ Validasi:
  - Judul wajib diisi
  - Target harus > 0
  - Terkumpul tidak boleh > target
  - Link donasi wajib diisi dan format URL
  - File max 5MB
- ✅ Submit berhasil
- ✅ Redirect ke daftar donasi
- ✅ Toast notification muncul

#### Edit Donasi
- ✅ Klik tombol "Edit" pada card
- ✅ Form terisi data existing
- ✅ Gambar existing ditampilkan
- ✅ Ganti gambar (gambar lama otomatis terhapus)
- ✅ Submit berhasil
- ✅ Data terupdate

#### Hapus Donasi
- ✅ Klik tombol "Hapus"
- ✅ Confirmation modal muncul
- ✅ Confirm delete
- ✅ Data terhapus
- ✅ File gambar terhapus dari server
- ✅ Toast notification muncul

### 3. Test API dengan cURL

**Get all donasi (public):**
```bash
curl http://localhost:5000/api/donasi
```

**Get donasi aktif:**
```bash
curl http://localhost:5000/api/donasi?status=aktif
```

**Get single donasi:**
```bash
curl http://localhost:5000/api/donasi/1
```

**Create donasi (admin):**
```bash
TOKEN="your_admin_token_here"
curl -X POST http://localhost:5000/api/donasi \
  -H "Authorization: Bearer $TOKEN" \
  -F "judul=Test Donasi Baru" \
  -F "deskripsi=Deskripsi test" \
  -F "mitra_nama=Yayasan Test" \
  -F "terkumpul=5000000" \
  -F "target=10000000" \
  -F "mata_uang=IDR" \
  -F "link_donasi=https://example.com/donasi" \
  -F "status=aktif" \
  -F "gambar=@/path/to/image.jpg"
```

---

## 📊 Database Schema Detail

### Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `id` | INT | Primary key auto increment |
| `judul` | VARCHAR(255) | Nama program donasi (required) |
| `deskripsi` | TEXT | Deskripsi lengkap program |
| `gambar_url` | VARCHAR(500) | Path gambar utama (stored in uploads/) |
| `mitra_nama` | VARCHAR(255) | Nama mitra galang dana |
| `mitra_logo_url` | VARCHAR(500) | Path logo mitra |
| `terkumpul` | DECIMAL(15,2) | Dana terkumpul (default 0) |
| `target` | DECIMAL(15,2) | Target dana (required) |
| `mata_uang` | VARCHAR(10) | Kode mata uang (IDR, USD, EUR, MYR) |
| `link_donasi` | VARCHAR(500) | URL eksternal untuk tombol donasi |
| `status` | ENUM | 'aktif' atau 'nonaktif' |
| `created_at` | TIMESTAMP | Waktu dibuat |
| `updated_at` | TIMESTAMP | Waktu terakhir diupdate |

### Indexes
- `idx_status` - Index pada kolom status untuk query filter yang cepat
- `idx_created` - Index descending pada created_at untuk sorting

---

## 🔧 Troubleshooting

### 1. Tabel donasi tidak ditemukan
**Error:** `Table 'db_alfilaha.donasi' doesn't exist`

**Solusi:**
```bash
mysql -u root -p db_alfilaha < migrations/003_donasi.sql
```

### 2. Upload gambar gagal
**Error:** `File upload failed`

**Solusi:**
- Pastikan folder `uploads/` exists dan writable
- Check permission: `chmod 755 uploads/`
- Max file size: 5MB

### 3. Link donasi tidak valid
**Error:** `Link harus dimulai dengan http:// atau https://`

**Solusi:**
- Pastikan link menggunakan format: `https://example.com` atau `http://example.com`
- Tidak boleh hanya domain tanpa protocol

### 4. CORS error saat upload
**Solusi:**
- Pastikan backend sudah include `PUT` dan `DELETE` methods di CORS config
- Restart backend setelah perubahan

### 5. Gambar tidak muncul di halaman publik
**Solusi:**
- Check Network tab di DevTools
- Pastikan response `/api/donasi` berisi data
- Verify `gambar_url` contains valid filename
- Check folder `uploads/` contains the file

---

## 📝 Notes untuk Tim

### 1. Upload Storage
- **Current:** File disimpan di folder `uploads/` (lokal)
- **Future:** Bisa migrasi ke Cloudinary (seperti yang dijelaskan di `DONASI_FEATURE_README.md`)

### 2. Link Donasi
- Link donasi disimpan di database dan bisa diarahkan ke platform manapun
- Contoh: Kitabisa, GoFundMe, platform donasi custom, dll
- Admin bisa mengubah link sewaktu-waktu

### 3. Multi-Currency
- Support: IDR, USD, EUR, MYR
- Format angka menyesuaikan locale masing-masing currency
- Bisa ditambah currency lain di `DonasiForm.jsx` dan `DonationInnerCard.jsx`

### 4. Status Publikasi
- **Aktif:** Tampil di halaman publik `/donation_inner`
- **Nonaktif:** Hanya tampil di admin, tidak tampil di publik
- Berguna untuk draft atau program yang sudah selesai

### 5. Mitra Galang Dana
- **Nama:** Bebas diisi (yayasan, komunitas, organisasi)
- **Logo:** Optional, tapi disarankan untuk kredibilitas
- Jika tidak ada logo, hanya nama yang ditampilkan

---

## ✅ Checklist Implementasi

- [x] Update `DonationInner.jsx` dengan fetch data dari API
- [x] Update `DonationInnerCard.jsx` dengan props baru (mitra, link, currency)
- [x] Buat `DonasiManager.jsx` untuk dashboard admin
- [x] Buat `DonasiForm.jsx` untuk create/edit
- [x] Update `AlfilahaAdmin.jsx`:
  - [x] Import DonasiManager
  - [x] Import FiHeart icon
  - [x] Tambah menu sidebar "Donasi"
  - [x] Routing tab donasi
  - [x] Breadcrumb title
- [x] Tambah endpoint API di `server-update.cjs`:
  - [x] GET `/api/donasi`
  - [x] GET `/api/donasi/:id`
  - [x] POST `/api/donasi`
  - [x] PUT `/api/donasi/:id`
  - [x] DELETE `/api/donasi/:id`
- [x] Verifikasi tabel `donasi` sudah ada di database
- [x] Test loading state
- [x] Test error state
- [x] Test empty state
- [x] Test responsive design
- [x] Test dark mode support

---

## 📚 Reference

- **Currency Formatting:** Native JavaScript `toLocaleString()`
- **Icon Library:** `react-icons/fi` (Feather Icons)
- **Progress Bar:** `react-animated-progress-bar`
- **File Upload:** `multer` + `sharp` (server-side)

---

**Dibuat oleh:** Kiro AI Assistant  
**Tanggal:** 12 November 2026  
**Status:** ✅ Siap Digunakan

---

## 🎉 Fitur Donasi Berhasil Disesuaikan!

Halaman publik dan dashboard admin sudah siap digunakan sesuai dengan struktur yang diminta:
- ✅ Gambar
- ✅ Judul
- ✅ Ringkasan/Deskripsi
- ✅ Mitra Galang (Nama + Logo)
- ✅ Progress Bar
- ✅ Tombol Donasi
- ✅ Link (Manual Input dari Admin)

Untuk pertanyaan atau bantuan lebih lanjut, silakan hubungi tim development.
