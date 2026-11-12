const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_alfilaha',
    multipleStatements: true
  });

  try {
    const migrationPath = path.join(__dirname, 'migrations', '005_layanan_usaha.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('Running migration 005_layanan_usaha.sql...');
    await connection.query(sql);
    console.log('✓ Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

runMigration();
