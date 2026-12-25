const mongoose = require('mongoose');

const planosSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Preço é obrigatório'],
    min: [0, 'Preço inválido'],
  },
  durationMonths: {
    type: Number,
    min: [1, 'Duração (meses) inválido'],
  },
  benefits: {
    type: String,
    trim: true,
  },
  active: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Plano', planosSchema);
