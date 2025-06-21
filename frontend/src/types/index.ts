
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
