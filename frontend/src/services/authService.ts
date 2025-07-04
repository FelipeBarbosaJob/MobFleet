export const authService = {
  setToken(token: string): void {
    localStorage.setItem('authToken', token);
  },

  getToken(): string | null {
    return localStorage.getItem('authToken');
  },

  clearToken(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('rememberMe');
  },

  setCurrentUser(user: any): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
  },

  getCurrentUser(): any | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  },

  setRememberMe(remember: boolean): void {
    localStorage.setItem('rememberMe', remember.toString());
  },

  getRememberMe(): boolean {
    return localStorage.getItem('rememberMe') === 'true';
  },

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  },

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.tipoPessoa === 'administrador';
  },

  async login(email: string, senha: string): Promise<{ token: string; idPessoa: number }> {
    const response = await fetch(
      import.meta.env.PROD ? 'https://mobfleet.onrender.com/login' : 'http://localhost:3000/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      }
    );

    if (!response.ok) {
      throw new Error(`Erro de autenticação: ${response.status}`);
    }

    const data = await response.json();

    if (data?.token) {
      authService.setToken(data.token);
    }

    return data;
  }
};
