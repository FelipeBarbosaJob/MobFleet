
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

```
backend/
├── config/         # Configurações do banco e ambiente
├── controllers/    # Lógica das rotas
├── middlewares/    # Validações, autenticação, logs
├── models/         # Query e estrutura do banco
├── routes/         # Endpoints da API
├── utils/          # Funções auxiliares
├── App.js          # Configuração do app Express
├── Server.js       # Inicialização do servidor
├── .env            # Variáveis de ambiente
```

---

### ⚙️ Instalação e Execução

#### 1. Clone o projeto

```bash
git clone https://github.com/seu-usuario/mobfleet.git
cd mobfleet/backend
```

#### 2. Instale as dependências

```bash
npm install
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
node Server.js
```

---

### 🛣️ Endpoints Principais

Exemplos de rotas (podem variar conforme implementação):

| Método | Rota                | Descrição                                    |
| ------ | ------------------- | -------------------------------------------- |
| GET    | `/api/veiculos`     | Lista todos os veículos                      |
| POST   | `/api/veiculos`     | Cadastra novo veículo                        |
| PUT    | `/api/veiculos/:id` | Atualiza veículo                             |
| DELETE | `/api/veiculos/:id` | Remove veículo                               |
| ...    | ...                 | Outros módulos (pessoas, deslocamentos etc.) |

---

### ✅ Funcionalidades Previstas

* Cadastro e gestão de veículos
* Gestão de motoristas e responsáveis
* Controle de deslocamentos e manutenção
* Autenticação e controle de acesso (futuramente)
* Logs e relatórios (futuramente)
* Upload de arquivos (ex: CNH, documentos)

---

### 🔐 Segurança

* `.env` para variáveis sensíveis
* Middleware para autenticação e validação de dados (em progresso)
* Código modularizado e separado por responsabilidade

---

### 🧑‍💻 Autor

Desenvolvido por **Felipe Barbosa Pinheiro**
📍 Fortaleza – CE
🔗 [LinkedIn](https://www.linkedin.com/) | ✉️ [contato@seudominio.com](mailto:contato@seudominio.com)

---

### 📝 Licença

Este projeto está sob a licença MIT.

---

Se quiser, posso incluir um modelo para documentação Swagger ou criar um README internacional (em inglês) também. Deseja?
