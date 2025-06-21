const pool = require('../db/db');
const { hashPassword } = require('../utils/authUtils'); // Adicione esta utilidade para hash de senha

class PessoaModel {
  // Cadastro completo (existente)
  async cadastrarCompleto(dados) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Cadastra pessoa
      const [pessoa] = await conn.execute(
        `INSERT INTO pessoa (nome, cpf, telefone) VALUES (?, ?, ?)`,
        [dados.nome, dados.cpf, dados.telefone]
      );
      const pessoaId = pessoa.insertId;

      // 2. Cadastra tipo
      await conn.execute(
        `INSERT INTO tipo_pessoa (tipo, idPessoa) VALUES (?, ?)`,
        [dados.tipoPessoa, pessoaId]
      );

      // 3. Cadastra CNH 
      if (dados.categoriaCnh) {
        await conn.execute(
          `INSERT INTO cnh (categoria, idPessoa) VALUES (?, ?)`,
          [dados.categoriaCnh, pessoaId]
        );
      }

      // 4. Cadastra credencial (
      if (dados.email) {
        const hashedPassword = await hashPassword(dados.senha);
        await conn.execute(
          `INSERT INTO credencial (idPessoa, email, senha, ativo) VALUES (?, ?, ?, ?)`,
          [pessoaId, dados.email, hashedPassword, true]
        );
      }

      await conn.commit();
      return pessoaId;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

    // Listar todas as pessoas
  async listarTodos() {
      const [rows] = await pool.execute(
        `SELECT p.*, tp.tipo, c.categoria, cr.email, cr.ativo
        FROM pessoa p
        LEFT JOIN tipo_pessoa tp ON p.id = tp.idPessoa
        LEFT JOIN cnh c ON p.id = c.idPessoa
        LEFT JOIN credencial cr ON p.id = cr.idPessoa`
      );
      return rows;
    }

  // Buscar pessoa por ID, CPF, e-mail ou nome
  async buscarPessoa({ tipoBusca, valor }) {
    let whereClause = '';
    let params = [];

    switch (tipoBusca) {
      case 'id':
        whereClause = 'p.id = ?';
        params = [valor];
        break;
      case 'cpf':
        whereClause = 'p.cpf = ?';
        params = [valor];
        break;
      case 'email':
        whereClause = 'cr.email = ?';
        params = [valor];
        break;
      case 'nome':
        whereClause = 'p.nome LIKE ?';
        params = [`%${valor}%`];
        break;
      default:
        throw new Error('Tipo de busca inválido');
    }

    const [rows] = await pool.execute(
      `SELECT p.*, tp.tipo, c.categoria, cr.email, cr.ativo
      FROM pessoa p
      LEFT JOIN tipo_pessoa tp ON p.id = tp.idPessoa
      LEFT JOIN cnh c ON p.id = c.idPessoa
      LEFT JOIN credencial cr ON p.id = cr.idPessoa
      WHERE ${whereClause}`,
      params
    );

    // Se for busca por nome, pode retornar vários
    if (tipoBusca === 'nome') return rows;

    // Para os outros, retorna apenas o primeiro resultado
    return rows[0];
  }

  // Atualizar cadastro completo
  async atualizarCadastro(id, dados) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Atualiza dados da pessoa
      await conn.execute(
        `UPDATE pessoa SET nome = ?, cpf = ?, telefone = ? WHERE id = ?`,
        [dados.nome, dados.cpf, dados.telefone, id]
      );

      // 2. Atualiza tipo de pessoa
      await conn.execute(
        `UPDATE tipo_pessoa SET tipo = ? WHERE idPessoa = ?`,
        [dados.tipoPessoa, id]
      );

      // 3. Atualiza CNH (se enviada)
      if (dados.categoriaCnh) {
        await conn.execute(
          `UPDATE cnh SET categoria = ? WHERE idPessoa = ?`,
          [dados.categoriaCnh, id]
        );
      }

      // 4. Atualiza credencial (se houver algum campo enviado)
      if (dados.email || dados.senha || typeof dados.ativo === 'boolean') {
        let query = `UPDATE credencial SET`;
        const updates = [];
        const params = [];

        if (dados.email) {
          updates.push(`email = ?`);
          params.push(dados.email);
        }

        if (dados.senha) {
          updates.push(`senha = ?`);
          params.push(await hashPassword(dados.senha));
        }

        if (typeof dados.ativo === 'boolean') {
          updates.push(`ativo = ?`);
          params.push(dados.ativo);
        }

        query += ` ${updates.join(', ')} WHERE idPessoa = ?`;
        params.push(id);

        await conn.execute(query, params);
      }

      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }


  // Deletar cadastro (cascade via FK vai limpar as tabelas relacionadas)
  async deletarCadastro(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      
      // A deleção em cascata vai limpar tipo_pessoa, cnh e credencial
      await conn.execute(`DELETE FROM pessoa WHERE id = ?`, [id]);
      
      await conn.commit();
      return true;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }
}

module.exports = new PessoaModel();