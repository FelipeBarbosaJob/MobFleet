import { baseService } from './baseService';
import { CreateUserRequest, User } from '@/types';

export const pessoaService = {
  async getPessoas(): Promise<User[]> {
    const response = await baseService.makeRequest('/pessoas');
    return response.data.map((p: any) => ({
      id: p.id,
      nome: p.nome,
      cpf: p.cpf,
      telefone: p.telefone,
      tipoPessoa: p.tipo || '',
      categoriaCnh: p.categoria || '',
      email: p.email || '',
      ativo: p.ativo !== undefined ? p.ativo : true,
    }));
  },

  async createPessoa(userData: CreateUserRequest): Promise<User> {
    const response = await baseService.makeRequest('/pessoas', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return {
      id: response.data.id || response.data,
      ...userData,
    };
  },

  async updatePessoa(id: number, userData: Partial<CreateUserRequest>): Promise<User> {
    await baseService.makeRequest(`/pessoas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });

    return {
      id,
      nome: userData.nome || '',
      cpf: userData.cpf || '',
      telefone: userData.telefone || '',
      tipoPessoa: userData.tipoPessoa || '',
      categoriaCnh: userData.categoriaCnh || '',
      email: userData.email || '',
      ativo: userData.ativo !== undefined ? userData.ativo : true,
    };
  },

  async deletePessoa(id: number): Promise<void> {
    await baseService.makeRequest(`/pessoas/${id}`, { method: 'DELETE' });
  },

  async buscarPessoa(tipo: string, valor: string | number): Promise<User | User[]> {
    const response = await baseService.makeRequest(`/pessoas/buscar/${tipo}/${valor}`);
    const data = response.data;

    const mapPessoa = (p: any): User => ({
      id: p.id,
      nome: p.nome,
      cpf: p.cpf,
      telefone: p.telefone,
      tipoPessoa: p.tipo || '',
      categoriaCnh: p.categoria || '',
      email: p.email || '',
      ativo: p.ativo !== undefined ? p.ativo : true,
    });

    return Array.isArray(data) ? data.map(mapPessoa) : mapPessoa(data);
  },
};
