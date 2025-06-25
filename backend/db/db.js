const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuração avançada do pool de conexões
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: process.env.DB_POOL_LIMIT || 10,
  queueLimit: 0,
  connectTimeout: 10000, // 10 segundos de timeout
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  timezone: 'local', // Mantém consistência de fuso horário
  charset: 'utf8mb4' // Suporte a emojis e caracteres especiais
});

// Monitoramento de eventos do pool
pool.on('connection', (connection) => {
  console.log('🔌 Nova conexão estabelecida com o banco de dados');
});

pool.on('acquire', (connection) => {
  console.log('🔹 Conexão adquirida do pool');
});

pool.on('release', (connection) => {
  console.log('🔸 Conexão liberada de volta ao pool');
});

// Teste de conexão completo
async function testConnection() {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('✅ Conexão com MySQL estabelecida com sucesso!');
    
    // Verificação detalhada do banco
    const [tables] = await conn.query(`
      SELECT table_name, table_rows 
      FROM information_schema.tables 
      WHERE table_schema = ?
      ORDER BY table_name
    `, [process.env.DB_NAME]);
    
    console.log(`📊 Banco de dados '${process.env.DB_NAME}' contém ${tables.length} tabelas:`);
    tables.forEach(table => console.log(`- ${table.table_name} (${table.table_rows} registros)`));
    
    // Teste de escrita básico
    await conn.query('CREATE TABLE IF NOT EXISTS connection_test (id INT AUTO_INCREMENT PRIMARY KEY, test_value VARCHAR(255), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    await conn.query('INSERT INTO connection_test (test_value) VALUES (?)', ['Teste de conexão bem-sucedido']);
    const [results] = await conn.query('SELECT * FROM connection_test ORDER BY created_at DESC LIMIT 1');
    console.log('✏️ Teste de escrita realizado:', results[0]);
    
  } catch (error) {
    console.error('❌ Erro crítico na conexão com o banco:');
    console.error('Código:', error.code);
    console.error('Mensagem:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  } finally {
    if (conn) conn.release();
  }
}

// Executa o teste apenas se não estiver em ambiente de teste
if (process.env.NODE_ENV !== 'test') {
  testConnection();
}

// Middleware para health check
pool.healthCheck = async () => {
  try {
    const [result] = await pool.query('SELECT 1 + 1 AS db_health');
    return result[0].db_health === 2;
  } catch {
    return false;
  }
};

module.exports = pool;