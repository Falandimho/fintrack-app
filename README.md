# 💰 FinTrack

Aplicação web de **controle financeiro pessoal**. Cada pessoa cria a sua conta, registra receitas e despesas, organiza tudo em categorias e acompanha a evolução do dinheiro em gráficos.

🔗 **Demo:** https://fintrack-anthony.onrender.com (crie uma conta para testar)

> Hospedado no plano gratuito do Render: depois de um tempo sem uso, a API "dorme" e o primeiro acesso pode levar até 3 minutos. Depois disso fica rápido. O banco é MySQL no TiDB Cloud.

O repositório reúne as duas partes do projeto:

| Pasta | O que é | Tecnologias |
|---|---|---|
| [`fintrack-backend/`](fintrack-backend) | API REST | Java 17, Spring Boot 4, Spring Security (JWT), JPA, MySQL |
| [`fintrack-frontend/`](fintrack-frontend) | Interface web | React 19, TypeScript, Vite, Tailwind CSS 4, componentes no estilo shadcn/ui, Recharts |

---

## ✨ Funcionalidades

- **Boas-vindas**: quem chega sem estar logado vê uma apresentação rápida do app, um carrossel com frases curtas e ilustrações sobre registrar lançamentos, entender os gráficos, organizar categorias e simular gastos. O carrossel passa sozinho (com botão de pausa, e parado para quem usa "reduzir movimento") e o botão **Vamos começar** leva ao login. Links diretos para outras páginas vão direto ao login.
- **Conta e login**: cadastro com nome, e-mail e senha; o painel inteiro exige login. A sessão dura 12 horas e termina sozinha quando expira, com aviso na tela de login.
- **Visão geral**: cards com saldo, total de receitas e total de despesas do período. Gráficos de receitas e despesas lado a lado, com filtro por **dia, mês ou ano**, e gráfico de despesas por categoria.
- **Lançamentos**: lista de receitas e despesas com busca, filtro por tipo e exclusão.
- **Novo lançamento**: formulário para registrar uma receita ou despesa, com validação dos campos.
- **Simular gasto**: digite um valor e veja como ficaria o saldo depois desse gasto, quanto do saldo ele consome e um aviso de saldo insuficiente quando passa do que você tem. Nada é registrado: é só uma simulação sobre o saldo atual.
- **Categorias**: 20 categorias padrão (criadas automaticamente ao iniciar o backend) e categorias próprias de cada usuário, separadas por tipo (receita ou despesa).
- **Minha conta**: dados da conta e troca de senha. Trocar a senha encerra as outras sessões abertas.

## 🔐 Segurança

- Senhas guardadas com **BCrypt**.
- Autenticação **stateless** com token **JWT** (HS256) assinado pela chave `JWT_SECRET`.
- Cada usuário só vê e altera os próprios dados; o id do usuário vem do token, nunca do corpo da requisição.
- Tokens emitidos antes de uma troca de senha deixam de valer.
- **Limite de tentativas** no login e na troca de senha: após 5 erros seguidos o acesso fica bloqueado por 15 minutos (resposta `429` com `Retry-After`). Também há um limite de 20 erros por IP somando contas e por conta somando IPs. Os valores ficam em `fintrack.tentativas.*` no `application.properties`.

## 🏗️ Arquitetura

```
Navegador ──► nginx (:3000) ──/api/──► Spring Boot (:8080) ──► MySQL
               └─ serve o build do React
```

- O **frontend** é uma SPA com rotas carregadas sob demanda (cada página é um pedaço separado do bundle). Em produção é servido pelo nginx, que também repassa `/api/*` para o backend. Em desenvolvimento o Vite faz o mesmo papel com um proxy.
- O **backend** segue a arquitetura em camadas `Controller → Service → Repository → Model`, com DTOs de entrada e saída e um tratador global de erros que devolve JSON padronizado.

### Estrutura

