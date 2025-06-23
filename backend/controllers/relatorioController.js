const ExcelJS = require('exceljs');
const RelatorioModel = require('../models/relatorioModel');

module.exports = {
  async exportarDeslocamentosExcel(req, res) {
    try {
      const deslocamentos = await RelatorioModel.listarDeslocamentosCompletos();

      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Relatório de Deslocamentos');

      // Definindo colunas
      sheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Pessoa', key: 'nomePessoa', width: 25 },
        { header: 'Veículo', key: 'placaVeiculo', width: 15 },
        { header: 'Modelo', key: 'modeloVeiculo', width: 20 },
        { header: 'KM Inicial', key: 'kmInicial', width: 15 },
        { header: 'KM Final', key: 'kmFinal', width: 15 },
        { header: 'KM Percorrido', key: 'deslocamentoKM', width: 18 },
        { header: 'Início', key: 'dataHoraInicialBR', width: 25 },
        { header: 'Fim', key: 'dataHoraFinalBR', width: 25 },
        { header: 'Observações', key: 'observacoes', width: 40 },
      ];

      // Adiciona os dados
      deslocamentos.forEach(item => sheet.addRow(item));

      // Configura resposta
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=relatorio_deslocamentos.xlsx');

      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      console.error('Erro ao gerar relatório Excel:', error);
      res.status(500).json({ error: 'Erro ao gerar relatório Excel' });
    }
  }
};
