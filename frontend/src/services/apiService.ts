
import { authService } from './authService';
import { User, CreateUserRequest, Veiculo, CreateVeiculoRequest, Deslocamento, CreateDeslocamentoRequest, FinalizarDeslocamentoRequest } from '@/types';

// Configuração da URL base (mantendo a estrutura original)
const API_BASE_URL = import.meta.env.PROD
  ? 'https://mobfleet.onrender.com'
  : 'http://localhost:3000';

export const apiService = {
  getBaseUrl: (): string => {
    return API_BASE_URL;
  },


    // ======= AUTENTICAÇÃO =======
  async login(email: string, senha: string): Promise<{ token: string; idPessoa: number }> {
    const response = await this.makeRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
    if (response.data?.token) {
      authService.setToken(response.data.token);
    }
    return response.data;
  },

  logout() {
    authService.clearToken();
  },

  // 🔁 Versão com autenticação JWT — agora chamada makeAuthRequest
  async makeAuthRequest<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ data: T }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = authService.getToken();

    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const finalOptions: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...(options.headers || {}),
      },
    };

    const response = await fetch(url, finalOptions);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    if (data.success === false) throw new Error(data.message || 'Operação não foi bem-sucedida');
    return { data };
  },

// ==============================
  // === MÉTODOS PESSOAS ===
  // ==============================
  async getPessoas(): Promise<User[]> {
    try {
      const response = await apiService.makeRequest('/pessoas');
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
      const response = await apiService.makeRequest('/veiculos');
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


  mapDeslocamento(data: any): Deslocamento {
    return {
      id: data.id,
      idPessoa: data.idPessoa || data.id_pessoa || 0, // Adicionando suporte para snake_case se necessário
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
      modeloVeiculo: data.modeloVeiculo || data.modelo_veiculo || undefined
    };
  },
  // ==============================
  // === MÉTODOS PARA DESLOCAMENTOS ===
  // ==============================
  async getDeslocamentos(): Promise<Deslocamento[]> {
    try {
      const response = await apiService.makeRequest('/deslocamentos');
      const deslocamentos = response.data || response;
      return Array.isArray(deslocamentos) 
        ? deslocamentos.map(d => apiService.mapDeslocamento(d)) // ✅ Usando apiService diretamente
        : [apiService.mapDeslocamento(deslocamentos)];
    } catch (error) {
      console.error('Erro ao buscar deslocamentos:', error);
      throw new Error(`Falha ao buscar deslocamentos: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async buscarDeslocamento(id: number): Promise<Deslocamento> {
    try {
      const response = await this.makeRequest(`/deslocamentos/${id}`);
      // Assumindo que a resposta é o objeto direto ou { data: objeto }
      return this.mapDeslocamento(response.data || response);
    } catch (error) {
      console.error(`Erro ao buscar deslocamento ${id}:`, error);
      throw new Error(`Falha ao buscar deslocamento: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async buscarDeslocamentosFiltrados(filtro: {
    id?: number;
    nomePessoa?: string;
    nomeVeiculo?: string;
  }): Promise<Deslocamento[]> {
    try {
      const queryParams = new URLSearchParams();
      if (filtro.id) queryParams.append('id', filtro.id.toString());
      if (filtro.nomePessoa) queryParams.append('nomePessoa', filtro.nomePessoa);
      if (filtro.nomeVeiculo) queryParams.append('nomeVeiculo', filtro.nomeVeiculo);

      const response = await this.makeRequest(`/deslocamentos/buscar?${queryParams.toString()}`);
      const result = response.data || response;
      
      return Array.isArray(result)
        ? result.map(d => this.mapDeslocamento(d))
        : [this.mapDeslocamento(result)];
    } catch (error) {
      console.error('Erro ao buscar deslocamentos filtrados:', error);
      throw new Error(`Falha na busca filtrada: ${error instanceof Error ? error.message : String(error)}`);
    }
  },
  //verificar se pessoa está em deslocamento
  async verificarPessoaEmDeslocamento(idPessoa: number): Promise<boolean> {
    try {
      const deslocamentos = await this.getDeslocamentos();
      return deslocamentos.some(d => d.idPessoa === idPessoa && !d.dataHoraFinal);
    } catch (error) {
      console.error('Erro ao verificar pessoa em deslocamento:', error);
      return false;
    }
  },
    // verificar se veículo está em deslocamento
  async verificarVeiculoEmDeslocamento(idVeiculo: number): Promise<boolean> {
    try {
      const deslocamentos = await this.getDeslocamentos();
      return deslocamentos.some(d => d.idVeiculo === idVeiculo && !d.dataHoraFinal);
    } catch (error) {
      console.error('Erro ao verificar veículo em deslocamento:', error);
      return false;
    }
  },
  async createDeslocamento(data: CreateDeslocamentoRequest): Promise<Deslocamento> {
    try {

       // Validar se pessoa já está em deslocamento
      const pessoaEmDeslocamento = await this.verificarPessoaEmDeslocamento(data.idPessoa || 0);
      if (pessoaEmDeslocamento) {
        throw new Error('Esta pessoa já possui um deslocamento em andamento');
      }

      // Validar se veículo já está em deslocamento
      const veiculoEmDeslocamento = await this.verificarVeiculoEmDeslocamento(data.idVeiculo);
      if (veiculoEmDeslocamento) {
        throw new Error('Este veículo já possui um deslocamento em andamento');
      }
      
      const response = await this.makeRequest('/deslocamentos', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return this.mapDeslocamento(response.data || response);
    } catch (error) {
      console.error('Erro ao criar deslocamento:', error);
      throw new Error(`Falha ao criar deslocamento: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

  async finalizarDeslocamento(id: number, data: FinalizarDeslocamentoRequest): Promise<Deslocamento> {
      try {
          // Validação básica dos dados antes de enviar
          if (!id || id <= 0) {
              throw new Error('ID do deslocamento inválido');
          }

          if (!data.kmFinal || data.kmFinal <= 0) {
              throw new Error('KM Final deve ser um número positivo');
          }

          const endpoint = `/deslocamentos/${id}/finalizar`;
          console.log('Enviando requisição para:', endpoint, 'com dados:', data);

          const response = await this.makeRequest(endpoint, {
              method: 'PUT',
              headers: {
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                  ...data,
                  id, // Garante que o ID está sendo enviado no corpo, se necessário
              }),
          });

          console.log('Resposta recebida:', response);
          
          if (!response.data && !response) {
              throw new Error('Resposta da API vazia ou inválida');
          }

          return this.mapDeslocamento(response.data || response);
      } catch (error) {
          console.error(`Erro detalhado ao finalizar deslocamento ${id}:`, error);
          
          let errorMessage = 'Falha ao finalizar deslocamento';
          
          if (error instanceof Error) {
              if (error.message.includes('Network Error')) {
                  errorMessage = 'Erro de conexão com o servidor';
              } else if (error.message.includes('404')) {
                  errorMessage = 'Endpoint não encontrado (404)';
              } else if (error.message.includes('500')) {
                  errorMessage = 'Erro interno no servidor (500)';
              } else {
                  errorMessage = error.message;
              }
          }

          throw new Error(errorMessage);
      }
  },

  async updateDeslocamento(id: number, data: Partial<CreateDeslocamentoRequest>): Promise<Deslocamento> {
      try {
        const response = await this.makeRequest(`/deslocamentos/${id}/editar`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
        return this.mapDeslocamento(response.data || response);
      } catch (error) {
        console.error(`Erro ao atualizar deslocamento ${id}:`, error);
        throw new Error(`Falha ao atualizar deslocamento: ${error instanceof Error ? error.message : String(error)}`);
      }
  },

  async deleteDeslocamento(id: number): Promise<void> {
    try {
      await this.makeRequest(`/deslocamentos/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error(`Erro ao excluir deslocamento ${id}:`, error);
      throw new Error(`Falha ao excluir deslocamento: ${error instanceof Error ? error.message : String(error)}`);
    }
  },

    //  buscar histórico de deslocamentos por pessoa
  async getHistoricoDeslocamentosPessoa(idPessoa: number): Promise<Deslocamento[]> {
    try {
      const deslocamentos = await this.getDeslocamentos();
      return deslocamentos.filter(d => d.idPessoa === idPessoa);
    } catch (error) {
      console.error('Erro ao buscar histórico da pessoa:', error);
      return [];
    }
  },

  //  buscar histórico de deslocamentos por veículo
  async getHistoricoDeslocamentosVeiculo(idVeiculo: number): Promise<Deslocamento[]> {
    try {
      const deslocamentos = await this.getDeslocamentos();
      return deslocamentos.filter(d => d.idVeiculo === idVeiculo);
    } catch (error) {
      console.error('Erro ao buscar histórico do veículo:', error);
      return [];
    }
  },

  // ==============================
  // === RELATÓRIO EM EXCEL ===
  // ==============================
  async gerarRelatorioExcel(): Promise<Blob> {
    try {
      const response = await fetch(`${API_BASE_URL}/relatorios/exportar-excel`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Erro ao gerar relatório Excel: ${response.status}`);
      }

      return await response.blob();
    } catch (error) {
      console.error('Erro ao baixar relatório Excel:', error);
      throw error;
    }
  },

  // ==============================
  // === MÉTODO GENÉRICO ATUALIZADO ===
  // ==============================
  async makeRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<{ data: T } & { success?: boolean; message?: string }> {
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

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Response data:', data);

      if (data.success === false) {
        throw new Error(data.message || 'Operação não foi bem-sucedida');
      }

      // Padroniza a resposta para sempre ter a propriedade data
      return { data, ...data };
    } catch (error) {
      console.error('Erro ao fazer requisição:', error);
      throw new Error(`Falha na requisição: ${error instanceof Error ? error.message : String(error)}`);
    }
  } 
};
