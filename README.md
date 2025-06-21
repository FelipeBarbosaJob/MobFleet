
## 🚚 MOBFLEET – Sistema de Gestão de Frotas

Sistema backend desenvolvido em **Node.js** com **Express** e **MySQL**, para gerenciamento completo de frotas, veículos, motoristas e deslocamentos.

---

### 📦 Tecnologias Utilizadas

* [Node.js](https://nodejs.org/)
* [Express](https://expressjs.com/)
* [MySQL](https://www.mysql.com/)
* [dotenv](https://www.npmjs.com/package/dotenv)
* [mysql2](https://www.npmjs.com/package/mysql2)
* (opcional) `bcrypt`, `jsonwebtoken` – autenticação

---

### 📁 Estrutura de Pastas

backend/
├── controllers/
│   ├── pessoaController.js    # Lógica de pessoas/motoristas
│   └── veiculoController.js  # Lógica de veículos
├── db/
│   └── db.js                 # Conexão com o MySQL
├── models/
│   ├── pessoaModel.js        # Queries de pessoas
│   └── veiculoModel.js       # Queries de veículos
├── routes/
│   ├── pessoaRoutes.js       # Rotas de pessoas
│   └── veiculoRoutes.js      # Rotas de veículos
├── utils/
│   └── authUtils.js          # Autenticação (JWT, bcrypt)
├── .env                      # Variáveis sensíveis
├── app.js                    # Configuração do Express
└── server.js                 # Inicialização


### ⚙️ Instalação e Execução

#### 1. Clone o projeto

```bash
git clone https://github.com/seu-usuario/mobfleet.git
cd mobfleet/backend
```

#### 2. Instale as dependências

```bash
npm install
npm install express dotenv mysql2 cors


```

#### 3. Configure o `.env`

Crie um arquivo `.env` na raiz do projeto e insira suas variáveis:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=mobfleet
```

#### 4. Rode o servidor

```bash
Backend
node Server.js

Frontend
npm run dev
```

---

### 🛣️ Endpoints Principais

📌 Rotas Pessoas

Método	   Rota	                       Ação
POST	    /pessoas	                Cadastra nova pessoa
GET	        /pessoas	                Lista todas as pessoas ativas
GET	        /pessoas/buscar/:valor	    Busca por ID, CPF, e-mail ou nome
PUT	        /pessoas/:id	            Atualiza cadastro completo
DELETE	    /pessoas/:id	            Desativa pessoa (soft delete)

🔍 Detalhes das Operações
Cadastrar Pessoa (POST)
json
{
  "nome": 
  "cpf": 
  "email": 
  "senha": 
  "tipo":      -- admin, gestor, motorista 
  "cnh":
  "categoria_cnh": 
}



📌 Rotas Veículos

Método	   Rota	                       Ação
GET         /veiculos/                  Busca todos os veiculos 
GET	        /veiculos/buscar/:valor	    Busca por ID, placa ou modelo
POST        /veiculos/                  Criar um  novo veiculo
PUT	        /veiculos/:id	            Atualiza apenas campos enviados
DELETE	    /veiculos/:id	            Remove veículo


⚠️ Dicas Importantes

Cadastrar Veiculo (POST)
json
{
  "placa": 
  "modelo": 
  "marca": 
  "tipo":         -- carro, moto, suv e entre outros
  "combustivel": 
  "cor": 
  "ano": 
  "KM": 
}


Busca inteligente:

/veiculos/buscar/1 → ID

/veiculos/buscar/ABC1234 → Placa

/veiculos/buscar/Onix → Modelo

### 🔐 Segurança

* `.env` para variáveis sensíveis
* Middleware para autenticação e validação de dados (em progresso)
* Código modularizado e separado por responsabilidade

---

### 🧑‍💻 Autor

Desenvolvido por **Felipe Barbosa Pinheiro**
📍 Fortaleza – CE
🔗 [LinkedIn](https://www.linkedin.com/jobfelipebarbosa) | ✉️ [contato@seudominio.com](mailto:contato@seudominio.com)

---

### 📝 Licença

Este projeto está sob a licença MIT.

