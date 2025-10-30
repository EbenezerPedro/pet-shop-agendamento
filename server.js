// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const { connect, mongoose } = require('./config/database');

const clientesRouter = require('./routes/clientes');
const agendamentosRouter = require('./routes/agendamentos');
const adminRouter = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// Conexão MongoDB com authSource
const MONGO_URI = process.env.MONGO_URI || 
  'mongodb://petshopUser:petshopPass123@localhost:27017/petshopDB?authSource=petshopDB';

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Frontend estático
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/api/clientes', clientesRouter);
app.use('/api/agendamentos', agendamentosRouter);
app.use('/api/admin', adminRouter);

// Fallback: serve index
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint de teste MongoDB
app.get('/test-mongo', async (req, res) => {
  try {
    const HorarioDisponivel = require('./models/HorarioDisponivel');
    const slots = await HorarioDisponivel.find().limit(5);
    res.json({
      message: 'Conexão com MongoDB OK!',
      sampleSlots: slots
    });
  } catch (err) {
    res.status(500).json({ message: 'Erro ao acessar MongoDB', error: err.message });
  }
});

// Conectar ao MongoDB e iniciar servidor
async function startServer() {
  try {
    await connect(MONGO_URI); // conecta o Mongoose
    console.log('MongoDB conectado com sucesso usando Mongoose!');

    // Listar coleções existentes
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Coleções disponíveis:', collections.map(c => c.name));

    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('Erro detalhado ao conectar no MongoDB:');
    console.error(`- Código do erro: ${err.code || 'N/A'}`);
    console.error(`- Nome do erro: ${err.name || 'N/A'}`);
    console.error(`- Mensagem: ${err.message}`);
    console.log('💡 DICA: Verifique usuário, senha, string de conexão e authSource.');
    process.exit(1);
  }
}

startServer();
