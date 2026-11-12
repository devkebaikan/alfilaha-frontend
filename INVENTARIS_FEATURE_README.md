# 📦 Fitur Manajemen Inventaris - Dokumentasi Lengkap

## ✨ Overview

Fitur manajemen inventaris untuk mengelola barang dan aset pesantren Alfilaha (alat tani, perlengkapan, mesin, dll). Fitur ini **hanya tersedia di Admin Dashboard** (tidak ada halaman publik).

---

## 🎯 Features

### 1. **CRUD Inventaris**
- ✅ Create: Tambah barang baru
- ✅ Read: List & detail inventaris
- ✅ Update: Edit data barang
- ✅ Delete: Hapus barang dengan konfirmasi

### 2. **Filter & Search**
- 🔍 Search by: Nama barang, lokasi simpan, keterangan
- 🏷️ Filter by kondisi: Semua / Baik / Rusak Ringan / Rusak Berat / Hilang

### 3. **UI/UX Features**
- 📊 Table view dengan badge warna kondisi
- 🎨 Empty state yang informatif
- ⚡ Loading states & error handling
- 📱 Responsive design (mobile-friendly)
- 🌙 Dark mode support

---

## 📂 File Structure

```
/home/fauzan/alfilaha-react/
├── migrations/
│   └── 004_inventaris.sql                    # Database schema + sample data
├── server-update.cjs                          # Backend API (+ 150 lines)
└── src/Pages/AlfilahaAdmin/
    ├── AlfilahaAdmin.jsx                      # Admin dashboard (updated)
    └── Tabs/Inventaris/
        ├── InventarisManager.jsx              # List/table component (NEW)
        └── InventarisForm.jsx                 # Add/edit form component (NEW)
```

---

## 🗄️ Database Schema

**Tabel:** `inventaris`

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT AUTO_INCREMENT | Primary key |
| `nama_barang` | VARCHAR(255) NOT NULL | Nama barang/aset |
| `tanggal_pengadaan` | DATE NOT NULL | Tanggal barang diperoleh |
| `lokasi_simpan` | VARCHAR(255) | Tempat penyimpanan |
| `kondisi` | ENUM | 'baik', 'rusak ringan', 'rusak berat', 'hilang' |
| `keterangan` | TEXT | Deskripsi/catatan tambahan |
| `created_at` | TIMESTAMP | Auto-generated |
| `updated_at` | TIMESTAMP | Auto-updated |

**Indexes:**
- `idx_kondisi` on `kondisi`
- `idx_tanggal` on `tanggal_pengadaan`
- `idx_nama` on `nama_barang`

**Sample Data:** 8 items (cangkul, traktor, pompa, dll)

---

## 🔌 Backend API Endpoints

Base URL: `http://localhost:5000`

### 1. GET /api/inventaris
**Auth:** Admin only (Bearer token)

**Query Parameters:**
- `kondisi` (optional): Filter by kondisi ('baik', 'rusak ringan', 'rusak berat', 'hilang', 'semua')
- `search` (optional): Search in nama_barang, lokasi_simpan, keterangan
- `limit` (optional): Max results (default: 100)

**Response:**
```json
[
  {
    "id": 1,
    "nama_barang": "Cangkul Besar",
    "tanggal_pengadaan": "2024-01-15",
    "lokasi_simpan": "Gudang Alat Tani",
    "kondisi": "baik",
    "keterangan": "Cangkul dengan gagang kayu",
    "created_at": "2024-11-09T...",
    "updated_at": "2024-11-09T..."
  },
  ...
]
```

### 2. GET /api/inventaris/:id
**Auth:** Admin only

**Response:** Single inventaris object or 404

### 3. POST /api/inventaris
**Auth:** Admin only

**Body (JSON):**
```json
{
  "nama_barang": "Gerobak Dorong",
  "tanggal_pengadaan": "2024-11-09",
  "lokasi_simpan": "Area Parkir Alat",
  "kondisi": "baik",
  "keterangan": "Gerobak besi untuk angkut tanah"
}
```

**Required:** `nama_barang`, `tanggal_pengadaan`

**Response:**
```json
{
  "message": "Inventaris berhasil ditambahkan",
  "id": 9
}
```

### 4. PUT /api/inventaris/:id
**Auth:** Admin only

**Body:** Same as POST

**Response:**
```json
{
  "message": "Inventaris berhasil diupdate"
}
```

