// models/Cliente.js

// Importa as dependências necessárias do Mongoose
const { Schema, model } = require('mongoose');

// Define a estrutura do documento Cliente no MongoDB
const ClienteSchema = new Schema({
    nome: { type: String, required: true },
    telefone: { type: String, required: true },
    email: { type: String, lowercase: true },
    criadoEm: { type: Date, default: Date.now }
});

// Criar índice para busca eficiente por email
ClienteSchema.index({ email: 1 });

// Exporta o modelo para uso em outras partes da aplicação
module.exports = model('Cliente', ClienteSchema);
