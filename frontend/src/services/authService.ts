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
  }
};