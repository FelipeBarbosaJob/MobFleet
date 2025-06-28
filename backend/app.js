const express = require('express');
const cors = require('cors');

const pessoaRoutes = require('./routes/pessoaRoutes');
const veiculoRoutes = require('./routes/veiculoRoutes');
const deslocamentoRouter = require('./routes/deslocamentoRoutes');
const loginRouter = require('./routes/loginRoutes');
const relatorioRoutes = require('./routes/relatorioRoutes');
const abastecimentoRoutes = require('./routes/abastecimentoRoutes');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/pessoas', pessoaRoutes);
app.use('/veiculos', veiculoRoutes);
app.use('/deslocamentos', deslocamentoRouter);
app.use('/login', loginRouter);
app.use('/relatorios', relatorioRoutes);
app.use('/abastecimentos', abastecimentoRoutes);



module.exports = app;
