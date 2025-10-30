# Pet Shop - Agendamento (Node.js + Express + MongoDB)

## Requisitos
- Node.js (>=16)
- MongoDB rodando localmente (ou apontar MONGO_URI para um MongoDB acessível)

## Instalação
1. Clone o repositório
2. `cd pet-shop-agendamento`
3. `cp .env.example .env` e ajuste `MONGO_URI` se necessário
4. `npm install`
## Criar usuário no MongoDB (mongosh)
No seu terminal com `mongosh` execute:
```js
use petshopDB
db.createUser({
  user: "petshopUser",
  pwd: "petshopPass123",
  roles: [{ role: "readWrite", db: "petshopDB" }]
})
