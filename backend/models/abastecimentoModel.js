const db = require('../db/db');

class AbastecimentoModel {
    async listarTodos() {
    const [abastecimentos] = await db.query(`
        SELECT a.*, v.placa AS placaVeiculo, v.modelo AS modeloVeiculo 
        FROM abastecimento a
        INNER JOIN veiculo v ON a.idVeiculo = v.id
    `);
    return abastecimentos;
    }

    async buscar(id, tipo = 'abastecimento') {
    if (tipo === 'veiculo') {
        const [result] = await db.query(`
        SELECT a.*, v.placa AS placaVeiculo, v.modelo AS modeloVeiculo 
        FROM abastecimento a
        INNER JOIN veiculo v ON a.idVeiculo = v.id
        WHERE a.idVeiculo = ?
        `, [id]);
        return result.length ? result : null;
    }

    // busca por ID de abastecimento
    const [result] = await db.query(`
        SELECT a.*, v.placa AS placaVeiculo, v.modelo AS modeloVeiculo 
        FROM abastecimento a
        INNER JOIN veiculo v ON a.idVeiculo = v.id
        WHERE a.id = ?
    `, [id]);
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

    // 🔍 Buscar o KM atual e dados do veículo selecionado
    const [veiculoResult] = await db.query('SELECT KM, placa, modelo FROM veiculo WHERE id = ?', [idVeiculo]);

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

    // Retornar também os dados do veículo
    return {
        id: result.insertId,
        idVeiculo,
        tipoCombustivel,
        unidade,
        valorAbastecido,
        quantidade,
        dataAbastecimento,
        ultimoKm,
        observacoes,
        placaVeiculo: veiculoResult[0].placa,
        modeloVeiculo: veiculoResult[0].modelo
    };
    }

    async atualizar(id, dados) {
    // Lista de campos permitidos para atualizar
    const camposPermitidos = [
        'idVeiculo',
        'tipoCombustivel',
        'unidade',
        'valorAbastecido',
        'quantidade',
        'dataAbastecimento',
        'observacoes'
    ];

    const camposParaAtualizar = [];
    const valores = [];

    // ✅ Atualização parcial: apenas campos válidos e modificados são considerados
    for (const [campo, valor] of Object.entries(dados)) {
        if (
        valor !== undefined &&
        valor !== null &&
        valor !== '' &&
        camposPermitidos.includes(campo)
        ) {
        camposParaAtualizar.push(`${campo} = ?`);
        valores.push(valor);
        }
    }

    // ⚠️ Nenhum campo válido fornecido
    if (camposParaAtualizar.length === 0) {
        const camposInvalidos = Object.keys(dados).filter(c => !camposPermitidos.includes(c));
        throw new Error(
        `Nenhum campo válido fornecido para atualização.` +
        (camposInvalidos.length > 0
            ? ` Campos inválidos: ${camposInvalidos.join(', ')}.`
            : '')
        );
    }

    // 🛠 Monta a query dinamicamente
    const query = `
        UPDATE abastecimento 
        SET ${camposParaAtualizar.join(', ')}
        WHERE id = ?
    `;
    valores.push(id); // adiciona ID no final para o WHERE

    // 💾 Executa a atualização no banco
    await db.query(query, valores);

    // 🔁 Retorna os dados atualizados
    return this.buscar(id);
    }


  async deletar(id) {
    await db.query('DELETE FROM abastecimento WHERE id = ?', [id]);
    return true;
  }
}

module.exports = new AbastecimentoModel();
