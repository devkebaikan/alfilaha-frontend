const mysql = require('mysql2/promise');
require('dotenv').config();

async function testTambah() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'alfilaha_db'
  });

  try {
    const testData = {
      kategori: 'Kunjungan Eduwisata',
      nama_rombongan: 'TEST SMKN 2 Bandung',
      jenis_rombongan: 'Sekolah (SMP/SMA)',
      nama_pic: 'Budi Santoso',
      no_whatsapp: '081234567890',
      jumlah_peserta: 45,
      jumlah_pendamping: 3,
      tanggal_kunjungan: '2026-11-20',
      jam_mulai: '09:00',
      jam_selesai: '14:00',
      lokasi: 'Area Pertanian',
      pemandu: 'Pak Ahmad',
      paket_kegiatan: JSON.stringify(['Kebun anggur', 'Peternakan', 'Tanam pohon']),
      catat_biaya: 1,
      total_biaya: 5000000,
      dp: 2000000,
      status_bayar: 'DP',
      catatan_internal: 'Test data dari script',
      status: 'Baru'
    };

    const [result] = await conn.query(
      `INSERT INTO layanan_usaha SET ?`,
      testData
    );

    console.log('✅ Test data berhasil ditambahkan!');
    console.log('ID:', result.insertId);
    console.log('Nama:', testData.nama_rombongan);
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await conn.end();
  }
}

testTambah();
