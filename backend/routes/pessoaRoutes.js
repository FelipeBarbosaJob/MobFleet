const express = require('express');
const router = express.Router();
const pessoaController = require('../controllers/pessoaControllers');

// Cadastrar nova pessoa
router.post('/', pessoaController.cadastrar);

// Listar todas as pessoas
router.get('/', pessoaController.listarTodos);

// Buscar pessoa por ID, CPF, e-mail ou nome
router.get('/buscar/:tipo/:valor', pessoaController.buscar);

// Atualizar cadastro completo (inclusive ativar/desativar)
router.put('/:id', pessoaController.atualizar);

// Deletar cadastro
router.delete('/:id', pessoaController.deletar);


module.exports = router;