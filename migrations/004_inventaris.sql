-- 004_inventaris.sql
--
-- Tujuan:
--   Membuat tabel `inventaris` untuk menyimpan data inventaris barang
--   yang dikelola di dashboard admin (tidak tampil di website publik)
--
-- Fitur:
--   - Tracking barang dengan nama, tanggal pengadaan, lokasi, kondisi
--   - Keterangan tambahan untuk detail barang
--   - Kondisi: Baik, Rusak Ringan, Rusak Berat, Hilang
--
-- Idempoten: Aman dijalankan berulang kali (CREATE TABLE IF NOT EXISTS)
--
-- Cara menjalankan:
--   mysql -u root -p db_alfilaha < migrations/004_inventaris.sql
--
-- ══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS inventaris (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_barang VARCHAR(255) NOT NULL COMMENT 'Nama barang inventaris',
  tanggal_pengadaan DATE NOT NULL COMMENT 'Tanggal pengadaan/pembelian barang',
  lokasi_simpan VARCHAR(255) NOT NULL COMMENT 'Lokasi penyimpanan barang',
  kondisi ENUM('Baik', 'Rusak Ringan', 'Rusak Berat', 'Hilang') DEFAULT 'Baik' COMMENT 'Kondisi barang',
  keterangan TEXT COMMENT 'Keterangan tambahan tentang barang',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_kondisi (kondisi),
  INDEX idx_lokasi (lokasi_simpan),
  INDEX idx_tanggal (tanggal_pengadaan DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tabel inventaris barang untuk dashboard admin';

-- ══════════════════════════════════════════════════════════════════════════════
-- Sample data untuk testing (opsional - hapus jika tidak diperlukan)
-- ══════════════════════════════════════════════════════════════════════════════

INSERT INTO inventaris (nama_barang, tanggal_pengadaan, lokasi_simpan, kondisi, keterangan) VALUES
('Proyektor Epson EB-X41', '2024-01-15', 'Ruang Kelas A', 'Baik', 'Proyektor untuk pembelajaran, garansi hingga 2026'),
('Laptop Lenovo ThinkPad X1', '2024-02-20', 'Kantor Admin', 'Baik', 'Laptop untuk administrasi, RAM 16GB'),
('Kursi Kayu 50 Unit', '2023-12-10', 'Gudang Utama', 'Rusak Ringan', '5 unit perlu perbaikan kaki kursi'),
('Papan Tulis Whiteboard 2x1m', '2024-03-05', 'Ruang Kelas B', 'Baik', 'Papan tulis baru dengan spidol'),
('Kamera DSLR Canon EOS 80D', '2023-11-20', 'Ruang Dokumentasi', 'Baik', 'Untuk dokumentasi kegiatan pesantren')
ON DUPLICATE KEY UPDATE id=id;

-- ══════════════════════════════════════════════════════════════════════════════
-- Verifikasi hasil:
-- SELECT id, nama_barang, tanggal_pengadaan, lokasi_simpan, kondisi FROM inventaris ORDER BY created_at DESC;
-- ══════════════════════════════════════════════════════════════════════════════
