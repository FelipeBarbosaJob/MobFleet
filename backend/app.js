// app.js
const express = require('express');
const pessoaRoutes = require('./routes/pessoaRoutes');
const veiculoRoutes = require('./routes/veiculoRoutes');

const app = express();

app.use(express.json());
app.use('/pessoas', pessoaRoutes);
app.use('/veiculos', veiculoRoutes);

module.exports = app;