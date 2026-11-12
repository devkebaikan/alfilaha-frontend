-- Migration: Tabel Inventaris
-- Deskripsi: Manajemen inventaris barang (alat, perlengkapan, aset)
-- Tanggal: 2026-11-09

CREATE TABLE IF NOT EXISTS inventaris (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_barang VARCHAR(255) NOT NULL,
  tanggal_pengadaan DATE NOT NULL,
  lokasi_simpan VARCHAR(255),
  kondisi ENUM('baik', 'rusak ringan', 'rusak berat', 'hilang') DEFAULT 'baik',
  keterangan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_kondisi (kondisi),
  INDEX idx_tanggal (tanggal_pengadaan),
  INDEX idx_nama (nama_barang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample data untuk testing
INSERT INTO inventaris (nama_barang, tanggal_pengadaan, lokasi_simpan, kondisi, keterangan) VALUES
('Cangkul Besar', '2024-01-15', 'Gudang Alat Tani', 'baik', 'Cangkul dengan gagang kayu untuk pengolahan tanah'),
('Traktor Mini Kubota', '2023-06-20', 'Garasi Utama', 'baik', 'Traktor Kubota 20 HP untuk pengolahan lahan'),
('Mesin Pompa Air', '2023-11-10', 'Ruang Pompa', 'rusak ringan', 'Perlu service bearing dan penggantian seal'),
('Selang Air 50m', '2024-02-05', 'Gudang Alat Tani', 'baik', 'Selang irigasi untuk area greenhouse'),
('Gerobak Dorong', '2023-08-12', 'Area Parkir Alat', 'rusak berat', 'Roda pecah, perlu penggantian'),
('Sprayer Tanaman', '2024-03-01', 'Gudang Alat Tani', 'baik', 'Sprayer manual kapasitas 15 liter'),
('Komposter Besar', '2023-10-15', 'Area Kompos', 'baik', 'Komposter drum 200 liter untuk pengolahan sampah organik'),
('Sabit', '2024-01-20', 'Gudang Alat Tani', 'hilang', 'Hilang sejak bulan lalu, dicatat untuk pengadaan ulang');
