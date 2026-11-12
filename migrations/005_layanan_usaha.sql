-- Migration: Layanan & Usaha (Kunjungan Rombongan)
-- Hanya untuk dashboard admin, tidak dipublikasikan ke website

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS layanan_usaha;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE layanan_usaha (
  id INT PRIMARY KEY AUTO_INCREMENT,
  
  -- Kategori kunjungan
  kategori ENUM(
    'Kunjungan Eduwisata',
    'Kunjungan Kamping',
    'Kunjungan Studi Banding',
    'Kunjungan Olahraga',
    'Kunjungan Resto'
  ) NOT NULL,
  
  -- Data Rombongan
  nama_rombongan VARCHAR(255) NOT NULL,
  jenis_rombongan ENUM('Sekolah (SD)', 'Sekolah (SMP/SMA)', 'Komunitas', 'Keluarga/Umum') NOT NULL,
  nama_pic VARCHAR(255) NOT NULL,
  no_whatsapp VARCHAR(20) NOT NULL,
  jumlah_peserta INT NOT NULL,
  jumlah_pendamping INT DEFAULT 0,
  
  -- Jadwal dan Paket
  tanggal_kunjungan DATE NOT NULL,
  jam_mulai TIME,
  jam_selesai TIME,
  lokasi VARCHAR(255),
  pemandu VARCHAR(255),
  paket_kegiatan JSON,
  
  -- Biaya (opsional)
  catat_biaya BOOLEAN DEFAULT FALSE,
  total_biaya DECIMAL(15,2) DEFAULT 0,
  dp DECIMAL(15,2) DEFAULT 0,
  status_bayar ENUM('Belum Bayar', 'DP', 'Lunas') DEFAULT 'Belum Bayar',
  
  -- Catatan Internal
  catatan_internal TEXT,
  
  -- Status
  status ENUM('Baru', 'Dikonfirmasi', 'Berlangsung', 'Selesai', 'Batal') DEFAULT 'Baru',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_kategori (kategori),
  INDEX idx_tanggal (tanggal_kunjungan),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data contoh
INSERT INTO layanan_usaha (
  kategori, nama_rombongan, jenis_rombongan, nama_pic, no_whatsapp,
  jumlah_peserta, jumlah_pendamping, tanggal_kunjungan, jam_mulai, jam_selesai,
  lokasi, pemandu, paket_kegiatan, status, catatan_internal
) VALUES (
  'Kunjungan Eduwisata',
  'SMAN 1 JAKARTA',
  'Sekolah (SMP/SMA)',
  'Pak Budi',
  '081234567890',
  30,
  3,
  '2026-11-18',
  '08:00:00',
  '15:00:00',
  'Area Pertanian',
  'Tim Alfilaha',
  '["Kebun anggur", "Peternakan", "Tanam pohon"]',
  'Baru',
  'Rombongan dari Jakarta, perlu persiapan khusus'
);
