# GC Motors — v2.0

Plataforma de venda de veículos com backend Node.js + MongoDB e frontend HTML/CSS/JS.

## 📁 Estrutura

```
gc-motors/
├── server.js              # Servidor Express
├── .env                   # Variáveis de ambiente (crie a partir do .env.example)
├── config/
│   └── db.js              # Conexão MongoDB
├── middleware/
│   └── auth.js            # Autenticação JWT (Bearer token)
├── models/
│   ├── User.js            # Usuário com hash de senha (bcryptjs)
│   └── Vehicle.js         # Veículo com índices e validações
├── routes/
│   ├── auth.js            # POST /api/auth/register  |  POST /api/auth/login
│   └── vehicles.js        # GET/POST/PUT/DELETE /api/vehicles
└── public/
    ├── index.html         # Estoque com filtros e paginação
    ├── login.html         # Login / Cadastro
    ├── dashboard.html     # Painel admin (protegido)
    ├── app.js             # Lógica frontend unificada
    └── style.css          # Design system dark/gold
```

## 🚀 Como rodar

### 1. Pré-requisitos
- [Node.js](https://nodejs.org) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) rodando localmente

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
```bash
cp .env.example .env
# Edite o .env se necessário
```

### 4. Iniciar o servidor
```bash
# Produção
npm start

# Desenvolvimento (auto-reload)
npm run dev
```

Acesse: **http://localhost:3000**

## 🔑 API Endpoints

| Método | Rota | Auth | Descrição |
|--------|------|------|-----------|
| POST | /api/auth/register | ❌ | Criar conta |
| POST | /api/auth/login | ❌ | Login → retorna JWT |
| GET | /api/vehicles | ❌ | Listar com filtros |
| GET | /api/vehicles/:id | ❌ | Detalhes + incrementa views |
| POST | /api/vehicles | ✅ | Criar veículo |
| PUT | /api/vehicles/:id | ✅ | Atualizar veículo |
| DELETE | /api/vehicles/:id | ✅ | Excluir veículo |

### Filtros disponíveis (GET /api/vehicles)
```
?marca=Toyota&ano=2022&min=50000&max=150000&tipo=suv&page=1&limit=12
```

## 🔒 Autenticação
Envie o token JWT no header:
```
Authorization: Bearer <seu_token>
```

## ✅ Melhorias aplicadas (v1 → v2)

- **Senhas hashadas** com bcryptjs (era texto puro)
- **JWT com expiração** de 7 dias (era sem expiração)
- **Bearer token** no header (formato padrão)
- **Rotas prefixadas** com `/api/` (evita conflitos com o frontend)
- **Paginação** nos resultados de veículos
- **Erros tratados** em todas as rotas com try/catch
- **Validações** nos models com mensagens em português
- **Índices** no MongoDB para buscas mais rápidas
- **Variáveis de ambiente** via `.env` (sem segredos no código)
- **Frontend redesenhado** — dark mode, tipografia, animações
- **Login/Registro** em página dedicada com tabs
- **Dashboard** com sidebar e gestão de veículos
