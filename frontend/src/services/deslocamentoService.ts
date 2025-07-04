import { baseService } from './baseService'
import { Deslocamento, CreateDeslocamentoRequest, FinalizarDeslocamentoRequest } from '@/types';

const mapDeslocamento = (data: any): Deslocamento => ({
  id: data.id,
  idPessoa: data.idPessoa || data.id_pessoa || 0,
  idVeiculo: data.idVeiculo || data.id_veiculo || 0,
  kmInicial: data.kmInicial || data.km_inicial || 0,
  dataHoraInicial: data.dataHoraInicial
    ? new Date(data.dataHoraInicial)
    : data.data_hora_inicial
    ? new Date(data.data_hora_inicial)
    : new Date(),
  kmFinal: data.kmFinal || data.km_final || undefined,
  dataHoraFinal: data.dataHoraFinal
    ? new Date(data.dataHoraFinal)
    : data.data_hora_final
    ? new Date(data.data_hora_final)
    : null,
  observacoes: data.observacoes || data.observations || '',
  deslocamentoKM: data.deslocamentoKM || data.deslocamento_km || undefined,
  nomePessoa: data.nomePessoa || data.nome_pessoa || undefined,
  placaVeiculo: data.placaVeiculo || data.placa_veiculo || undefined,
  modeloVeiculo: data.modeloVeiculo || data.modelo_veiculo || undefined,
});

export const deslocamentoService = {
  async getDeslocamentos(): Promise<Deslocamento[]> {
    const response = await baseService.makeRequest('/deslocamentos');
    const data = response.data;
    return Array.isArray(data) ? data.map(mapDeslocamento) : [mapDeslocamento(data)];
  },

  async buscarDeslocamento(id: number): Promise<Deslocamento> {
    const response = await baseService.makeRequest(`/deslocamentos/${id}`);
    return mapDeslocamento(response.data);
  },

  async buscarDeslocamentosFiltrados(filtro: {
    id?: number;
    nomePessoa?: string;
    nomeVeiculo?: string;
  }): Promise<Deslocamento[]> {
    const queryParams = new URLSearchParams();
    if (filtro.id) queryParams.append('id', filtro.id.toString());
    if (filtro.nomePessoa) queryParams.append('nomePessoa', filtro.nomePessoa);
    if (filtro.nomeVeiculo) queryParams.append('nomeVeiculo', filtro.nomeVeiculo);

    const response = await baseService.makeRequest(`/deslocamentos/buscar?${queryParams.toString()}`);
    const data = response.data;
    return Array.isArray(data) ? data.map(mapDeslocamento) : [mapDeslocamento(data)];
  },

  async verificarPessoaEmDeslocamento(idPessoa: number): Promise<boolean> {
    const deslocamentos = await deslocamentoService.getDeslocamentos();
    return deslocamentos.some(d => d.idPessoa === idPessoa && !d.dataHoraFinal);
  },

  async verificarVeiculoEmDeslocamento(idVeiculo: number): Promise<boolean> {
    const deslocamentos = await deslocamentoService.getDeslocamentos();
    return deslocamentos.some(d => d.idVeiculo === idVeiculo && !d.dataHoraFinal);
  },

  async createDeslocamento(data: CreateDeslocamentoRequest): Promise<Deslocamento> {
    const pessoaEmDeslocamento = await deslocamentoService.verificarPessoaEmDeslocamento(data.idPessoa || 0);
    if (pessoaEmDeslocamento) throw new Error('Esta pessoa já possui um deslocamento em andamento');

    const veiculoEmDeslocamento = await deslocamentoService.verificarVeiculoEmDeslocamento(data.idVeiculo);
    if (veiculoEmDeslocamento) throw new Error('Este veículo já possui um deslocamento em andamento');

    const response = await baseService.makeRequest('/deslocamentos', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return mapDeslocamento(response.data);
  },

  async finalizarDeslocamento(id: number, data: FinalizarDeslocamentoRequest): Promise<Deslocamento> {
    const response = await baseService.makeRequest(`/deslocamentos/${id}/finalizar`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, id }),
    });

    return mapDeslocamento(response.data);
  },

  async updateDeslocamento(id: number, data: Partial<CreateDeslocamentoRequest>): Promise<Deslocamento> {
    const response = await baseService.makeRequest(`/deslocamentos/${id}/editar`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return mapDeslocamento(response.data);
  },

  async deleteDeslocamento(id: number): Promise<void> {
    await baseService.makeRequest(`/deslocamentos/${id}`, {
      method: 'DELETE',
    });
  },

  async getHistoricoDeslocamentosPessoa(idPessoa: number): Promise<Deslocamento[]> {
    const deslocamentos = await deslocamentoService.getDeslocamentos();
    return deslocamentos.filter(d => d.idPessoa === idPessoa);
  },

  async getHistoricoDeslocamentosVeiculo(idVeiculo: number): Promise<Deslocamento[]> {
    const deslocamentos = await deslocamentoService.getDeslocamentos();
    return deslocamentos.filter(d => d.idVeiculo === idVeiculo);
  },
};
