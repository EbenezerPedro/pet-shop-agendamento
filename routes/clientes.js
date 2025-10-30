// routes/clientes.js
const express = require('express');                         // Importa o framework Express para criar as rotas
const router = express.Router();                           // Cria um roteador do Express para organizar as rotas
const Cliente = require('../models/Cliente');             // Importa o modelo Cliente para interagir com o banco de dados

// criar cliente (pré-cadastro)
router.post('/', async (req, res) => {
  try {
    const { nome, telefone, email } = req.body;     // Extrai nome, telefone e email do corpo da requisição
    if (!nome || !telefone) return res.status(400).json({ error: 'nome e telefone são obrigatórios' });     // Valida campos obrigatórios
    const cliente = new Cliente({ nome, telefone, email });              // Cria uma nova instância do modelo Cliente
    await cliente.save();                                               // Salva o cliente no banco de dados
    res.status(201).json(cliente);                                     // Retorna o cliente criado com status 201 (Criado)
  } catch (err) {                                                     // Captura erros durante o processo
    console.error(err);
    res.status(500).json({ error: 'erro ao criar cliente' });
  }
});
// Buscar cliente por email

     // Quando fizer uma requisição GET para /api/clientes,
    // execute esta função assíncrona recebendo os objetos 
   // req (requisição) e res (resposta)"

router.get('/email/:email', async (req, res) => {                                 // Rota para buscar cliente pelo email
  try {
      const email = req.params.email.toLowerCase();                           // Extrai o email dos parâmetros da URL e converte para minúsculas
      const cliente = await Cliente.findOne({ email: email });               // Busca o cliente no banco de dados pelo email
      
      if (!cliente) {   // Se não encontrar o cliente, retorna erro 404
          return res.status(404).json({ error: 'Cliente não encontrado' });
      }
      
      res.json(cliente);
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Erro ao buscar cliente' });  // Retorna erro 500 em caso de falha no servidor
  }
});

// listar clientes (opcional: paginação)
router.get('/', async (req, res) => {
  try {  //  Busca os clientes no banco de dados, ordenados por data de criação (mais recentes primeiro), limitando a 200 resultados
    const clientes = await Cliente.find().sort({ criadoEm: -1 }).limit(200);   
     // Retorna a lista de clientes em formato JSON
    res.json(clientes);
  } catch (err) {  // Captura erros durante o processo
    res.status(500).json({ error: 'erro ao buscar clientes' });
  }
});

module.exports = router;   // Exporta o roteador para ser usado em outras partes da aplicação
