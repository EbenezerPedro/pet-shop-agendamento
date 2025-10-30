// models/Agendamento.js

// Importa as classes necessárias do Mongoose
// Schema → para definir a estrutura dos dados
// model → para criar o modelo
// Types → para tipos especiais como ObjectId

const { Schema, model, Types } = require('mongoose');

// Modelo de Agendamento para o sistema de pet shop

     // REFERÊNCIA AO CLIENTE (Relacionamento)
    // Types.ObjectId → ID único do MongoDB
   // ref: 'Cliente' → Referencia o modelo Cliente
  // required: true → Campo obrigatório

const AgendamentoSchema = new Schema({
    cliente: { type: Types.ObjectId, ref: 'Cliente', required: true },
    horario: { type: Types.ObjectId, ref: 'HorarioDisponivel', required: true },
    servico: { type: String, required: true, default: 'Banho e Tosa' },  // Tipo de serviço

     //  STATUS DO AGENDAMENTO (Controle de fluxo)
    // enum → Só aceita esses valores específicos
   // default: 'agendado' → Status inicial automático

    status: { 
        type: String, 
        enum: ['agendado', 'confirmado', 'em_andamento', 'concluido', 'cancelado', 'nao_compareceu'],
        default: 'agendado' 
    },

    // OBSERVAÇÕES ADICIONAIS (Opcional)
    observacoes: { type: String },                     // Campo para observações extras
    criadoEm: { type: Date, default: Date.now },      // Data de criação do agendamento
    atualizadoEm: { type: Date, default: Date.now }  // Data da última modificação Será atualizada automaticamente
});

// Atualizar a data de modificação antes de salvar
AgendamentoSchema.pre('save', function(next) {
    this.atualizadoEm = Date.now();
    next();
});

module.exports = model('Agendamento', AgendamentoSchema);