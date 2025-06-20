const db = require('../db/db');

class VeiculoModel {
  async listarTodos() {
    const [veiculos] = await db.query('SELECT * FROM veiculo');
    return veiculos;
  }

  async buscarVeiculo(valor) {
    const termo = String(valor).trim().toLowerCase();
    const isNumero = !isNaN(termo);

    // Query sem comentários e com sintaxe válida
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
            isNumero ? Number(termo) : 0, // Se não for número, busca por 0 (nunca encontrará)
            `%${termo}%`, // Placa
            `%${termo}%`, // Modelo
            `%${termo}%`  // Marca
        ]
    );

    // Prioriza ID exato se o termo for número
    if (isNumero) {
        const veiculoExato = veiculos.find(v => v.id === Number(termo));
        return veiculoExato || veiculos[0] || null;
    }

    return veiculos.length > 0 ? veiculos : null;
}
  async cadastrarCompleto(veiculoData) {
    const { placa, modelo, marca, tipo, combustivel, cor, ano, KM } = veiculoData;
    const [result] = await db.query(
      'INSERT INTO veiculo (placa, modelo, marca, tipo, combustivel, cor, ano, KM) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [placa, modelo, marca, tipo, combustivel, cor, ano, KM]
    );
    return { id: result.insertId, ...veiculoData };
  }

  async atualizarVeiculo(id, veiculoData) {
      // 1. Busca o veículo atual no banco
      const [veiculoExistente] = await db.query('SELECT * FROM veiculo WHERE id = ?', [id]);
      if (!veiculoExistente) {
          throw new Error('Veículo não encontrado');
      }

      // 2. Mescla os dados existentes com os novos (apenas campos fornecidos)
      const dadosAtualizados = {
          ...veiculoExistente[0],  // Dados atuais do banco
          ...veiculoData           // Campos enviados no body (sobrescreve os existentes)
      };

      // 3. Atualiza no banco
      await db.query(
          'UPDATE veiculo SET placa = ?, modelo = ?, marca = ?, tipo = ?, combustivel = ?, cor = ?, ano = ?, KM = ? WHERE id = ?',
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