const mongoose = require('mongoose');

const pagamentosSchema = new mongoose.Schema({
  aluno: {
    type: String,
    required: [true, 'Aluno é obrigatório'],
    trim: true,
  },
  amount: {
    type: Number,
    required: [true, 'Valor é obrigatório'],
    min: [0, 'Valor inválido'],
  },
  dueDate: {
    type: Date,
    required: [true, 'Vencimento é obrigatório'],
  },
  method: {
    type: String,
    enum: ["pix","cartao","dinheiro","boleto"],
    default: "pix",
  },
  status: {
    type: String,
    enum: ["pago","pendente","atrasado"],
    default: "pendente",
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Pagamento', pagamentosSchema);