### 5. DELETE /api/inventaris/:id
**Auth:** Admin only

**Response:**
```json
{
  "message": "Inventaris berhasil dihapus"
}
```

---

## 🎨 UI Components

### InventarisManager.jsx

**Features:**
- Table with columns: No, Nama Barang, Tanggal, Lokasi, Kondisi, Keterangan, Aksi
- Search bar (real-time filter)
- Kondisi dropdown filter
- Refresh button
- "Tambah Inventaris" button
- Badge warna untuk kondisi:
  - 🟢 Baik → Green
  - 🟡 Rusak Ringan → Yellow
  - 🔴 Rusak Berat → Red
  - ⚫ Hilang → Gray
- Empty state with illustration
- Loading spinner
- Error state with retry option

**State Management:**
```javascript
- inventarisList: Full data from API
- filteredList: After search + filter applied
- isLoading: Boolean
- error: Error message string
- showForm: Toggle form view
- editingData: Data for edit mode
- searchQuery: Search input value
- filterKondisi: Selected kondisi filter
```

### InventarisForm.jsx

**Features:**
- Form fields with validation
- Date picker (max: today, tidak boleh future date)
- Kondisi dropdown (4 options)
- Textarea with character counter (max 500)
- Error messages per field
- Save/Cancel buttons
- Loading state during submit

**Validation Rules:**
- Nama barang: Required, non-empty
- Tanggal pengadaan: Required, valid format (YYYY-MM-DD), not future
- Keterangan: Max 500 characters

---

## 🚀 How to Use

### 1. Akses Menu Inventaris

1. Login ke admin dashboard: `http://localhost:5173/admin`
2. Cari menu **"Inventaris"** di sidebar (ikon 📦)
3. Klik untuk membuka halaman inventaris

### 2. Lihat List Inventaris

- Table menampilkan semua inventaris
- Gunakan search bar untuk cari nama/lokasi/keterangan
- Gunakan dropdown filter untuk filter by kondisi
- Klik tombol refresh untuk reload data

### 3. Tambah Inventaris Baru

1. Klik tombol **"Tambah Inventaris"** (kanan atas)
2. Isi form:
   - Nama Barang (wajib)
   - Tanggal Pengadaan (wajib, max hari ini)
   - Lokasi Simpan (opsional)
   - Kondisi (pilih dari dropdown)
   - Keterangan (opsional, max 500 karakter)
3. Klik **"Simpan"**
4. Alert success → kembali ke list

### 4. Edit Inventaris

1. Di table, klik icon **✏️ Edit** pada row inventaris
2. Form muncul dengan data pre-filled
3. Ubah data yang diperlukan
4. Klik **"Update"**
5. Alert success → kembali ke list

### 5. Hapus Inventaris

1. Di table, klik icon **🗑️ Hapus** pada row inventaris
2. Konfirmasi popup muncul: "Yakin ingin menghapus inventaris \"[nama]\"?"
3. Klik **OK** untuk hapus, **Cancel** untuk batal
4. Alert success → data dihapus dari list

---

## 🧪 Testing Checklist

### Database
- [x] Migration berhasil
- [x] Tabel `inventaris` created
- [x] 8 sample data inserted
- [x] Indexes created

### Backend API
- [x] GET /api/inventaris → Returns array
- [x] GET /api/inventaris/:id → Returns single object
- [x] POST /api/inventaris → Creates new record
- [x] PUT /api/inventaris/:id → Updates record
- [x] DELETE /api/inventaris/:id → Deletes record
- [x] Auth middleware working (admin only)
- [x] Validation errors returned correctly

### Frontend
- [ ] Menu "Inventaris" muncul di sidebar
- [ ] Klik menu → InventarisManager rendered
- [ ] Table menampilkan sample data (8 items)
- [ ] Search berfungsi (filter nama/lokasi/keterangan)
- [ ] Filter kondisi berfungsi
- [ ] Badge warna kondisi benar (hijau/kuning/merah/abu)
- [ ] Klik "Tambah Inventaris" → Form muncul
- [ ] Form validation berfungsi
- [ ] Submit form → Data tersimpan ke database
- [ ] Klik "Edit" → Form pre-filled dengan data
- [ ] Update data → Changes saved
- [ ] Klik "Hapus" → Konfirmasi muncul
- [ ] Konfirmasi OK → Data terhapus
- [ ] Empty state muncul jika filter tidak ada hasil
- [ ] Responsive di mobile/tablet
- [ ] Dark mode berfungsi

