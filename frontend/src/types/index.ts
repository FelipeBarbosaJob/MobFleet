

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface CreateDeslocamentoRequestUser {
  idVeiculo: number;
  kmInicial: number;
  dataHoraInicial: Date | string;
  observacoes?: string;
}

export interface FinalizarDeslocamentoRequestUser {
  kmFinal: number;
  dataHoraFinal: Date | string;
  observacoes?: string;
}

export interface User {
  id: number;
  nome: string;
  cpf: string;
  telefone: string;
  tipoPessoa: string;
  categoriaCnh: string;
  email: string;
  ativo: boolean;
}

export interface CreateUserRequest {
  nome: string;
  cpf: string;
  telefone: string;
  tipoPessoa: string;
  categoriaCnh: string;
  email: string;
  senha?: string;
  ativo: boolean;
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

export interface CreateVeiculoRequest {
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
  nomePessoa?: string;
  placaVeiculo?: string;
  modeloVeiculo?: string;
}

export interface CreateDeslocamentoRequest {
  idPessoa: number;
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

export interface Abastecimento {
  id: number;
  idVeiculo: number;
  tipoCombustivel: string;
  unidade: string;
  valorAbastecido: number;
  quantidade: number;
  dataAbastecimento: Date;
  ultimoKm: number;
  observacoes: string;
  placaVeiculo?: string;
  modeloVeiculo?: string;
}

export interface CreateAbastecimentoRequest {
  idVeiculo: number;
  tipoCombustivel: string;
  unidade: string;
  valorAbastecido: number;
  quantidade: number;
  dataAbastecimento: Date | string;
  observacoes?: string;
}

export interface UpdateAbastecimentoRequest extends Partial<CreateAbastecimentoRequest> {
  ultimoKm?: number;
}