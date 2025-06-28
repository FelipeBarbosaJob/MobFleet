const express = require('express');
const router = express.Router();
const abastecimentoastecimentoController = require('../controllers/abastecimentoController');

// Listar todos os abastecimentos
router.get('/', abastecimentoastecimentoController.listarTodos);

// Buscar por ID do abastecimento ou por veículo (ex: /abastecimentos/:id?tipo=veiculo)
router.get('/:id', abastecimentoastecimentoController.buscar);

// Cadastrar novo abastecimento
router.post('/', abastecimentoastecimentoController.cadastrar);

// Atualizar abastecimento existente
router.put('/:id', abastecimentoastecimentoController.atualizar);

// Deletar abastecimento
router.delete('/:id', abastecimentoastecimentoController.deletar);

module.exports = router;
