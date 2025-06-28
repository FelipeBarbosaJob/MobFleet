const abastecimentoModel = require('../models/abastecimentoModel');

class AbastecimentoController {
  // Listar todos os abastecimentos
  async listarTodos(req, res) {
    try {
      const lista = await abastecimentoModel.listarTodos();
      res.json(lista);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  // Buscar por ID de abastecimento ou por veículo (com ?tipo=veiculo)
  async buscar(req, res) {
    try {
      const { id } = req.params;
      const { tipo } = req.query; // tipo=veiculo ou tipo=abastecimento

      const resultado = await abastecimentoModel.buscar(id, tipo);

      if (!resultado || (Array.isArray(resultado) && resultado.length === 0)) {
        return res.status(404).json({ error: 'Não encontrado' });
      }

      res.json(resultado);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  // Cadastrar novo abastecimento (último KM puxado automaticamente)
  async cadastrar(req, res) {
    try {
      const dados = req.body;
      const novo = await abastecimentoModel.cadastrar(dados);
      res.status(201).json(novo);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Atualizar abastecimento existente
  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const dados = req.body;

      const atualizado = await abastecimentoModel.atualizar(id, dados);
      res.json(atualizado);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }

  // Deletar abastecimento
  async deletar(req, res) {
    try {
      const { id } = req.params;
      await abastecimentoModel.deletar(id);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}

module.exports = new AbastecimentoController();
