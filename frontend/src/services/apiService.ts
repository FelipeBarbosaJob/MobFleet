
import { User, CreateUserRequest, Veiculo, CreateVeiculoRequest } from '@/types';


const API_BASE_URL = 'http://localhost:3000';

export const apiService = {
  getBaseUrl: (): string => {
    return API_BASE_URL;
  },

  // ==============================
  // === MÉTODOS PESSOAS ===
  // ==============================
  async getPessoas(): Promise<User[]> {
    try {
      const response = await this.makeRequest('/pessoas');
      console.log('Raw API response:', response);
      
     
      const mappedData = response.data.map((pessoa: any) => ({
        id: pessoa.id,
        nome: pessoa.nome,
        cpf: pessoa.cpf,
        telefone: pessoa.telefone,
        tipoPessoa: pessoa.tipo || '', 
        categoriaCnh: pessoa.categoria || '', 
        email: pessoa.email || '',
        ativo: pessoa.ativo !== undefined ? pessoa.ativo : true
      }));
      
      console.log('Mapped data:', mappedData);
      return mappedData;
    } catch (error) {
      console.error('Erro ao buscar pessoas:', error);
      throw error;
    }
  },

  async createPessoa(userData: CreateUserRequest): Promise<User> {
    try {
      console.log('Enviando dados para o backend:', userData);
      const response = await this.makeRequest('/pessoas', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      
      // Mapear a resposta do backend
      const mappedResponse = {
        id: response.data.id || response.data,
        nome: userData.nome,
        cpf: userData.cpf,
        telefone: userData.telefone,
        tipoPessoa: userData.tipoPessoa,
        categoriaCnh: userData.categoriaCnh,
        email: userData.email,
        ativo: userData.ativo
      };
      
      return mappedResponse;
    } catch (error) {
      console.error('Erro ao criar pessoa:', error);
      throw error;
    }
  },

  async updatePessoa(id: number, userData: Partial<CreateUserRequest>): Promise<User> {
    try {
      const response = await this.makeRequest(`/pessoas/${id}`, {
        method: 'PUT',
        body: JSON.stringify(userData),
      });
      
      // Mapear a resposta do backend
      const mappedResponse = {
        id: id,
        nome: userData.nome || '',
        cpf: userData.cpf || '',
        telefone: userData.telefone || '',
        tipoPessoa: userData.tipoPessoa || '',
        categoriaCnh: userData.categoriaCnh || '',
        email: userData.email || '',
        ativo: userData.ativo !== undefined ? userData.ativo : true
      };
      
      return mappedResponse;
    } catch (error) {
      console.error('Erro ao atualizar pessoa:', error);
      throw error;
    }
  },

  async deletePessoa(id: number): Promise<void> {
    try {
      await this.makeRequest(`/pessoas/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Erro ao excluir pessoa:', error);
      throw error;
    }
  },

  async buscarPessoa(tipo: string, valor: string | number): Promise<User | User[]> {
    try {
      const response = await this.makeRequest(`/pessoas/buscar/${tipo}/${valor}`);
      
      if (Array.isArray(response.data)) {
        return response.data.map((pessoa: any) => ({
          id: pessoa.id,
          nome: pessoa.nome,
          cpf: pessoa.cpf,
          telefone: pessoa.telefone,
          tipoPessoa: pessoa.tipo || '',
          categoriaCnh: pessoa.categoria || '',
          email: pessoa.email || '',
          ativo: pessoa.ativo !== undefined ? pessoa.ativo : true
        }));
      } else {
        return {
          id: response.data.id,
          nome: response.data.nome,
          cpf: response.data.cpf,
          telefone: response.data.telefone,
          tipoPessoa: response.data.tipo || '',
          categoriaCnh: response.data.categoria || '',
          email: response.data.email || '',
          ativo: response.data.ativo !== undefined ? response.data.ativo : true
        };
      }
    } catch (error) {
      console.error('Erro ao buscar pessoa:', error);
      throw error;
    }
  },

  // ==============================
  // === MÉTODOS PARA VEÍCULOS ===
  // ==============================
  async getVeiculos(): Promise<Veiculo[]> {
    try {
      const response = await this.makeRequest('/veiculos');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar veículos:', error);
      throw error;
    }
  },

  async buscarVeiculo(valor: string | number): Promise<Veiculo> {
    try {
      const response = await this.makeRequest(`/veiculos/buscar/${valor}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar veículo:', error);
      throw error;
    }
  },

  async createVeiculo(data: CreateVeiculoRequest): Promise<Veiculo> {
    try {
      const response = await this.makeRequest('/veiculos', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao criar veículo:', error);
      throw error;
    }
  },

  async updateVeiculo(id: number, data: Partial<CreateVeiculoRequest>): Promise<Veiculo> {
    try {
      const response = await this.makeRequest(`/veiculos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar veículo:', error);
      throw error;
    }
  },

  async deleteVeiculo(id: number): Promise<void> {
    try {
      await this.makeRequest(`/veiculos/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Erro ao excluir veículo:', error);
      throw error;
    }
  },

  // ==============================
  // === MÉTODO GENÉRICO ===
  // ==============================
  async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      console.log('Making request to:', url, 'with options:', finalOptions);
      const response = await fetch(url, finalOptions);
      const data = await response.json();

      console.log('Response status:', response.status);
      console.log('Response data:', data);

      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Erro: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('Erro ao fazer requisição:', error);
      throw error;
    }
  },
};
