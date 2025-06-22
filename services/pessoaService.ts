// services/pessoaService.ts
import { apiBase } from './apiBase';
import { User, CreateUserRequest } from '@/types';

export const pessoaService = {
  async getPessoas(): Promise<User[]> {
    const { data } = await apiBase.makeRequest<User[]>('/pessoas');
    return data;
  },

  async createPessoa(user: CreateUserRequest): Promise<User> {
    const { data } = await apiBase.makeRequest<User>('/pessoas', {
      method: 'POST',
      body: JSON.stringify(user),
    });
    return data;
  },

  async updatePessoa(id: number, user: Partial<CreateUserRequest>): Promise<User> {
    const { data } = await apiBase.makeRequest<User>(`/pessoas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    });
    return data;
  },

  async deletePessoa(id: number): Promise<void> {
    await apiBase.makeRequest(`/pessoas/${id}`, {
      method: 'DELETE',
    });
  }
};
