const express = require('express');
const router = express.Router();
const DeslocamentoController = require('../controllers/deslocamentoController');

// Rotas para deslocamentos
router.get('/', DeslocamentoController.listarTodos); // Listar todos
router.post('/', DeslocamentoController.criar); // Criar novo
router.put('/:id/finalizar', DeslocamentoController.finalizar); // Finalizar deslocamento
router.put('/:id', DeslocamentoController.editar); // Editar deslocamento
router.delete('/:id', DeslocamentoController.deletar); // Deletar deslocamento
router.get('/buscar', DeslocamentoController.buscarComFiltros); // Busca com filtros

module.exports = router;