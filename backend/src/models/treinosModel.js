const mongoose = require('mongoose');

const treinosSchema = new mongoose.Schema({
  aluno: {
    type: String,
    required: [true, 'Aluno é obrigatório'],
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Nome do treino é obrigatório'],
    trim: true,
  },
  goal: {
    type: String,
    trim: true,
  },
  exercises: {
    type: String,
    trim: true,
  },
  weeklyFrequency: {
    type: Number,
    min: [1, 'Frequência semanal inválido'],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Treino', treinosSchema);