---

## 🎨 UI Design Highlights

### Color Scheme
- Primary: Teal (#0c7f6e) - untuk buttons & accents
- Badge Colors:
  - Baik: Green (bg-green-100, text-green-700)
  - Rusak Ringan: Yellow (bg-yellow-100, text-yellow-700)
  - Rusak Berat: Red (bg-red-100, text-red-700)
  - Hilang: Gray (bg-gray-100, text-gray-700)

### Typography
- Headings: AlbertSans font, bold
- Body text: AlbertSans font, regular
- Table text: 14px (desktop), 13px (mobile)

### Spacing
- Card padding: 24px (desktop), 16px (mobile)
- Table cell padding: 12px 16px
- Form gap: 20px between fields

### Transitions
- Button hover: 300ms ease
- Badge: No transition (static)
- Table row hover: Background color change

---

## 📱 Responsive Design

### Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile Optimizations
- Table: Horizontal scroll enabled
- Search bar: Full width
- Filter dropdown: Full width on small screens
- Form: Single column layout
- Buttons: Full width on mobile

---

## 🔒 Security

### Authentication
- All API endpoints require admin authentication
- JWT token from `localStorage.getItem("alfilaha_admin_token")`
- Middleware: `authenticateAdminToken`

### Validation
- Server-side: Required fields, date format, max lengths
- Client-side: Real-time validation with error messages
- SQL injection prevention: Parameterized queries

### Authorization
- Only admin users can access inventaris features
- No public routes (unlike Donasi feature)

---

## 🐛 Troubleshooting

### Problem: Menu Inventaris tidak muncul
**Solution:**
1. Clear browser cache (Ctrl+Shift+R)
2. Check console for errors
3. Verify admin login (token valid)

### Problem: API returns 401 Unauthorized
**Solution:**
1. Logout & login ulang
2. Check token di localStorage
3. Verify backend running (`npm run backend`)

### Problem: Data tidak muncul di table
**Solution:**
1. Check browser console for fetch errors
2. Test API dengan curl: `curl -H "Authorization: Bearer TOKEN" http://localhost:5000/api/inventaris`
3. Verify database: `SELECT * FROM inventaris;`

### Problem: Form submit gagal
**Solution:**
1. Check validation errors (red text under fields)
2. Check browser console for details
3. Verify all required fields filled
4. Check tanggal format (YYYY-MM-DD)

---

## 📊 Sample Data

Migration includes 8 sample inventaris:

1. **Cangkul Besar** - Baik - Gudang Alat Tani
2. **Traktor Mini Kubota** - Baik - Garasi Utama
3. **Mesin Pompa Air** - Rusak Ringan - Ruang Pompa
4. **Selang Air 50m** - Baik - Gudang Alat Tani
5. **Gerobak Dorong** - Rusak Berat - Area Parkir Alat
6. **Sprayer Tanaman** - Baik - Gudang Alat Tani
7. **Komposter Besar** - Baik - Area Kompos
8. **Sabit** - Hilang - Gudang Alat Tani

---

## 🔄 Migration Command

```bash
cd /home/fauzan/alfilaha-react

node -e "
require('dotenv').config();
const mysql = require('mysql2');
const fs = require('fs');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_alfilaha',
  multipleStatements: true
});

const sql = fs.readFileSync('migrations/004_inventaris.sql', 'utf8');

db.query(sql, (err) => {
  if (err) {
    console.error('Migration gagal:', err.message);
    process.exit(1);
  }
  console.log('✅ Migration berhasil!');
  db.end();
});
"
```

---

## 🎉 Summary

**What's New:**
- ✅ Tabel database `inventaris` dengan 8 sample data
- ✅ 5 API endpoints (GET list, GET detail, POST, PUT, DELETE)
- ✅ InventarisManager component (table + search + filter)
- ✅ InventarisForm component (add/edit form)
- ✅ Menu "Inventaris" di admin sidebar dengan ikon 📦
- ✅ Badge warna kondisi (hijau/kuning/merah/abu)
- ✅ Responsive design + dark mode support

**Total Code:** ~750 lines
**Files Created:** 3
**Files Modified:** 2

---

**Last Updated:** November 9, 2026  
**Feature Version:** 1.0.0  
**Created By:** Kiro AI
