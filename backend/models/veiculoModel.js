const db = require('../db/db');

class VeiculoModel {
  async listarTodos() {
    const [veiculos] = await db.query('SELECT * FROM veiculo');
    return veiculos;
  }

  async buscarVeiculo(valor) {
    const termo = String(valor).trim().toLowerCase();
    const isNumero = !isNaN(termo);

    const query = `
      SELECT * FROM veiculo 
      WHERE 
        id = ? OR
        LOWER(placa) LIKE ? OR
        LOWER(modelo) LIKE ? OR
        LOWER(marca) LIKE ?
    `;

    const [veiculos] = await db.query(
      query,
      [
        isNumero ? Number(termo) : 0,
        `%${termo}%`,
        `%${termo}%`,
        `%${termo}%`
      ]
    );

    if (isNumero) {
      const veiculoExato = veiculos.find(v => v.id === Number(termo));
      return veiculoExato || veiculos[0] || null;
    }

    return veiculos.length > 0 ? veiculos : null;
  }

  async cadastrarCompleto(veiculoData) {
    const { placa, modelo, marca, tipo, combustivel, cor, ano, KM } = veiculoData;

    // Validação simples para ano e KM (garantir que são números válidos)
    if (!Number.isInteger(ano) || ano < 1886) { // 1886 = ano do primeiro carro
      throw new Error('Ano inválido');
    }
    if (!Number.isInteger(KM) || KM < 0) {
      throw new Error('KM inválido');
    }

    const [result] = await db.query(
      `INSERT INTO veiculo (placa, modelo, marca, tipo, combustivel, cor, ano, KM) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [placa, modelo, marca, tipo, combustivel, cor, ano, KM]
    );

    return { id: result.insertId, ...veiculoData };
  }

  async atualizarVeiculo(id, veiculoData) {
    const [veiculoExistente] = await db.query('SELECT * FROM veiculo WHERE id = ?', [id]);
    if (!veiculoExistente.length) {
      throw new Error('Veículo não encontrado');
    }

    const dadosAtualizados = {
      ...veiculoExistente[0],
      ...veiculoData
    };

    // Validação ano e KM também aqui
    if ('ano' in veiculoData) {
      if (!Number.isInteger(dadosAtualizados.ano) || dadosAtualizados.ano < 1886) {
        throw new Error('Ano inválido');
      }
    }
    if ('KM' in veiculoData) {
      if (!Number.isInteger(dadosAtualizados.KM) || dadosAtualizados.KM < 0) {
        throw new Error('KM inválido');
      }
    }

    await db.query(
      `UPDATE veiculo SET placa = ?, modelo = ?, marca = ?, tipo = ?, combustivel = ?, cor = ?, ano = ?, KM = ? WHERE id = ?`,
      [
        dadosAtualizados.placa,
        dadosAtualizados.modelo,
        dadosAtualizados.marca,
        dadosAtualizados.tipo,
        dadosAtualizados.combustivel,
        dadosAtualizados.cor,
        dadosAtualizados.ano,
        dadosAtualizados.KM,
        id
      ]
    );

    return { id, ...dadosAtualizados };
  }

  async deletarVeiculo(id) {
    await db.query('DELETE FROM veiculo WHERE id = ?', [id]);
    return true;
  }
}

module.exports = new VeiculoModel();
