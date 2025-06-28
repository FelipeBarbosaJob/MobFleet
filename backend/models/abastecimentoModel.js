const db = require('../db/db');

class AbastecimentoModel {
  async listarTodos() {
    const [abastecimentos] = await db.query('SELECT * FROM abastecimento');
    return abastecimentos;
  }

    async buscar(id, tipo = 'abastecimento') {
    if (tipo === 'veiculo') {
        const [result] = await db.query('SELECT * FROM abastecimento WHERE idVeiculo = ?', [id]);
        return result.length ? result : null;
    }

    // busca por ID de abastecimento
    const [result] = await db.query('SELECT * FROM abastecimento WHERE id = ?', [id]);
    return result.length ? result[0] : null;
  }

  async cadastrar(abastecimento) {
  const {
    idVeiculo,
    tipoCombustivel,
    unidade,
    valorAbastecido,
    quantidade,
    dataAbastecimento,
    observacoes
  } = abastecimento;

  // 🔍 Buscar o KM atual do veículo selecionado
  const [veiculoResult] = await db.query('SELECT KM FROM veiculo WHERE id = ?', [idVeiculo]);

  if (!veiculoResult.length) {
    throw new Error('Veículo não encontrado');
  }

  const ultimoKm = veiculoResult[0].KM; // KM atual do veículo

  const [result] = await db.query(
    `INSERT INTO abastecimento 
    (idVeiculo, tipoCombustivel, unidade, valorAbastecido, quantidade, dataAbastecimento, ultimoKm, observacoes) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      idVeiculo,
      tipoCombustivel,
      unidade,
      valorAbastecido,
      quantidade,
      dataAbastecimento,
      ultimoKm,
      observacoes
    ]
  );

    return {
        id: result.insertId,
        idVeiculo,
        tipoCombustivel,
        unidade,
        valorAbastecido,
        quantidade,
        dataAbastecimento,
        ultimoKm,
        observacoes
    };
  }


  async atualizar(id, dados) {
    const abastecimentoExistente = await this.buscarPorId(id);
    if (!abastecimentoExistente) {
      throw new Error('Abastecimento não encontrado');
    }

    const {
      idVeiculo,
      tipoCombustivel,
      unidade,
      valorAbastecido,
      quantidade,
      dataAbastecimento,
      ultimoKm,
      observacoes
    } = { ...abastecimentoExistente, ...dados };

    await db.query(
      `UPDATE abastecimento 
       SET idVeiculo = ?, tipoCombustivel = ?, unidade = ?, valorAbastecido = ?, 
           quantidade = ?, dataAbastecimento = ?, ultimoKm = ?, observacoes = ?
       WHERE id = ?`,
      [
        idVeiculo,
        tipoCombustivel,
        unidade,
        valorAbastecido,
        quantidade,
        dataAbastecimento,
        ultimoKm,
        observacoes,
        id
      ]
    );

    return {
      id,
      idVeiculo,
      tipoCombustivel,
      unidade,
      valorAbastecido,
      quantidade,
      dataAbastecimento,
      ultimoKm,
      observacoes
    };
  }

  async deletar(id) {
    await db.query('DELETE FROM abastecimento WHERE id = ?', [id]);
    return true;
  }
}

module.exports = new AbastecimentoModel();
