import { User, CreateUserRequest, UserWithCredentials } from '@/types';

// Configuração da base URL da API
const API_BASE_URL = 'http://localhost:3000/'; // Ajuste conforme sua configuração

export const apiService = {
  // Método para obter a URL base
  getBaseUrl: (): string => {
    return API_BASE_URL;
  },

// Métodos para pessoas
async getPessoas(): Promise<User[]> {
  try {
    console.log('Buscando pessoas da API...');
    const pessoas = await this.makeRequest('/pessoas');
    console.log('Pessoas retornadas da API:', pessoas);
    return pessoas;
  } catch (error) {
    console.error('Erro ao buscar pessoas:', error);
    throw error;
  }
},

async createPessoa(userData: CreateUserRequest): Promise<User> {
  try {
    console.log('Criando pessoa:', userData);
    const newUser = await this.makeRequest('/pessoas', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    console.log('Pessoa criada:', newUser);
    return newUser;
  } catch (error) {
    console.error('Erro ao criar pessoa:', error);
    throw error;
  }
},

async updatePessoa(id: number, userData: Partial<CreateUserRequest>): Promise<User> {
  try {
    console.log('Atualizando pessoa:', id, userData);
    const updatedUser = await this.makeRequest(`/pessoas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    console.log('Pessoa atualizada:', updatedUser);
    return updatedUser;
  } catch (error) {
    console.error('Erro ao atualizar pessoa:', error);
    throw error;
  }
},

async deletePessoa(id: number): Promise<void> {
  try {
    console.log('Excluindo pessoa:', id);
    await this.makeRequest(`/pessoas/${id}`, {
      method: 'DELETE',
    });
    console.log('Pessoa excluída:', id);
  } catch (error) {
    console.error('Erro ao excluir pessoa:', error);
    throw error;
  }
},


  // Métodos para veículos
  async getVeiculos(): Promise<any[]> {
    try {
      console.log('Buscando veículos da API...');
      const veiculos = await this.makeRequest('/veiculos/veiculos');
      console.log('Veículos retornados da API:', veiculos);
      return veiculos;
    } catch (error) {
      console.error('Erro ao buscar veículos:', error);
      throw error;
    }
  },

  async createVeiculo(data: any): Promise<any> {
    try {
      console.log('Criando veículo:', data);
      const newVeiculo = await this.makeRequest('/veiculos/veiculo', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      console.log('Veículo criado:', newVeiculo);
      return newVeiculo;
    } catch (error) {
      console.error('Erro ao criar veículo:', error);
      throw error;
    }
  },

  async updateVeiculo(id: number, data: any): Promise<any> {
    try {
      console.log('Atualizando veículo:', id, data);
      const updatedVeiculo = await this.makeRequest(`/veiculos/veiculo/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      console.log('Veículo atualizado:', updatedVeiculo);
      return updatedVeiculo;
    } catch (error) {
      console.error('Erro ao atualizar veículo:', error);
      throw error;
    }
  },

  async updateQuilometragem(id: number, novaQuilometragem: number): Promise<any> {
    try {
      console.log('Atualizando quilometragem do veículo:', id, novaQuilometragem);
      const updatedVeiculo = await this.makeRequest(`/veiculos/veiculo/${id}/quilometragem`, {
        method: 'PATCH',
        body: JSON.stringify({ quilometragem_atual: novaQuilometragem }),
      });
      console.log('Quilometragem atualizada:', updatedVeiculo);
      return updatedVeiculo;
    } catch (error) {
      console.error('Erro ao atualizar quilometragem:', error);
      throw error;
    }
  },

  async deleteVeiculo(id: number): Promise<void> {
    try {
      console.log('Excluindo veículo:', id);
      await this.makeRequest(`/veiculos/veiculo/${id}`, {
        method: 'DELETE',
      });
      console.log('Veículo excluído:', id);
    } catch (error) {
      console.error('Erro ao excluir veículo:', error);
      throw error;
    }
  },
  // Método genérico para fazer requisições à API
  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(url, finalOptions);
      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Erro ao fazer requisição:', error);
      throw error;
    }
  }
};
