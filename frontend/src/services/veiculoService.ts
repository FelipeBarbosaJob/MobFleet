import { baseService } from './baseService';
import { CreateVeiculoRequest, Veiculo } from '@/types';

export const veiculoService = {
  async getVeiculos(): Promise<Veiculo[]> {
    const response = await baseService.makeRequest('/veiculos');
    return response.data;
  },

  async buscarVeiculo(valor: string | number): Promise<Veiculo> {
    const response = await baseService.makeRequest(`/veiculos/buscar/${valor}`);
    return response.data;
  },

  async createVeiculo(data: CreateVeiculoRequest): Promise<Veiculo> {
    const response = await baseService.makeRequest('/veiculos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async updateVeiculo(id: number, data: Partial<CreateVeiculoRequest>): Promise<Veiculo> {
    const response = await baseService.makeRequest(`/veiculos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  async deleteVeiculo(id: number): Promise<void> {
    await baseService.makeRequest(`/veiculos/${id}`, { method: 'DELETE' });
  },
};
