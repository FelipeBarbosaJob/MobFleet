const db = require('../db/db');

class relatorioModel {
  async listarDeslocamentosCompletos() {
    const [rows] = await db.query(`
      SELECT 
        d.*, 
        p.nome AS nomePessoa,
        v.placa AS placaVeiculo,
        v.modelo AS modeloVeiculo,
        DATE_FORMAT(d.dataHoraInicial, '%d/%m/%Y %H:%i:%s') AS dataHoraInicialBR,
        DATE_FORMAT(d.dataHoraFinal, '%d/%m/%Y %H:%i:%s') AS dataHoraFinalBR
      FROM deslocamento d
      LEFT JOIN pessoa p ON d.idPessoa = p.id
      LEFT JOIN veiculo v ON d.idVeiculo = v.id
      ORDER BY d.dataHoraInicial DESC
    `);

    return rows;
  }
}

module.exports = new relatorioModel();
