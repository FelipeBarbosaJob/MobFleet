const shutdownSignals = ['SIGINT', 'SIGTERM', 'SIGQUIT'];

module.exports.setupGracefulShutdown = (server) => {
  // Encerramento gracioso
  const gracefulShutdown = async (signal) => {
    console.log(`\n⚠️ Recebido ${signal}. Encerrando servidor graciosamente...`);
    
    try {
      await server.close();
      console.log('✅ Servidor HTTP fechado');
      
      // Adicione aqui o encerramento de outras conexões (DB, Redis, etc)
      // await databasePool.end();
      
      console.log('👋 Encerramento completo');
      process.exit(0);
    } catch (err) {
      console.error('❌ Erro durante shutdown:', err);
      process.exit(1);
    }
  };

  // Configura listeners para sinais de shutdown
  shutdownSignals.forEach(signal => {
    process.on(signal, () => gracefulShutdown(signal));
  });

  // Tratamento de exceções não capturadas
  process.on('uncaughtException', (err) => {
    console.error('💥 Exceção não capturada:', err.stack || err);
    gracefulShutdown('uncaughtException');
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Rejeição não tratada em:', promise, 'Motivo:', reason);
  });
};