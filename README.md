# Academia Fitness — Projeto 17

## Descrição
Gestão de Academia — alunos, planos, treinos e pagamentos.

## Tecnologias
- **Frontend:** React 18 + CSS próprio
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **API:** RESTful com JWT
- **Testes:** Jest + Supertest

## Estrutura do Projeto
```
backend/
  src/
    controllers/
    models/
    routes/
    middleware/
  server.js
  tests/
frontend/
  src/
  public/
```

## Instruções Rápidas

### Backend
```bash
cd backend
npm install
npm run dev      # Start no localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start        # Start no localhost:3000
```

### Acesse o Dashboard
Abra `http://localhost:3000/dashboard` com token obtido em `/login` (cadastre-se via `POST /api/auth/register`).

## Módulos da API
- **alunos** — `/api/alunos` (Aluno)
- **planos** — `/api/planos` (Plano)
- **treinos** — `/api/treinos` (Treino)
- **pagamentos** — `/api/pagamentos` (Pagamento)

## Banco de dados
`mongodb://localhost:27017/academia_db`

---

*Projeto 17/30*
