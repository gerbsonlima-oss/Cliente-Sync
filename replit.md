# Workspace

## Overview

pnpm workspace monorepo usando TypeScript. API REST com bases de dados simuladas para Temos Bolsa e Engajji.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/scripts run seed-temos-bolsa` — seed 5000 clientes no Temos Bolsa

## Databases

### Temos Bolsa (`temos_bolsa_clientes`)
- 5.000 clientes brasileiros com dados realistas
- Campos: id, nome, cpf, email, telefone, cidade, estado, cep, endereco, dataNascimento, genero, rendaMensal, statusConta, plano, criadoEm

### Engajji (`engajji_clientes`)
- Começa vazia, populada automaticamente a cada 2 minutos com clientes do Temos Bolsa
- Campos: id, temosBolsaId, nome, cpf, email, telefone, cidade, estado, plano, planoEngajji, statusConta, adicionadoEm

### Configuração da Simulação (`simulation_config`)
- Controla os intervalos e lotes da simulação automática

## API Endpoints

### Temos Bolsa
- `GET /api/temos-bolsa/clientes?page=1&limit=50` — lista clientes com paginação
- `GET /api/temos-bolsa/clientes/:id` — cliente por ID
- `GET /api/temos-bolsa/stats` — estatísticas (total, por estado, por plano)
- `POST /api/temos-bolsa/adicionar` — adiciona clientes manualmente `{ "quantidade": 10 }`

### Engajji
- `GET /api/engajji/clientes?page=1&limit=50` — lista clientes com paginação
- `GET /api/engajji/clientes/:id` — cliente por ID
- `GET /api/engajji/stats` — estatísticas
- `POST /api/engajji/reset` — zera a base Engajji
- `POST /api/engajji/importar` — importa clientes manualmente `{ "quantidade": 10 }`

### Simulação
- `GET /api/simulation/config` — configuração atual
- `PUT /api/simulation/config` — atualiza configuração
- `GET /api/simulation/status` — status da simulação em tempo real

## Simulation Defaults
- Engajji: importa 15 clientes a cada 2 minutos
- Temos Bolsa: adiciona 10 novos clientes a cada 3 minutos

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
