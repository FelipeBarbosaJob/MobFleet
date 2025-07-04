import { baseService } from './baseService';
import { authService } from './authService';
import { pessoaService } from './pessoaService';
import { veiculoService } from './veiculoService';
import { deslocamentoService } from './deslocamentoService';
import { relatorioService } from './relatorioService';
import { abastecimentoService } from './abastecimentoService';

export const apiService = {
  getBaseUrl: baseService.getBaseUrl,
  makeRequest: baseService.makeRequest,
  makeAuthRequest: baseService.makeAuthRequest,

  login: authService.login,
  logout: authService.clearToken,

  ...pessoaService,
  ...veiculoService,
  ...deslocamentoService,
  ...relatorioService,
  ...abastecimentoService,
};
