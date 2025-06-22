const Veiculo = require('../models/veiculoModel'); // Importa a classe

class VeiculoController {
  async cadastrar(req, res) {
    try {
      const novoVeiculo = await Veiculo.cadastrarCompleto(req.body); // ✅ Método estático
      res.status(201).json({ success: true, data: novoVeiculo });
    } catch (error) {
      console.error('Erro no cadastro:', error);
      res.status(500).json({ success: false, message: 'Erro ao cadastrar veículo', error: error.message });
    }
  }

  // Listar todos
  async listarTodos(req, res) {
    try {
      const veiculos = await Veiculo.listarTodos();
      res.json({ success: true, data: veiculos });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Erro ao listar veículos' });
    }
  }

  // Buscar veículo genérico
  async buscar(req, res) {
    try {
        const { valor } = req.params; // Recebe diretamente o valor (não precisa mais de "tipo")
        const veiculo = await Veiculo.buscarVeiculo(valor);

        if (!veiculo) {
            return res.status(404).json({ success: false, message: 'Veículo não encontrado' });
        }

        res.json({ success: true, data: veiculo });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Erro ao buscar veículo', error: error.message });
    }
  }

  // Atualizar
  async atualizar(req, res) {
    try {
      const veiculoAtualizado = await Veiculo.atualizarVeiculo(req.params.id, req.body);
      res.json({ success: true, data: veiculoAtualizado });
    } catch (error) {
      console.error('Erro na atualização:', error);
      res.status(500).json({ success: false, message: 'Erro ao atualizar veículo', error: error.message });
    }
  }

  // Deletar
  async deletar(req, res) {
    try {
      const success = await Veiculo.deletarVeiculo(req.params.id);
      if (!success) {
        return res.status(404).json({ success: false, message: 'Veículo não encontrado para exclusão' });
      }
      res.json({ success: true, message: 'Veículo excluído com sucesso' });
    } catch (error) {
      console.error('Erro na exclusão:', error);
      res.status(500).json({ success: false, message: 'Erro ao excluir veículo', error: error.message });
    }
  }


}


module.exports = new VeiculoController();
