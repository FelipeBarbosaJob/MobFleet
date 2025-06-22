// services/veiculoService.ts
import { apiBase } from './apiBase';
import { Veiculo, CreateVeiculoRequest } from '@/types';

export const veiculoService = {
  getVeiculos: async (): Promise<Veiculo[]> => {
    const { data } = await apiBase.makeRequest<Veiculo[]>('/veiculos');
    return data;
  },

  createVeiculo: async (veiculo: CreateVeiculoRequest): Promise<Veiculo> => {
    const { data } = await apiBase.makeRequest('/veiculos', {
      method: 'POST',
      body: JSON.stringify(veiculo),
    });
    return data;
  },

  updateVeiculo: async (id: number, dados: Partial<CreateVeiculoRequest>): Promise<Veiculo> => {
    const { data } = await apiBase.makeRequest(`/veiculos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return data;
  },

  deleteVeiculo: async (id: number): Promise<void> => {
    await apiBase.makeRequest(`/veiculos/${id}`, {
      method: 'DELETE',
    });
  }
};
