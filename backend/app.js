// app.js
const express = require('express');
const pessoaRoutes = require('./routes/pessoaRoutes');

const app = express();

app.use(express.json());
app.use('/pessoas', pessoaRoutes);

module.exports = app;