// services/deslocamentoService.ts
import { apiBase } from './apiBase';
import { Deslocamento, CreateDeslocamentoRequest, FinalizarDeslocamentoRequest } from '@/types';

export const deslocamentoService = {
  async getDeslocamentos(): Promise<Deslocamento[]> {
    const { data } = await apiBase.makeRequest<Deslocamento[]>('/deslocamentos');
    return data;
  },

  async createDeslocamento(data: CreateDeslocamentoRequest): Promise<Deslocamento> {
    const { data: result } = await apiBase.makeRequest('/deslocamentos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result;
  },

  async finalizarDeslocamento(id: number, dados: FinalizarDeslocamentoRequest): Promise<Deslocamento> {
    const { data } = await apiBase.makeRequest(`/deslocamentos/${id}/finalizar`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
    return data;
  }
};
