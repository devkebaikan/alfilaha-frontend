const fs = require('fs');

let code = fs.readFileSync('server-update.cjs', 'utf8');

const tableCreation = `
CREATE TABLE IF NOT EXISTS layanan_usaha (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  slug VARCHAR(100) DEFAULT '',
  ringkasan TEXT,
  deskripsi LONGTEXT,
  foto VARCHAR(255),
  harga_mulai VARCHAR(100),
  satuan_harga VARCHAR(50),
  nomor_wa VARCHAR(50),
  judul_blok VARCHAR(255),
  label_tombol VARCHAR(100) DEFAULT 'Ajukan kunjungan',
  url_eksternal VARCHAR(255),
  teks_tombol_eksternal VARCHAR(100),
  urutan INT DEFAULT 0,
  status VARCHAR(50) DEFAULT 'draft',
  items JSON,
  fasilitas JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

const routeCode = `
// LAYANAN USAHA
app.get('/api/admin/layanan-usaha', authenticateAdminToken, (req, res) => {
  db.query('SELECT * FROM layanan_usaha ORDER BY urutan ASC, id DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const parsed = results.map(row => ({
      ...row,
      items: typeof row.items === 'string' ? JSON.parse(row.items || '[]') : (row.items || []),
      fasilitas: typeof row.fasilitas === 'string' ? JSON.parse(row.fasilitas || '[]') : (row.fasilitas || [])
    }));
    res.json(parsed);
  });
});

app.post('/api/admin/layanan-usaha', authenticateAdminToken, upload.single('foto'), (req, res) => {
  const { nama, slug, ringkasan, deskripsi, harga_mulai, satuan_harga, nomor_wa, judul_blok, label_tombol, url_eksternal, teks_tombol_eksternal, urutan, status, items, fasilitas } = req.body;
  const foto = req.file ? req.file.filename : null;
  const q = \`INSERT INTO layanan_usaha (nama, slug, ringkasan, deskripsi, foto, harga_mulai, satuan_harga, nomor_wa, judul_blok, label_tombol, url_eksternal, teks_tombol_eksternal, urutan, status, items, fasilitas) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\`;
  db.query(q, [nama, slug || '', ringkasan, deskripsi, foto, harga_mulai, satuan_harga, nomor_wa, judul_blok, label_tombol, url_eksternal, teks_tombol_eksternal, urutan || 0, status || 'draft', items || '[]', fasilitas || '[]'], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Berhasil', id: result.insertId });
  });
});

app.put('/api/admin/layanan-usaha/:id', authenticateAdminToken, upload.single('foto'), (req, res) => {
  const { nama, slug, ringkasan, deskripsi, harga_mulai, satuan_harga, nomor_wa, judul_blok, label_tombol, url_eksternal, teks_tombol_eksternal, urutan, status, items, fasilitas } = req.body;
  
  db.query('SELECT foto FROM layanan_usaha WHERE id = ?', [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const oldFoto = rows.length ? rows[0].foto : null;
    const foto = req.file ? req.file.filename : oldFoto;

    const q = \`UPDATE layanan_usaha SET nama=?, slug=?, ringkasan=?, deskripsi=?, foto=?, harga_mulai=?, satuan_harga=?, nomor_wa=?, judul_blok=?, label_tombol=?, url_eksternal=?, teks_tombol_eksternal=?, urutan=?, status=?, items=?, fasilitas=? WHERE id=?\`;
    db.query(q, [nama, slug || '', ringkasan, deskripsi, foto, harga_mulai, satuan_harga, nomor_wa, judul_blok, label_tombol, url_eksternal, teks_tombol_eksternal, urutan || 0, status || 'draft', items || '[]', fasilitas || '[]', req.params.id], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ message: 'Berhasil' });
    });
  });
});

app.delete('/api/admin/layanan-usaha/:id', authenticateAdminToken, (req, res) => {
  db.query('DELETE FROM layanan_usaha WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Berhasil' });
  });
});
`;

if (!code.includes('layanan_usaha')) {
  code = code.replace('// ── ACTIVITY TASKS', routeCode + '\n// ── ACTIVITY TASKS');
  fs.writeFileSync('server-update.cjs', code, 'utf8');
  console.log('Successfully updated server-update.cjs');
} else {
  console.log('Already updated.');
}
