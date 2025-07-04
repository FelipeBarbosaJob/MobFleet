const db = require('../db/db');

class DeslocamentoModel {
    
    async todosDeslocamentos() {
    const [rows] = await db.query(`
        SELECT 
            d.*, 
            DATE_FORMAT(d.dataHoraInicial, '%d/%m/%Y %H:%i:%s') AS dataHoraInicialBR,
            DATE_FORMAT(d.dataHoraFinal, '%d/%m/%Y %H:%i:%s') AS dataHoraFinalBR,
            p.nome AS nomePessoa,
            v.placa AS placaVeiculo,
            v.modelo AS modeloVeiculo
        FROM deslocamento d
        LEFT JOIN pessoa p ON d.idPessoa = p.id
        LEFT JOIN veiculo v ON d.idVeiculo = v.id
        ORDER BY d.dataHoraInicial DESC
    `);
    return rows;
    }


    async buscarDeslocamento(id) {
        const [rows] = await db.query('SELECT * FROM deslocamento WHERE id = ?', [id]);
        return rows[0];
    }       


    async crearDeslocamento({ idPessoa, idVeiculo, kmInicial, dataHoraInicial, observacoes }) {
    console.log('Dados recebidos para criação:', { 
        idPessoa, idVeiculo, kmInicial, dataHoraInicial, observacoes 
    }); 
    // Verifica se a pessoa já está em um deslocamento ativo
    const [pessoaEmUso] = await db.query(
        'SELECT id FROM deslocamento WHERE idPessoa = ? AND dataHoraFinal IS NULL',
        [idPessoa]
    );
    if (pessoaEmUso.length > 0) {
        throw new Error('Esta pessoa já está em um deslocamento em andamento.');
    }

    // Verifica se o veículo já está em um deslocamento ativo
    const [veiculoEmUso] = await db.query(
        'SELECT id FROM deslocamento WHERE idVeiculo = ? AND dataHoraFinal IS NULL',
        [idVeiculo]
    );
    if (veiculoEmUso.length > 0) {
        throw new Error('Este veículo já está em um deslocamento em andamento.');
    }

    // Busca o KM atual do veículo
    const [veiculoInfo] = await db.query(
        'SELECT KM FROM veiculo WHERE id = ?',
        [idVeiculo]
    );
    if (veiculoInfo.length === 0) {
        throw new Error('Veículo não encontrado.');
    }

    const kmAtual = veiculoInfo[0].KM;

    if (kmInicial < kmAtual) {
        throw new Error(`O KM inicial informado (${kmInicial}) não pode ser menor que o KM atual do veículo (${kmAtual}).`);
    }

    // Insere o deslocamento
    const [result] = await db.query(
        'INSERT INTO deslocamento (idPessoa, idVeiculo, kmInicial, dataHoraInicial, observacoes) VALUES (?, ?, ?, ?, ?)',
        [idPessoa, idVeiculo, kmInicial, dataHoraInicial, observacoes]
    );

    return result.insertId;
    }
      


    async finalizarDeslocamento(id, { kmFinal, dataHoraFinal, observacoes }) {
    // Busca deslocamento existente
    const deslocamento = await this.buscarDeslocamento(id);
    if (!deslocamento) {
        throw new Error('Deslocamento não encontrado');
    }

    const deslocamentoKM = kmFinal - deslocamento.kmInicial;

    // Atualiza deslocamento
    const [result] = await db.query(
        'UPDATE deslocamento SET kmFinal = ?, dataHoraFinal = ?, observacoes = ?, deslocamentoKM = ? WHERE id = ?',
        [kmFinal, dataHoraFinal, observacoes, deslocamentoKM, id]
    );

    // Atualiza KM do veículo
    await db.query(
        'UPDATE veiculo SET KM = ? WHERE id = ?',
        [kmFinal, deslocamento.idVeiculo]
    );

    return result.affectedRows;
    }

    //
    async editarDeslocamento(id, camposParaAtualizar) {
        // Extrai apenas os campos que foram fornecidos no objeto
        const { 
            idPessoa, 
            idVeiculo, 
            kmInicial, 
            dataHoraInicial, 
            kmFinal, 
            dataHoraFinal, 
            observacoes 
        } = camposParaAtualizar;

        const [result] = await db.query(
            `UPDATE deslocamento SET 
                idPessoa = COALESCE(?, idPessoa),
                idVeiculo = COALESCE(?, idVeiculo),
                kmInicial = COALESCE(?, kmInicial),
                dataHoraInicial = COALESCE(?, dataHoraInicial),
                kmFinal = COALESCE(?, kmFinal),
                dataHoraFinal = COALESCE(?, dataHoraFinal),
                observacoes = COALESCE(?, observacoes)
            WHERE id = ?`,
            [idPessoa, idVeiculo, kmInicial, dataHoraInicial, kmFinal, dataHoraFinal, observacoes, id]
        );
        return result.affectedRows;
}

    async deletarDeslocamento(id) {
        const [result] = await db.query('DELETE FROM deslocamento WHERE id = ?', [id]);
        return result.affectedRows;
    }

    async buscarDeslocamentoFiltrado(filtro) {
        const { id, nomePessoa, nomeVeiculo } = filtro;
        
        let query = `
        SELECT d.*, 
                p.nome AS nomePessoa,
                v.placa AS placaVeiculo,
                v.modelo AS modeloVeiculo
        FROM deslocamento d
        LEFT JOIN pessoa p ON d.idPessoa = p.id
        LEFT JOIN veiculo v ON d.idVeiculo = v.id
        WHERE 1=1
        `;
        
        const params = [];
        
        // Filtro por ID exato do deslocamento
        if (id !== undefined) {
            query += ' AND d.id = ?';
            params.push(id);
        }
        
        // Filtro por nome da pessoa (busca parcial case-insensitive)
        if (nomePessoa !== undefined) {
            query += ' AND LOWER(p.nome) LIKE LOWER(?)';
            params.push(`%${nomePessoa}%`);
        }
        
        // Filtro por nome/modelo do veículo (busca parcial case-insensitive)
        if (nomeVeiculo !== undefined) {
            query += ' AND (LOWER(v.modelo) LIKE LOWER(?) OR LOWER(v.marca) LIKE LOWER(?))';
            params.push(`%${nomeVeiculo}%`);
            params.push(`%${nomeVeiculo}%`);
        }
        
        query += ' ORDER BY d.dataHoraInicial DESC';
        
        const [deslocamentos] = await db.query(query, params);
        
        // Se filtrar por ID, retorna apenas o deslocamento específico
        if (id !== undefined) {
            return deslocamentos.length > 0 ? deslocamentos[0] : null;
        }
        
        return deslocamentos.length > 0 ? deslocamentos : null;
    }
}

module.exports = new DeslocamentoModel();