// test-db.js
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'backend_app'
    });

    console.log('✅ Conexión exitosa a MySQL');
    const [rows] = await connection.query('SELECT NOW() AS fecha');
    console.log('📅 Fecha del servidor MySQL:', rows[0].fecha);

    await connection.end();
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    console.log('💡 Verifica tus credenciales y que MySQL esté ejecutándose.');
  }
}

testConnection();