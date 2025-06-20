-- Banco de dados para o sistema de controle de veículos
CREATE TABLE pessoa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    dataCadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE tipo_pessoa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL,  -- admin ou user
	idPessoa INT NOT NULL,
    FOREIGN KEY (idPessoa) REFERENCES pessoa(id) ON DELETE CASCADE
);

CREATE TABLE cnh (
    id INT AUTO_INCREMENT PRIMARY KEY,
    categoria VARCHAR(1) NOT NULL,
    idPessoa INT NOT NULL,
    FOREIGN KEY (idPessoa) REFERENCES pessoa(id) ON DELETE CASCADE
);

CREATE TABLE credencial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idPessoa INT NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    ativo BOOLEAN NOT NULL, -- ativo ou desativado
    dataCriacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idPessoa) REFERENCES pessoa(id) ON DELETE CASCADE
);

CREATE TABLE veiculo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    placa VARCHAR(10) NOT NULL UNIQUE,
    modelo VARCHAR(100) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- carro, moto, caminhão, etc.
    combustivel VARCHAR(50) NOT NULL, -- gasolina, etanol, diesel, etc
    cor VARCHAR(50) NOT NULL,
    ano INT NOT NULL,
    KM INT NOT NULL,
    dataCadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE operacaokm (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataOperacao DATETIME,
    KmInicial FLOAT NOT NULL,
    KmFinal FLOAT,
    kmPercorrido FLOAT
);

CREATE TABLE operacao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idVeiculo INT NOT NULL,
    idPessoa INT NOT NULL,
    idOperacaoKm INT NOT NULL,
    descricao TEXT,
    FOREIGN KEY (idVeiculo) REFERENCES veiculo(id) ON DELETE CASCADE,
    FOREIGN KEY (idPessoa) REFERENCES pessoa(id) ON DELETE CASCADE,
    FOREIGN KEY (idOperacaoKm) REFERENCES operacaokm(id) ON DELETE CASCADE
);

