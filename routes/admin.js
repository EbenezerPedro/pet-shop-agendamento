// routes/admin.js
const express = require('express');
const router = express.Router();
const HorarioDisponivel = require('../models/HorarioDisponivel');
const Agendamento = require('../models/Agendamento');
const Cliente = require('../models/Cliente');

/**
 * Retorna todos os horários (incluindo esgotados) a partir de hoje
 */
router.get('/horarios', async (req, res) => {
  try {
    const hoje = new Date();
    const horarios = await HorarioDisponivel.find({ date: { $gte: hoje } }).sort({ date: 1 });
    res.json(horarios);
  } catch (err) {
    res.status(500).json({ error: 'erro ao buscar horários' });
  }
});

/**
 * Retorna agendamentos com cliente e horário (para exibição admin)
 */

router.get('/agendamentos', async (req, res) => {
  try {
    const agendamentos = await Agendamento.find().populate('cliente').populate('horario').sort({ 'horario.date': 1 });
    res.json(agendamentos);
  } catch (err) {
    res.status(500).json({ error: 'erro ao buscar agendamentos' });
  }
});

/**
 * Criar/editar horário disponível (admin)
 * body: { date: ISOString, capacidade: Number }
 */
router.post('/horarios', async (req, res) => {
  try {
    const { date, capacidade } = req.body;
    if (!date || capacidade == null) return res.status(400).json({ error: 'date e capacidade obrigatórios' });
    const d = new Date(date);
    let h = await HorarioDisponivel.findOne({ date: d });
    if (h) {
      h.capacidade = capacidade;
      await h.save();
    } else {
      h = new HorarioDisponivel({ date: d, capacidade });
      await h.save();
    }
    res.json(h);
  } catch (err) {
    res.status(500).json({ error: 'erro ao salvar horário' });
  }
});

// routes/admin.js - Adicionar estas rotas

/**
 * Atualizar status do agendamento
 * body: { status: 'confirmado' | 'em_andamento' | 'concluido' | 'cancelado' | 'nao_compareceu' }
 */
router.put('/agendamentos/:id/status', async (req, res) => {
  try {
      const { id } = req.params;
      const { status } = req.body;

      const statusValidos = ['agendado', 'confirmado', 'em_andamento', 'concluido', 'cancelado', 'nao_compareceu'];
      
      if (!statusValidos.includes(status)) {
          return res.status(400).json({ error: 'Status inválido' });
      }

      const agendamento = await Agendamento.findByIdAndUpdate(
          id,
          { 
              status: status,
              atualizadoEm: new Date()
          },
          { new: true }
      ).populate('cliente').populate('horario');

      if (!agendamento) {
          return res.status(404).json({ error: 'Agendamento não encontrado' });
      }

      res.json(agendamento);
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao atualizar status' });
  }
});

/**
* Buscar agendamento por ID
*/
router.get('/agendamentos/:id', async (req, res) => {
  try {
      const { id } = req.params;
      const agendamento = await Agendamento.findById(id)
          .populate('cliente')
          .populate('horario');

      if (!agendamento) {
          return res.status(404).json({ error: 'Agendamento não encontrado' });
      }

      res.json(agendamento);
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao buscar agendamento' });
  }
});

module.exports = router;
