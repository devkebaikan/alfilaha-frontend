-- 003_donasi.sql
--
-- Tujuan:
--   Membuat tabel `donasi` untuk menyimpan data program donasi/penggalangan dana
--   yang ditampilkan di halaman publik /donation_inner dan dikelola di dashboard admin.
--
-- Fitur:
--   - Mendukung multi-currency (IDR, USD, dll)
--   - Progress bar dihitung otomatis dari terkumpul/target (tidak disimpan di database)
--   - Upload gambar & logo mitra ke Cloudinary
--   - Status aktif/nonaktif untuk kontrol publish
--
-- Idempoten: Aman dijalankan berulang kali (CREATE TABLE IF NOT EXISTS)
--
-- Cara menjalankan:
--   mysql -u root -p db_alfilaha < migrations/003_donasi.sql
--
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS donasi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(255) NOT NULL COMMENT 'Nama program donasi',
  deskripsi TEXT COMMENT 'Deskripsi lengkap program donasi',
  gambar_url VARCHAR(500) COMMENT 'URL gambar utama dari Cloudinary',
  mitra_nama VARCHAR(255) COMMENT 'Nama organisasi/yayasan mitra penggalang dana',
  mitra_logo_url VARCHAR(500) COMMENT 'URL logo mitra dari Cloudinary',
  terkumpul DECIMAL(15,2) DEFAULT 0 COMMENT 'Jumlah dana yang sudah terkumpul',
  target DECIMAL(15,2) NOT NULL COMMENT 'Target dana yang ingin dicapai',
  mata_uang VARCHAR(10) DEFAULT 'IDR' COMMENT 'Mata uang: IDR, USD, EUR, dll',
  link_donasi VARCHAR(500) COMMENT 'URL eksternal untuk tombol Donasi Sekarang',
  status ENUM('aktif', 'nonaktif') DEFAULT 'aktif' COMMENT 'Status publish: aktif tampil di publik, nonaktif hanya tampil di admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_status (status),
  INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel program donasi untuk halaman publik dan dashboard admin';

-- ══════════════════════════════════════════════════════════════════════════════
-- Sample data untuk testing (opsional - hapus jika tidak diperlukan)
-- ══════════════════════════════════════════════════════════════════════════════

INSERT INTO donasi (judul, deskripsi, mitra_nama, terkumpul, target, mata_uang, link_donasi, status) VALUES
('Penggalangan Dana Penanaman Pohon 2024', 'Membangun lingkungan asri secara profesional untuk manfaat bersama', 'Yayasan Al Filaha', 8500000, 10000000, 'IDR', 'https://beramalbersama.com/home', 'aktif'),
('Dana Restorasi & Daur Ulang Hutan', 'Membangun lingkungan asri secara profesional untuk manfaat bersama', 'Komunitas Hijau Nusantara', 7000000, 10000000, 'IDR', 'https://beramalbersama.com/home', 'aktif'),
('Pembersihan & Daur Ulang Lingkungan', 'Membangun lingkungan asri secara profesional untuk manfaat bersama', 'Mitra Peduli Lingkungan', 9000000, 10000000, 'IDR', 'https://beramalbersama.com/home', 'aktif')
ON DUPLICATE KEY UPDATE id=id;

-- ══════════════════════════════════════════════════════════════════════════════
-- Verifikasi hasil:
-- SELECT id, judul, mitra_nama, terkumpul, target, status, created_at FROM donasi ORDER BY created_at DESC;
-- ══════════════════════════════════════════════════════════════════════════════
