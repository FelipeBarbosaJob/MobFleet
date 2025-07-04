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

            // Validação da data/hora
            if (!dataHoraInicial) {
                return res.status(400).json({ error: 'Data/hora inicial é obrigatória' });
            }

            // Converter para objeto moment com validação
            const dataHoraMoment = moment(dataHoraInicial, 'DD/MM/YYYY HH:mm:ss', true); // strict mode
            if (!dataHoraMoment.isValid()) {
                return res.status(400).json({ 
                    error: 'Formato de data/hora inválido. Use DD/MM/YYYY HH:mm:ss',
                    valorRecebido: dataHoraInicial
                });
            }

            // Formatar para MySQL (com fuso horário correto)
            const dataHoraInicialMySQL = dataHoraMoment.format('YYYY-MM-DD HH:mm:ss');

            const id = await DeslocamentoModel.crearDeslocamento({ 
                idPessoa, 
                idVeiculo, 
                kmInicial, 
                dataHoraInicial: dataHoraInicialMySQL,
                observacoes 
            });

            res.status(201).json({ id });
        } catch (error) {
            console.error('Erro ao criar deslocamento:', error);
            res.status(500).json({ error: error.message || 'Erro ao criar deslocamento' });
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

    async editar(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            // 1️⃣ Validação básica do ID
            if (!id || isNaN(id)) {
                return res.status(400).json({ error: 'ID do deslocamento inválido' });
            }

            // 2️⃣ Verifica se há dados para atualizar
            if (!updateData || Object.keys(updateData).length === 0) {
                return res.status(400).json({ error: 'Nenhum dado fornecido para atualização' });
            }

            // 3️⃣ Define campos editáveis (todos podem ser alterados, mesmo após finalizado)
            const camposPermitidos = [
                'idPessoa', 
                'idVeiculo', 
                'kmInicial', 
                'dataHoraInicial', 
                'kmFinal', 
                'dataHoraFinal', 
                'observacoes'
            ];

            // 4️⃣ Filtra apenas campos permitidos (evita SQL injection ou campos inválidos)
            const dadosFiltrados = {};
            Object.keys(updateData).forEach(campo => {
                if (camposPermitidos.includes(campo)) {
                    dadosFiltrados[campo] = updateData[campo];
                }
            });

            // 5️⃣ Se nenhum campo válido foi enviado
            if (Object.keys(dadosFiltrados).length === 0) {
                return res.status(400).json({ 
                    error: 'Nenhum campo permitido para atualização foi fornecido',
                    camposPermitidos 
                });
            }

            // 6️⃣ Chama o Model para atualizar
            const affectedRows = await DeslocamentoModel.editarDeslocamento(id, dadosFiltrados);
            
            if (affectedRows === 0) {
                return res.status(404).json({ error: 'Deslocamento não encontrado ou nenhum dado foi alterado' });
            }
            
            // 7️⃣ Retorna sucesso
            res.json({ 
                message: 'Deslocamento atualizado com sucesso',
                camposAtualizados: Object.keys(dadosFiltrados) 
            });
        } catch (error) {
            console.error('Erro ao atualizar deslocamento:', error);
            res.status(500).json({ error: 'Erro interno ao atualizar deslocamento' });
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

    // Controller de Deslocamento
    async buscarComFiltros(req, res) {
        try {
            const { id, nomePessoa, nomeVeiculo } = req.query;
            const filtro = { id, nomePessoa, nomeVeiculo };
            
            if (filtro.id) filtro.id = parseInt(filtro.id);
            
            const resultado = await DeslocamentoModel.buscarDeslocamentoFiltrado(filtro);
            
            if (!resultado || resultado.length === 0) {
                return res.status(200).json({ 
                    success: true,  // Indica que a requisição foi bem-sucedida
                    isEmpty: true,  // Flag específica para "sem dados"
                    message: 'Nenhum deslocamento encontrado. Faça seu primeiro deslocamento!',
                    data: []        // Array vazio para evitar undefined
                });
            }
            
            res.status(200).json({ 
                success: true,
                data: resultado 
            });
        } catch (error) {
            res.status(500).json({ 
                success: false,
                error: 'Erro interno ao buscar deslocamentos' 
            });
        }
    }
}

module.exports = new DeslocamentoController();