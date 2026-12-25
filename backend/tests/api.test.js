const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'src');
const entities = [{"k":"alunos","M":"Aluno"},{"k":"planos","M":"Plano"},{"k":"treinos","M":"Treino"},{"k":"pagamentos","M":"Pagamento"}];

describe('Academia Fitness - API', () => {
  it('possui todos os arquivos de models, controllers e routes', () => {
    entities.forEach(({ k }) => {
      expect(fs.existsSync(path.join(src, 'models', `${k}Model.js`))).toBe(true);
      expect(fs.existsSync(path.join(src, 'controllers', `${k}Controller.js`))).toBe(true);
      expect(fs.existsSync(path.join(src, 'routes', `${k}.js`))).toBe(true);
    });
    ['controllers/authController.js', 'routes/auth.js', 'middleware/auth.js', 'models/userModel.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  entities.forEach(({ k, M }) => {
    const Model = require(`../src/models/${k}Model`);
    const controller = require(`../src/controllers/${k}Controller`);
    const router = require(`../src/routes/${k}`);

    describe(`${M}`, () => {
      it('rejeita registro sem campos obrigatórios', () => {
        const errors = new Model({}).validateSync();
        expect(errors).toBeDefined();
      });

      it('aceita registro válido', () => {
        const sample = {"alunos":[["name","Teste"],["cpf","Teste"]],"planos":[["name","Teste"],["price",10]],"treinos":[["aluno","Teste"],["name","Teste"]],"pagamentos":[["aluno","Teste"],["amount",10],["dueDate","@DATE@"]]};
        const data = {};
        sample[k].forEach(([key, value]) => {
          data[key] = value === '@DATE@' ? new Date('2026-12-25') : value;
        });
        const errors = new Model(data).validateSync();
        expect(errors).toBeUndefined();
      });

      it('controller exporta CRUD', () => {
        ['getAll', 'getById', 'create', 'update', 'remove'].forEach((fn) =>
          expect(typeof controller[fn]).toBe('function')
        );
      });

      it('rota é um router do Express', () => {
        expect(typeof router).toBe('function');
      });
    });
  });
});
