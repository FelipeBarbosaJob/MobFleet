const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Teste de conexão melhorado
async function testConnection() {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('✅ Conexão com MySQL estabelecida com sucesso!');
    
    // Verifica se as tabelas existem
    const [tables] = await conn.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = ?
    `, [process.env.DB_NAME]);
    
    console.log('📊 Tabelas existentes no banco:');
    tables.forEach(table => console.log(`- ${table.table_name}`));
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
    process.exit(1); // Encerra o aplicativo se não conseguir conectar
  } finally {
    if (conn) conn.release();
  }
}

testConnection(); // Executa o teste ao iniciar

module.exports = pool;