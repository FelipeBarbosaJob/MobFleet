import { authService } from './authService';
import { baseService } from './baseService';

export const relatorioService = {
  async gerarRelatorioExcel(): Promise<Blob> {
    const response = await fetch(`${baseService.getBaseUrl()}/relatorios/exportar-excel`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authService.getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Erro ao gerar relatório Excel: ${response.status}`);
    }

    return await response.blob();
  },
};
