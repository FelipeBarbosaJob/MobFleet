const express = require('express');
const router = express.Router();
const veiculoController = require('../controllers/veiculoController');

 // Listar todos os veículos
// Rotas GET
router.get('/', veiculoController.listarTodos);

// Buscar veículo por ID, placa, modelo ou marca
// Rotas GET
router.get('/buscar/:valor', veiculoController.buscar);

// Cadastrar novo veículo
// Rotas POST
router.post('/', veiculoController.cadastrar); 

// Atualizar veículo
// Rotas PUT
router.put('/:id', veiculoController.atualizar); 

// Deletar veículo
// Rotas DELETE
router.delete('/:id', veiculoController.deletar); 
// Exportar o router para uso no servidor principal

module.exports = router;