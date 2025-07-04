const API_BASE_URL = import.meta.env.PROD
  ? 'https://mobfleet.onrender.com'
  : 'http://localhost:3000';

export const baseService = {
  getBaseUrl: (): string => API_BASE_URL,

  async makeRequest<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ data: T; success?: boolean; message?: string }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions: RequestInit = {
      headers: { 'Content-Type': 'application/json' },
    };

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(url, finalOptions);
      
      // Verifica se a resposta está vazia (comum em DELETE)
      if (response.status === 204) {
        return { data: null as unknown as T, success: true };
      }

      // Verifica se há conteúdo para parsear como JSON
      const contentLength = response.headers.get('content-length');
      if (contentLength === '0' || !response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        // Se não for JSON válido, mas a resposta foi OK, retorna o texto
        if (response.ok) {
          const text = await response.text();
          return { data: text as unknown as T, success: true };
        }
        throw jsonError;
      }

      if (data.success === false) {
        throw new Error(data.message || 'Operação não foi bem-sucedida');
      }

      return { data, ...data };
    } catch (error) {
      console.error(`Erro na requisição para ${url}:`, error);
      throw new Error(
        `Falha na requisição: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  },

  async makeAuthRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
    token?: string
  ): Promise<{ data: T }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const finalOptions: RequestInit = {
      ...options,
      headers: {
        ...headers,
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, finalOptions);
      
      // Tratamento para respostas vazias
      if (response.status === 204) {
        return { data: null as unknown as T };
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success === false) {
        throw new Error(data.message || 'Operação não foi bem-sucedida');
      }
      return { data };
    } catch (error) {
      console.error(`Erro na requisição autenticada para ${url}:`, error);
      throw error;
    }
  },
};