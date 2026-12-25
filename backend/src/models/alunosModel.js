const mongoose = require('mongoose');

const alunosSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  cpf: {
    type: String,
    required: [true, 'CPF é obrigatório'],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  plan: {
    type: String,
    trim: true,
  },
  birthDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ["ativo","inativo","trancado"],
    default: "ativo",
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Aluno', alunosSchema);
