# 🚀 Cara Menjalankan Server Alfilaha React

## ⚠️ PENTING: Jangan Jalankan `npm run dev` Manual!

Server **sudah berjalan di background** melalui Kiro AI. Jika Anda menjalankan `npm run dev` di terminal, akan muncul error:

```
Error: Port 5173 is already in use
```

Ini **NORMAL** dan **BUKAN ERROR**! Artinya server frontend sudah aktif.

---

## ✅ Status Server Saat Ini

Kedua server sudah berjalan:

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

---

## 🔍 Cara Cek Server Sudah Jalan

Jalankan command ini di terminal:

```bash
# Cek port yang digunakan
netstat -tlnp 2>/dev/null | grep -E ':(5173|5000)'
```

Jika muncul output, artinya server sudah jalan.

---

## 🛑 Cara Stop Server Background

Jika Anda ingin stop server background:

```bash
# Stop semua proses vite dan backend
pkill -f "vite"
pkill -f "server-update"
```

---

## 🔄 Cara Start Server Manual (Jika Diperlukan)

**Hanya lakukan ini jika server benar-benar tidak jalan!**

### Opsi 1: Run di 2 Terminal Terpisah (Recommended)

**Terminal 1 - Backend:**
```bash
cd ~/alfilaha-react
npm run backend
```

**Terminal 2 - Frontend:**
```bash
cd ~/alfilaha-react
npm run dev
```

### Opsi 2: Run di Background

```bash
cd ~/alfilaha-react

# Start backend
nohup npm run backend > backend.log 2>&1 &

# Start frontend  
nohup npm run dev > frontend.log 2>&1 &

# Cek logs
tail -f backend.log
tail -f frontend.log
```

---

## 🧪 Testing Fitur Donasi

### 1. Halaman Publik
Buka browser: **http://localhost:5173/donation_inner**

Akan muncul card donasi dari database.

### 2. Admin Dashboard
1. Buka: **http://localhost:5173/admin**
2. Login dengan akun admin
3. Klik menu **"Donasi"** (ikon hati ❤️)
4. Test fitur:
   - ✅ Lihat list donasi
   - ✅ Tambah donasi baru
   - ✅ Edit donasi
   - ✅ Hapus donasi
   - ✅ Search/filter
   - ✅ Upload gambar ke Cloudinary

---

## 🐛 Troubleshooting Update Donasi

Jika saat edit donasi muncul error **"Terjadi kesalahan saat update donasi"**:

### 1. Cek Browser Console (F12)
Tekan F12 → Tab Console → Lihat error detail

### 2. Cek Backend Log
Di terminal yang menjalankan `npm run backend`, akan muncul log:
```
[UPDATE DONASI] Starting update for ID: 1
[UPDATE DONASI] Body: { judul: '...', ... }
[UPDATE DONASI] Files: { gambar: [...], mitra_logo: [...] }
```

### 3. Kemungkinan Penyebab Error:

#### A. Token Admin Tidak Valid
**Solusi:** Logout dan login ulang di admin dashboard

#### B. Cloudinary Credentials Salah
**Cek file `.env`:**
```env
CLOUDINARY_CLOUD_NAME=wmywxouj
CLOUDINARY_API_KEY=<your_real_key>
CLOUDINARY_API_SECRET=<your_real_secret>
```

Pastikan credentials-nya **REAL**, bukan placeholder!

**Restart backend setelah update .env:**
```bash
pkill -f "server-update"
npm run backend
```

#### C. File Upload Terlalu Besar
Max size: 10MB per file

Periksa ukuran gambar yang di-upload.

#### D. Database Error
Cek apakah tabel donasi ada:
```bash
cd ~/alfilaha-react
node -e "require('dotenv').config(); const mysql=require('mysql2'); const db=mysql.createConnection({host:process.env.DB_HOST||'localhost',user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',database:process.env.DB_NAME||'db_alfilaha'}); db.query('SHOW TABLES LIKE \"donasi\"',(e,r)=>{console.log(r.length?'✅ Tabel donasi ada':'❌ Tabel donasi tidak ada');db.end();});"
```

---

## 📝 Log Files Location

Jika menjalankan dengan `nohup`:
- Backend log: `~/alfilaha-react/backend.log`
- Frontend log: `~/alfilaha-react/frontend.log`

---

## 🎯 Quick Commands

```bash
# Cek server status
curl -s http://localhost:5173 > /dev/null && echo "✅ Frontend OK" || echo "❌ Frontend DOWN"
curl -s http://localhost:5000/api/donasi > /dev/null && echo "✅ Backend OK" || echo "❌ Backend DOWN"

# Cek data donasi
curl -s http://localhost:5000/api/donasi | jq '.'

# Restart backend
pkill -f "server-update" && npm run backend

# Restart frontend
pkill -f "vite" && npm run dev
```

---

## ✅ Kesimpulan

**JANGAN KHAWATIR** dengan error "Port 5173 is already in use"!

Itu artinya server **SUDAH JALAN**. Langsung buka browser dan test!

🎉 Happy coding!
