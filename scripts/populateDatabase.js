// scripts/populateDatabase.js
require('dotenv').config(); // Carrega variáveis de ambiente do .env
const { connect } = require('../config/database');  // Função para conectar ao MongoDB
const HorarioDisponivel = require('../models/HorarioDisponivel');  // Modelo de horário disponível

// Conexão MongoDB (ajuste conforme seu ambiente)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://petshopUser:petshopPass123@localhost:27017/petshopDB?authSource=petshopDB';

// Gera horários para a próxima semana (segunda a sábado) atraves da função assincrona gerarSemana
async function gerarSemana(baseDate = new Date()) {
  // baseDate: pega a próxima segunda-feira a partir de hoje
  const hoje = new Date(baseDate);
  hoje.setHours(0,0,0,0);

  // Encontra a próxima segunda (ou esta se hoje for segunda)
  const day = hoje.getDay(); // 0=domingo,1=segunda...
  const diffToMon = ((1 - day) + 7) % 7;
  const proxSeg = new Date(hoje);
  proxSeg.setDate(hoje.getDate() + diffToMon); 

  // tabela de horários e capacidades por dia da semana (Mon-Sat)
  // conforme enunciado:
  // Horários: 8,9,10,11,14,15,16,17
  // Capacidades coluna por dia: Segunda(1), Terça(2), Quarta(1), Quinta(2), Sexta(2), Sábado(var)
  const horariosHoras = [8,9,10,11,14,15,16,17];

  // Array com os horários de funcionamento e mapa de capacidades por dia (1=segunda,...,6=sabado)
  const capacidadesPorDia = {
    1: [1,1,1,1,1,1,1,1], // Segunda
    2: [2,2,2,2,2,2,2,2], // Terça
    3: [1,1,1,1,1,1,1,1], // Quarta
    4: [2,2,2,2,2,2,2,2], // Quinta
    5: [2,2,2,2,2,2,2,2], // Sexta
    6: [1,1,1,1,0,0,0,0]  // Sábado (note: 14-17 = 0)
  };

  const resultados = []; 

  // cria slots para a semana (segunda a sábado)
  for (let dayIndex = 1; dayIndex <= 6; dayIndex++) {
    const currentDay = new Date(proxSeg);                            // Cria uma nova data baseada na próxima segunda-feira
    currentDay.setDate(proxSeg.getDate() + (dayIndex - 1));         // Ajusta data para o dia correto da semana
    for (let i = 0; i < horariosHoras.length; i++) {               
      const hora = horariosHoras[i];
      const cap = capacidadesPorDia[dayIndex][i];      //Acessa a capacidade para o dia (dayIndex) e o horário na posição i
      if (cap <= 0) continue;                         // Se a capacidade for 0 ou negativo, pula para o próximo horário (não cria slot)
      const slotDate = new Date(currentDay);         // Cria uma nova data para o slot
      slotDate.setHours(hora, 0, 0, 0);             // Define a hora do slot (minutos, segundos, ms = 0)
      resultados.push({ date: slotDate, capacidade: cap });  // Armazena o slot com a data e capacidade
    }
  }

  return resultados;
}

async function run() {  // Função principal para popular o banco de dados
  await connect(MONGO_URI);
  console.log('Populando horários...');
  const slots = await gerarSemana();               // Gera os slots para a próxima semana
  // limpar horários futuros 
  const hoje = new Date();
  hoje.setHours(0,0,0,0);
  await HorarioDisponivel.deleteMany({ date: { $gte: hoje } });   // Remove horários futuros existentes
  await HorarioDisponivel.insertMany(slots);                     // Insere os slots gerados no banco de dados
  console.log('Inseridos', slots.length, 'slots.');             // Exibe a quantidade de slots inseridos
  process.exit(0);
}

run().catch(err => {  // Executa a função principal e captura erros
  console.error(err);
  process.exit(1);
});
