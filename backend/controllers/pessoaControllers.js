const pessoaModel = require('../models/pessoaModels');

class PessoaController {
  // Cadastro
  async cadastrar(req, res) {
    try {
      const pessoaId = await pessoaModel.cadastrarCompleto(req.body);
      const pessoa = await pessoaModel.buscarPessoa({ tipoBusca: 'id', valor: pessoaId });

      res.status(201).json({ success: true, data: pessoa });
    } catch (error) {
      console.error('Erro no cadastro:', error);
      res.status(500).json({ success: false, message: 'Erro ao cadastrar pessoa', error: error.message });
    }
  }

  // Listar todos
  async listarTodos(req, res) {
    try {
      const pessoas = await pessoaModel.listarTodos();
      res.json({ success: true, data: pessoas });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Erro ao listar pessoas' });
    }
  }

  // Buscar pessoa genérica
  async buscar(req, res) {
    try {
      const { tipo, valor } = req.params;

      const pessoa = await pessoaModel.buscarPessoa({ tipoBusca: tipo, valor });

      if (!pessoa || (Array.isArray(pessoa) && pessoa.length === 0)) {
        return res.status(404).json({ success: false, message: 'Pessoa não encontrada' });
      }

      res.json({ success: true, data: pessoa });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Erro ao buscar pessoa', error: error.message });
    }
  }

  // Atualizar
async atualizar(req, res) {
  try {
    const success = await pessoaModel.atualizarCadastro(req.params.id, req.body);
    if (!success) {
      return res.status(404).json({
        success: false,
        message: 'Pessoa não encontrada para atualização'
      });
    }

    const pessoaAtualizada = await pessoaModel.buscarPessoa({
      tipoBusca: 'id',
      valor: req.params.id
    });

    res.json({
      success: true,
      data: pessoaAtualizada
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erro ao atualizar pessoa',
      error: error.message
    });
  }
}

  // Deletar
  async deletar(req, res) {
    try {
      const success = await pessoaModel.deletarCadastro(req.params.id);
      if (!success) {
        return res.status(404).json({ success: false, message: 'Pessoa não encontrada para exclusão' });
      }
      res.json({ success: true, message: 'Pessoa deletada com sucesso' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Erro ao deletar pessoa', error: error.message });
    }
  }
}

module.exports = new PessoaController();
