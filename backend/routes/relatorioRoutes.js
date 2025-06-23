const express = require('express');
const router = express.Router();
const RelatorioController = require('../controllers/relatorioController');

router.get('/exportar-excel', RelatorioController.exportarDeslocamentosExcel);

module.exports = router;
