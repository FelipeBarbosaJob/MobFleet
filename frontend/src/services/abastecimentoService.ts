import { Abastecimento, CreateAbastecimentoRequest, UpdateAbastecimentoRequest} from '../types/index';
import { baseService } from './baseService';

function mapAbastecimento(data: any): Abastecimento {
  return {
    id: data.id,
    idVeiculo: data.idVeiculo || data.id_veiculo || 0,
    tipoCombustivel: data.tipoCombustivel || data.tipo_combustivel || '',
    unidade: data.unidade || '',
    valorAbastecido: data.valorAbastecido || data.valor_abastecido || 0,
    quantidade: data.quantidade || 0,
    dataAbastecimento: new Date(data.dataAbastecimento || data.data_abastecimento || new Date()),
    ultimoKm: data.ultimoKm || data.ultimo_km || 0,
    observacoes: data.observacoes || '',
    placaVeiculo: data.placaVeiculo || data.placa_veiculo,
    modeloVeiculo: data.modeloVeiculo || data.modelo_veiculo,
  };
}

export const abastecimentoService = {
  async getAbastecimentos(): Promise<Abastecimento[]> {
    const response = await baseService.makeRequest('/abastecimentos');
    const dados = response.data;
    const abastecimentos = Array.isArray(dados) ? dados.map(mapAbastecimento) : [mapAbastecimento(dados)];
    
    // Buscar dados dos veículos para cada abastecimento
    for (const abastecimento of abastecimentos) {
      if (abastecimento.idVeiculo && !abastecimento.placaVeiculo) {
        try {
          const veiculo = await baseService.makeRequest(`/veiculos/${abastecimento.idVeiculo}`);
          abastecimento.placaVeiculo = veiculo.data.placa;
          abastecimento.modeloVeiculo = veiculo.data.modelo;
        } catch (error) {
          console.error('Erro ao buscar veículo', error);
        }
      }
    }
    
    return abastecimentos;
  },

  async buscarAbastecimento(id: number, tipo?: 'veiculo' | 'abastecimento'): Promise<Abastecimento | Abastecimento[]> {
    const url = tipo ? `/abastecimentos/${id}?tipo=${tipo}` : `/abastecimentos/${id}`;
    const response = await baseService.makeRequest(url);
    
    if (Array.isArray(response.data)) {
      return response.data.map(mapAbastecimento);
    }
    return mapAbastecimento(response.data);
  },

  async createAbastecimento(data: CreateAbastecimentoRequest): Promise<Abastecimento> {
    const response = await baseService.makeRequest('/abastecimentos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return mapAbastecimento(response.data);
  },

  async updateAbastecimento(id: number, data: UpdateAbastecimentoRequest): Promise<Abastecimento> {
    const response = await baseService.makeRequest(`/abastecimentos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return mapAbastecimento(response.data);
  },

  async deleteAbastecimento(id: number): Promise<void> {
    await baseService.makeRequest(`/abastecimentos/${id}`, { method: 'DELETE' });
  },
};