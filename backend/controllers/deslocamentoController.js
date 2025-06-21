const DeslocamentoModel = require('../models/deslocamentoModel');
const moment = require('moment');

class DeslocamentoController {
    // Listar todos os deslocamentos
    async listarTodos(req, res) {
        try {
            const deslocamentos = await DeslocamentoModel.todosDeslocamentos();
            res.json(deslocamentos);
        } catch (error) {
            res.status(500).json({ error: 'Erro ao buscar deslocamentos' });
        }
    }

    // Criar novo deslocamento
    async criar(req, res) {
        try {
            const { idPessoa, idVeiculo, kmInicial, dataHoraInicial, observacoes } = req.body;

            // Converte de "DD/MM/YYYY HH:mm:ss" para "YYYY-MM-DD HH:mm:ss" (padrão MySQL)
            const dataHoraInicialMySQL = moment(dataHoraInicial, 'DD/MM/YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss');

            const id = await DeslocamentoModel.crearDeslocamento({ 
                idPessoa, 
                idVeiculo, 
                kmInicial, 
                dataHoraInicial: dataHoraInicialMySQL,  // Envia no formato MySQL
                observacoes 
            });

            res.status(201).json({ id });
        } catch (error) {
            res.status(500).json({ error: 'Erro ao criar deslocamento' });
        }
    }

    // Finalizar deslocamento
    async finalizar(req, res) {
        try {
            const { id } = req.params;
            const { kmFinal, dataHoraFinal, observacoes } = req.body;
            
            if (!kmFinal || !dataHoraFinal) {
                return res.status(400).json({ error: 'Km final e data/hora final são obrigatórios' });
            }

            const affectedRows = await DeslocamentoModel.finalizarDeslocamento(id, { 
                kmFinal, 
                dataHoraFinal, 
                observacoes 
            });

            if (affectedRows === 0) {
                return res.status(404).json({ error: 'Deslocamento não encontrado' });
            }

            res.json({ message: 'Deslocamento finalizado com sucesso' });
        } catch (error) {
            res.status(500).json({ error: error.message || 'Erro ao finalizar deslocamento' });
        }
    }

    // Editar deslocamento
    async editar(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            // Verifica se está tentando atualizar campos de finalização diretamente
            if (updateData.kmFinal || updateData.dataHoraFinal) {
                return res.status(400).json({ 
                    error: 'Use a rota de finalização para atualizar kmFinal e dataHoraFinal' 
                });
            }

            const affectedRows = await DeslocamentoModel.editarDeslocamento(id, updateData);
            
            if (affectedRows === 0) {
                return res.status(404).json({ error: 'Deslocamento não encontrado' });
            }
            
            res.json({ message: 'Deslocamento atualizado com sucesso' });
        } catch (error) {
            res.status(500).json({ error: 'Erro ao atualizar deslocamento' });
        }
    }

    // Deletar deslocamento
    async deletar(req, res) {
        try {
            const { id } = req.params;
            const affectedRows = await DeslocamentoModel.deletarDeslocamento(id);
            
            if (affectedRows === 0) {
                return res.status(404).json({ error: 'Deslocamento não encontrado' });
            }
            
            res.json({ message: 'Deslocamento excluído com sucesso' });
        } catch (error) {
            res.status(500).json({ error: 'Erro ao excluir deslocamento' });
        }
    }

    // Buscar deslocamento com filtros
    async buscarComFiltros(req, res) {
        try {
            const { id, nomePessoa, nomeVeiculo } = req.query;
            const filtro = { id, nomePessoa, nomeVeiculo };
            
            // Converter id para número se existir
            if (filtro.id) filtro.id = parseInt(filtro.id);
            
            const resultado = await DeslocamentoModel.buscarDeslocamentoFiltrado(filtro);
            
            if (!resultado) {
                return res.status(404).json({ message: 'Nenhum deslocamento encontrado' });
            }
            
            res.json(resultado);
        } catch (error) {
            res.status(500).json({ error: 'Erro ao buscar deslocamentos' });
        }
    }
}

module.exports = new DeslocamentoController();