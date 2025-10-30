// models/HorarioDisponivel.js

// Importa as dependências necessárias do Mongoose
const { Schema, model } = require('mongoose');

// Define a estrutura do documento HorarioDisponivel no MongoDB
const HorarioDisponivelSchema = new Schema({
  date: { type: Date, required: true, index: true },               // data e hora do slot
  capacidade: { type: Number, required: true },                   // quantas vagas disponíveis
  localMeta: { type: String },                                   // opcional (ex: "Banho", "Tosa")
  criadoEm: { type: Date, default: Date.now }                   // data de criação do slot
});

// Exporta o modelo para uso em outras partes da aplicação
module.exports = model('HorarioDisponivel', HorarioDisponivelSchema);
