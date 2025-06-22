// services/apiBase.ts
import { authService } from './authService';

const API_BASE_URL = 'http://localhost:3000';

export const apiBase = {
  getBaseUrl: () => API_BASE_URL,

  async makeRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<{ data: T }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions: RequestInit = {
      headers: { 'Content-Type': 'application/json' },
    };

    const finalOptions = { ...defaultOptions, ...options };

    const response = await fetch(url, finalOptions);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return { data };
  },

  async makeAuthRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<{ data: T }> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = authService.getToken();

    const finalOptions = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    };

    const response = await fetch(url, finalOptions);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return { data };
  },
};
