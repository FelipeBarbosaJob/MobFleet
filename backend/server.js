const app = require('./app');
const port = process.env.PORT || 3000;
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;
const { setupGracefulShutdown } = require('./utils/shutdownHandler');

// Configuração para ambiente de produção com clustering
if (process.env.NODE_ENV === 'production' && cluster.isPrimary) {
  console.log(`🔄 Master process ${process.pid} is running`);
  
  // Inicia workers baseado no número de CPUs
  for (let i = 0; i < Math.min(numCPUs, 4); i++) { // Limite de 4 workers mesmo em servidores grandes
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`⚠️ Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
  
} else {
  // Código executado pelos workers e em desenvolvimento
  const server = app.listen(port, () => {
    console.log(`
      🚀 Servidor rodando na porta ${port}
      📌 Ambiente: ${process.env.NODE_ENV || 'development'}
      👷 Worker PID: ${process.pid}
      🕒 ${new Date().toLocaleString()}
    `);
  });

  // Configura shutdown graceful
  setupGracefulShutdown(server);
}