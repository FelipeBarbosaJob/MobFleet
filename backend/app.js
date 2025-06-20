const express = require('express');
const cors = require('cors');

const pessoaRoutes = require('./routes/pessoaRoutes');
const veiculoRoutes = require('./routes/veiculoRoutes');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/pessoas', pessoaRoutes);
app.use('/veiculos', veiculoRoutes);

module.exports = app;
