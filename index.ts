
export interface User {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface Veiculo {
  id: number;
  placa: string;
  modelo: string;
  marca: string;
  tipo: string;
  combustivel: string;
  cor: string;
  ano: number;
  KM: number;
}

export interface Deslocamento {
  id: number;
  idPessoa: number;
  idVeiculo: number;
  kmInicial: number;
  dataHoraInicial: Date;
  kmFinal?: number;
  dataHoraFinal?: Date | null;
  observacoes?: string;
  deslocamentoKM?: number;
  placaVeiculo?: string;
  modeloVeiculo?: string;
  nomePessoa?: string;
}

export interface CreateDeslocamentoRequest {
  idVeiculo: number;
  kmInicial: number;
  dataHoraInicial: Date | string;
  observacoes?: string;
}

export interface FinalizarDeslocamentoRequest {
  kmFinal: number;
  dataHoraFinal: Date | string;
  observacoes?: string;
}
