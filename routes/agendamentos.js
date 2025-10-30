// routes/agendamentos.js
const express = require('express');                            // Importa o framework Express para criar as rotas
const router = express.Router();                           // Cria um roteador do Express para organizar as rotas
const Agendamento = require('../models/Agendamento');      // Importa o modelo Agendamento para interagir com o banco de dados
const HorarioDisponivel = require('../models/HorarioDisponivel');
const Cliente = require('../models/Cliente');
const mongoose = require('mongoose');                    // Importa o Mongoose para manipulação de IDs e operações no banco

     // BUSCA SLOTS DISPONÍVEIS NO BANCO
    // $gte → greater than or equal (data maior ou igual a agora)
   // $gt → greater than (capacidade maior que 0)
  // sort({ date: 1 }) → ordena por data crescente (mais próximos primeiro)  // GET → BUSCAR/DADOS

router.get('/slots', async (req, res) => {
  try {
    const agora = new Date();
    const slots = await HorarioDisponivel.find({ date: { $gte: agora }, capacidade: { $gt: 0 } }).sort({ date: 1 });
    res.json(slots);  // RETORNA SLOTS ENCONTRADOS
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'erro ao buscar slots' });   // Retorna erro 500 em caso de falha no servidor
  }
});

/**
 * Cria um agendamento:
 * - Verifica cliente (cria se necessário)
 * - Verifica se o slot existe e tem capacidade
 * - Decrementa capacidade (operacao atomica com findOneAndUpdate)
 * - Cria o agendamento referenciando cliente e horario  // POST → CRIAR/DADOS
 */
// routes/agendamentos.js (criar agendamento)
router.post('/', async (req, res) => {  
  try {
           // EXTRAI DADOS DO CORPO DA REQUISIÇÃO
      const { clienteId, nome, telefone, email, horarioId, servico } = req.body;
      let cliente;
                             // VERIFICA/CRIA CLIENTE
      if (clienteId) {
          if (!mongoose.Types.ObjectId.isValid(clienteId)) {                 // Valida o formato do ID do cliente
              return res.status(400).json({ error: 'clienteId inválido' });
          }

          // BUSCA CLIENTE NO BANCO
          cliente = await Cliente.findById(clienteId);
          if (!cliente) {
              return res.status(404).json({ error: 'cliente não encontrado' });
          }
      } else {
          // cria cliente novo com nome e telefone
          if (!nome || !telefone) {
              return res.status(400).json({ error: 'nome e telefone são necessários se clienteId não fornecido' });
          }

          // CRIA NOVO CLIENTE
          cliente = new Cliente({ nome, telefone, email });
          await cliente.save();
      }

                          //  RESERVA O HORÁRIO (OPERAÇÃO ATÔMICA)
                         // findOneAndUpdate → Busca E atualiza em uma operação
                        // { capacidade: { $gt: 0 } } → Só atualiza se tiver vaga
                       // { $inc: { capacidade: -1 } } → Decrementa 1 da capacidade
                      // { new: true } → Retorna o documento atualizado

      const horario = await HorarioDisponivel.findOneAndUpdate(
          { _id: horarioId, capacidade: { $gt: 0 } },
          { $inc: { capacidade: -1 } },
          { new: true }
      );
      // Verificar se horário está disponível
      if (!horario) {
          return res.status(400).json({ error: 'horário indisponível ou inexistente' });
      }
             // CRIA O AGENDAMENTO
      const agendamento = new Agendamento({
          cliente: cliente._id,
          horario: horario._id,
          servico: servico || 'Banho e Tosa'
      });
      await agendamento.save();

      // Popular os dados para retorno
      await agendamento.populate('cliente');
      await agendamento.populate('horario');

      // RETORNA AGENDAMENTO CRIADO COM DADOS COMPLETOS
      res.status(201).json({ agendamento, horario });
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'erro ao criar agendamento' });
  }
});

/**
 * Listar agendamentos de um cliente (por id)
 */
router.get('/cliente/:id', async (req, res) => {     // Rota para listar agendamentos de um cliente específico
  try {
    const clienteId = req.params.id;  // Extrai o ID do cliente dos parâmetros da URL

    
              // BUSCA AGENDAMENTOS DO CLIENTE
              // Ordena do mais recente ao mais antigo
              // populate('horario') → Inclui dados completos do horário
              // sort({ criadoEm: -1 }) → Ordena do mais recente para o mais antigo

    const agendamentos = await Agendamento.find({ cliente: clienteId }).populate('horario').sort({ criadoEm: -1 }); 
    res.json(agendamentos);
  } catch (err) {
    res.status(500).json({ error: 'erro ao buscar agendamentos' });  // Retorna erro 500 em caso de falha no servidor
  }
});

module.exports = router;  // EXPORTA AS ROTAS
