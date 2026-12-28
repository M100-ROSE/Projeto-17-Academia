const crypto = require('crypto');

jest.setTimeout(20000);

describe('Academia Fitness - Estrutura do servidor', () => {
  it('deve exportar o app Express e a função de conexão MongoDB', () => {
    const { app, connectDb } = require('../server');
    expect(typeof app).toBe('function');
    expect(typeof connectDb).toBe('function');
  });
});

const describeIntegration = process.env.MONGO_URI ? describe : describe.skip;

describeIntegration('Academia Fitness - API Express com MongoDB', () => {
  const mongoose = require('mongoose');
  const { app, connectDb } = require('../server');

  let server;
  let baseUrl;
  let token;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    await connectDb(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    server = await new Promise((resolve, reject) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
      s.on('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  });

  it('responde health, registra/autentica e protege rotas', async () => {
    const health = await request('GET', '/api/health');
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/alunos', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.result.error).toBe('Token não fornecido');

    const missing = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(missing.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Gerente Teste',
        email: 'Gerente@Teste.com',
        password: 'senha123',
        role: 'gerente',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Gerente Teste',
      email: 'gerente@teste.com',
      role: 'gerente',
    });
    expect(registered.result.user.password).toBeUndefined();
    token = registered.result.token;

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'gerente@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const invalidRole = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Usuário Comum',
        email: 'comum@teste.com',
        password: 'senha123',
        role: 'superadmin',
      },
    });
    expect(invalidRole.statusCode).toBe(201);
    expect(invalidRole.result.user.role).toBe('funcionario');

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const missingLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gerente@teste.com' },
    });
    expect(missingLogin.statusCode).toBe(400);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'GERENTE@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/alunos', { authToken: 'invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('executa CRUD de alunos', async () => {
    const missing = await request('POST', '/api/alunos', {
      payload: { name: 'Sem CPF' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/alunos', {
      payload: {
        name: 'Carlos Aluno',
        cpf: '12345678900',
        email: 'carlos@teste.com',
        phone: '11999990000',
        plan: 'Mensal',
        birthDate: '1995-03-10',
        status: 'ativo',
        campoInexistente: 'ignorado',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Carlos Aluno');
    expect(created.result.plan).toBe('Mensal');
    expect(created.result.campoInexistente).toBeUndefined();
    const studentId = created.result._id;

    const list = await request('GET', '/api/alunos?status=ativo');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === studentId)).toBe(true);

    const invalidId = await request('GET', '/api/alunos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/alunos/${studentId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.cpf).toBe('12345678900');

    const updated = await request('PUT', `/api/alunos/${studentId}`, {
      payload: { name: 'Carlos Souza', plan: 'Anual', status: 'trancado' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Carlos Souza');
    expect(updated.result.plan).toBe('Anual');
    expect(updated.result.status).toBe('trancado');

    const invalidStatus = await request('PUT', `/api/alunos/${studentId}`, {
      payload: { status: 'cancelado' },
    });
    expect(invalidStatus.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/alunos/${studentId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/alunos/${studentId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de planos', async () => {
    const missing = await request('POST', '/api/planos', {
      payload: { name: 'Sem preço' },
    });
    expect(missing.statusCode).toBe(400);

    const negativePrice = await request('POST', '/api/planos', {
      payload: { name: 'Plano Negativo', price: -10 },
    });
    expect(negativePrice.statusCode).toBe(400);

    const invalidDuration = await request('POST', '/api/planos', {
      payload: { name: 'Plano Zero', price: 100, durationMonths: 0 },
    });
    expect(invalidDuration.statusCode).toBe(400);

    const created = await request('POST', '/api/planos', {
      payload: {
        name: 'Plano Mensal',
        price: 120,
        durationMonths: 1,
        benefits: 'Musculação e cardio',
        active: true,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Plano Mensal');
    expect(created.result.price).toBe(120);
    const planId = created.result._id;

    const list = await request('GET', '/api/planos?name=Plano%20Mensal');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === planId)).toBe(true);

    const invalidId = await request('GET', '/api/planos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/planos/${planId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.durationMonths).toBe(1);

    const updated = await request('PUT', `/api/planos/${planId}`, {
      payload: { price: 150, benefits: 'Musculação, cardio e avaliação', active: false },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.price).toBe(150);
    expect(updated.result.active).toBe(false);

    const removed = await request('DELETE', `/api/planos/${planId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/planos/${planId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de treinos', async () => {
    const missing = await request('POST', '/api/treinos', {
      payload: { aluno: 'Carlos Aluno' },
    });
    expect(missing.statusCode).toBe(400);

    const invalidFrequency = await request('POST', '/api/treinos', {
      payload: { aluno: 'Carlos Aluno', name: 'Treino A', weeklyFrequency: 0 },
    });
    expect(invalidFrequency.statusCode).toBe(400);

    const created = await request('POST', '/api/treinos', {
      payload: {
        aluno: 'Carlos Aluno',
        name: 'Treino A',
        goal: 'Hipertrofia',
        exercises: 'Supino, remada, agachamento',
        weeklyFrequency: 3,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Treino A');
    expect(created.result.weeklyFrequency).toBe(3);
    const workoutId = created.result._id;

    const list = await request('GET', '/api/treinos?aluno=Carlos%20Aluno');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === workoutId)).toBe(true);

    const invalidId = await request('GET', '/api/treinos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/treinos/${workoutId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.goal).toBe('Hipertrofia');

    const updated = await request('PUT', `/api/treinos/${workoutId}`, {
      payload: { name: 'Treino B', goal: 'Resistência', weeklyFrequency: 4 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Treino B');
    expect(updated.result.weeklyFrequency).toBe(4);

    const removed = await request('DELETE', `/api/treinos/${workoutId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/treinos/${workoutId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de pagamentos', async () => {
    const missing = await request('POST', '/api/pagamentos', {
      payload: { aluno: 'Carlos Aluno', amount: 120 },
    });
    expect(missing.statusCode).toBe(400);

    const invalidMethod = await request('POST', '/api/pagamentos', {
      payload: {
        aluno: 'Carlos Aluno',
        amount: 120,
        dueDate: '2026-12-30',
        method: 'cheque',
      },
    });
    expect(invalidMethod.statusCode).toBe(400);

    const created = await request('POST', '/api/pagamentos', {
      payload: {
        aluno: 'Carlos Aluno',
        amount: 120,
        dueDate: '2026-12-30',
        method: 'pix',
        status: 'pendente',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.amount).toBe(120);
    expect(created.result.status).toBe('pendente');
    const paymentId = created.result._id;

    const list = await request('GET', '/api/pagamentos?status=pendente');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === paymentId)).toBe(true);

    const invalidId = await request('GET', '/api/pagamentos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/pagamentos/${paymentId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.aluno).toBe('Carlos Aluno');

    const updated = await request('PUT', `/api/pagamentos/${paymentId}`, {
      payload: { status: 'pago', method: 'cartao' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('pago');
    expect(updated.result.method).toBe('cartao');

    const invalidStatus = await request('PUT', `/api/pagamentos/${paymentId}`, {
      payload: { status: 'cancelado' },
    });
    expect(invalidStatus.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/pagamentos/${paymentId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/pagamentos/${paymentId}`);
    expect(notFound.statusCode).toBe(404);
  });
});
