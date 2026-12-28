# Academia Fitness — Projeto 17

API REST em **Express** + **MongoDB (Mongoose)** para alunos, planos, treinos e pagamentos, com autenticação JWT. O frontend React oferece login, dashboard e CRUD de alunos.

Não há cálculo automático de taxa/mensalidade, controle de frequência, geração de treino nem cobrança automática nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Express, Helmet, CORS, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # app Express, rotas e conexão MongoDB
  src/
    controllers/
    middleware/auth.js
    models/
    routes/
    utils/
  tests/
    api.test.js             # testes estruturais
    integration.test.js     # testes de integração
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/academia_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name academia-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/alunos` lista, cria, edita e remove alunos usando `/api/alunos`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password` com ao menos 6 caracteres; `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Alunos (`Aluno`)

Campos: `name` e `cpf` obrigatórios; `email`, `phone`, `plan` (texto livre), `birthDate`, `status` (`ativo`, `inativo`, `trancado`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/alunos` | Lista alunos; aceita filtros `name`, `cpf`, `email`, `phone`, `status`. |
| `GET` | `/api/alunos/{id}` | Busca aluno por ID. |
| `POST` | `/api/alunos` | Cria aluno. |
| `PUT` | `/api/alunos/{id}` | Atualiza aluno. |
| `DELETE` | `/api/alunos/{id}` | Remove aluno. |

### Planos (`Plano`)

Campos: `name` e `price` (não negativo) obrigatórios; `durationMonths` (mínimo 1), `benefits` (texto), `active` (booleano; padrão `true`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/planos` | Lista planos; aceita filtros `name`, `benefits`. |
| `GET` | `/api/planos/{id}` | Busca plano por ID. |
| `POST` | `/api/planos` | Cria plano. |
| `PUT` | `/api/planos/{id}` | Atualiza plano. |
| `DELETE` | `/api/planos/{id}` | Remove plano. |

### Treinos (`Treino`)

Campos: `aluno` e `name` obrigatórios; `goal`, `exercises` (texto) e `weeklyFrequency` (mínimo 1). `aluno` é texto livre, não vínculo por ID.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/treinos` | Lista treinos; aceita filtros `aluno`, `name`, `goal`, `exercises`. |
| `GET` | `/api/treinos/{id}` | Busca treino por ID. |
| `POST` | `/api/treinos` | Cria treino. |
| `PUT` | `/api/treinos/{id}` | Atualiza treino. |
| `DELETE` | `/api/treinos/{id}` | Remove treino. |

### Pagamentos (`Pagamento`)

Campos: `aluno`, `amount` (não negativo) e `dueDate` obrigatórios; `method` (`pix`, `cartao`, `dinheiro`, `boleto`; padrão `pix`), `status` (`pago`, `pendente`, `atrasado`; padrão `pendente`). `aluno` é texto livre.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/pagamentos` | Lista pagamentos; aceita filtros `aluno`, `method`, `status`. |
| `GET` | `/api/pagamentos/{id}` | Busca pagamento por ID. |
| `POST` | `/api/pagamentos` | Cria pagamento. |
| `PUT` | `/api/pagamentos/{id}` | Atualiza pagamento. |
| `DELETE` | `/api/pagamentos/{id}` | Remove pagamento. |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam os 18 testes estruturais (modelos, controllers, rotas Express e exportação do servidor).
- Com `MONGO_URI`, executam também os 5 testes de integração contra MongoDB (health/autenticação e CRUD de alunos, planos, treinos e pagamentos).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/academia_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/academia_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há cálculo de taxa/mensalidade, geração automática de treino, controle de acesso por catraca/frequência nem cobrança recorrente.
- `aluno` em treinos/pagamentos e `plan` em alunos são textos livres; não há vínculo por ID e exclusões não atualizam registros relacionados.
- O frontend cobre login, dashboard e CRUD de alunos; planos, treinos e pagamentos são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- CPF não é validado além de obrigatoriedade/formato texto e não é único.