```
.
├── docker-compose.yml        # banco, backend e frontend
├── .env.example              # variáveis de ambiente (copie para .env)
├── fintrack-backend/
│   ├── bd_fintrack/          # script do banco e dados iniciais
│   └── src/main/java/com/fintrack/fintrack/
│       ├── auth/             # login, cadastro, troca de senha, emissão de tokens
│       ├── config/           # Spring Security e JWT
│       ├── controller/       # endpoints REST
│       ├── service/          # regras de negócio
│       ├── repository/       # Spring Data JPA
│       ├── model/            # entidades
│       ├── dto/              # objetos de entrada e saída
│       ├── exception/        # erros da API
│       └── seguranca/        # limite de tentativas
└── fintrack-frontend/
    └── src/
        ├── Pages/            # Boas-vindas, Início, Lançamentos, Novo lançamento, Simular gasto, Categorias, Conta, Login/Cadastro
        ├── components/       # componentes da aplicação e ui/ (design system)
        ├── hooks/            # dados e sessão
        └── lib/              # cliente da API, sessão, formatação, agregações dos gráficos
```

## 🚀 Como rodar

### Com Docker (recomendado)

Pré-requisito: Docker com Docker Compose.

1. Crie o arquivo `.env` a partir do modelo e gere uma chave para os tokens (32+ caracteres):

   ```bash
   cp .env.example .env
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

   Cole o valor gerado em `JWT_SECRET=` no `.env`. Sem essa chave, o backend gera uma aleatória a cada início e todos precisam entrar de novo depois de um reinício.

2. Suba tudo:

   ```bash
   docker compose up -d --build
   ```

3. Acesse **http://localhost:3000** e crie uma conta.

| Serviço | Endereço |
|---|---|
| Aplicação | http://localhost:3000 |
| API | http://localhost:8080 |
| MySQL | `localhost:3307` (usuário `root`, senha `DB_PASSWORD`, padrão `fintrack`) |

As portas podem ser trocadas no `.env` com `FRONTEND_PORT`, `BACKEND_PORT` e `DB_PORT`.

### Sem Docker

**Backend** (precisa de Java 17 e de um MySQL com o banco `fintrack`; ajuste a conexão em `src/main/resources/application.properties` ou pelas variáveis `SPRING_DATASOURCE_*`):

```bash
cd fintrack-backend
JWT_SECRET=<sua-chave> ./mvnw spring-boot:run
```

**Frontend** (precisa de Node 24):

```bash
cd fintrack-frontend
npm install
npm run dev
```

O Vite abre em http://localhost:5173 e encaminha `/api` para `http://localhost:8080` (ou para `API_PROXY_TARGET`, se definido).

## 📡 API

Todas as rotas, exceto login e cadastro, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/cadastro` | Cria uma conta e devolve um token |
| `POST` | `/auth/login` | Entra e devolve um token |
| `PUT` | `/auth/senha` | Troca a senha e devolve um novo token |
| `GET` | `/auth/me` | Dados do usuário logado |
| `GET` `POST` `PUT` | `/receita` | Lista, cria e edita receitas |
| `DELETE` | `/receita/{id}` | Exclui uma receita |
| `GET` `POST` `PUT` | `/despesa` | Lista, cria e edita despesas |
| `DELETE` | `/despesa/{id}` | Exclui uma despesa |
| `GET` `POST` `PUT` | `/categoria` | Lista, cria e edita categorias |
| `DELETE` | `/categoria/{id}` | Exclui uma categoria própria |
| `GET` | `/relatorio` | Relatório de lançamentos por período |
| `GET` | `/relatorio/saldo/periodo` | Saldo de um período |
| `GET` | `/user/saldo` | Saldo atual |

Pelo frontend, as mesmas rotas ficam sob o prefixo `/api` (ex.: `/api/auth/login`).

## 🧪 Testes e qualidade

```bash
# backend
cd fintrack-backend && ./mvnw test

# frontend
cd fintrack-frontend && npm run lint && npm run build
```

## ⚠️ Limitações conhecidas

- O contador do limite de tentativas fica em memória: zera quando o backend reinicia e não é compartilhado entre várias instâncias.
- Não há recuperação de senha por e-mail.
