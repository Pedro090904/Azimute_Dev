# 06 — Plano de Execução Completo e Priorizado

Este documento organiza **todo o fluxo de implementação** do **Azimute Dev** em etapas sequenciais por nível de prioridade, com entregas claras e critérios de conclusão.

---

## Estado Atual (Já Concluído)

- **Banco de Dados (`azimute-dev` no Supabase, `sa-east-1`):** DDL completo aplicado ([04-ddl-completo-supabase.sql](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/docs/04-ddl-completo-supabase.sql)) com multi-tenancy (`RLS`), FTS (`tsvector`) e tabelas de grupos/permissões granulares.
- **Front-end (`Azimute_Dev`):**
  - Dependências instaladas (`alasql`, `@tanstack/react-query`, `vitest`) e `vercel.json` criado.
  - Camada `core/auth` (`ProtectedRoute`, `Can`, `ModulesProvider`, `SemAcessoGuard`, `permissions.ts`).
  - Motor SQL real (`sqlSandboxEngine.ts`) conectado ao `EditorSQL` e 25 questões da SEMOB (`SemobSqlSandbox.tsx` em `/sql-sandbox`).
  - 9/9 testes unitários, `tsc --noEmit` e `vite build` passando.

---

## Mapa de Etapas por Prioridade

| Etapa | Prioridade | Foco Principal | Resultado Esperado |
| :--- | :---: | :--- | :--- |
| **Etapa 1** | **P0** | Seed Oficial no Supabase (`semob` + `sutinf`) | Banco populado com tenant, grupos, permissões e 25 questões SQL |
| **Etapa 2** | **P0** | Back-end `azimute-api` (Auth + Tenant + Grupos) | API NestJS autenticando com JWT e aplicando RLS + permissões |
| **Etapa 3** | **P1** | Modularização do Front + Conexão Auth/Tenant | Front fatiado, `TenantContext`, cliente HTTP real e `VITE_DEMO_MODE` |
| **Etapa 4** | **P1** | Fluxo Operacional Completo (Trilhas ➔ Certificado) | Progresso, entregas, revisão do Supervisor, biblioteca e certificado no banco |
| **Etapa 5** | **P2** | Segurança, LGPD e Go-Live (Vercel + API) | Auditoria de segurança e plataforma publicada no ar |
| **Etapa 6** | **P3** | Escala Comercial v2 (VPS Hostinger + Billing) | Migração Docker via `pg_dump` e recursos comerciais v2 |

---

## Detalhamento das Etapas

### Etapa 1 (P0) — Seed Oficial no Banco `azimute-dev` (Supabase)
- **O que será feito:**
  1. Criar script de Seed idempotente (`docs/07-seed-semob-supabase.sql`) e aplicar no Supabase.
  2. Popular os tenants `semob` (`exigeProcessoSei: true`) e `demo`.
  3. Popular grupos (`sutinf`) e matriz de permissões por `(grupo, perfil)` (`estagiario`, `dev`, `supervisor`, `admin`).
  4. Cadastrar trilha(s) com regras em `tab_permissao_trilha` (ex.: trilha de onboarding visível para `estagiario`, trilha avançada visível apenas para `dev`/`servidor`).
  5. Inserir o cenário `semob-dados-mobilidade` e as 25 questões (`tab_sql_cenario`, `tab_sql_questao`).
- **Critério de conclusão:** Queries no Supabase retornam os dados completos de `semob`, `sutinf` e das 25 questões SQL.

### Etapa 2 (P0) — Fundação do Back-end (`azimute-api` em NestJS)
- **O que será feito:**
  1. Inicializar `azimute-api` seguindo a arquitetura em camadas (`Controller ➔ Service ➔ Repository` + TypeORM + SQL parametrizado + Swagger + `AllExceptionsFilter`) conectada ao Session Pooler do Supabase.
  2. Implementar `TenantsModule` (configuração pública por slug + limites do plano).
  3. Implementar `AuthModule` (JWT + Refresh Token + `GET /auth/me` devolvendo `grupos`, `rotasPermitidas` e `permissoesServicos`).
  4. Implementar `InvitesModule` (convite por token respeitando `limite_usuarios` do tenant).
  5. Implementar `TenantGuard`, `RolesGuard`, `PermissionGuard` e injeção transacional de `SET LOCAL app.current_tenant_id` para o RLS.
- **Critério de conclusão:** Login real, aceite de convite e `/auth/me` funcionando no Swagger com isolamento de tenant e grupo.

### Etapa 3 (P1) — Modularização do Front-end (`Azimute_Dev`) e Conexão Auth/Tenant
- **O que será feito:**
  1. Criar `TenantContext` e cliente HTTP (`core/http/apiClient.ts`) com refresh automático de token e disparo do evento `azimute:sem-acesso` em respostas `403`.
  2. Isolar `mockData.ts`, `DossieProjetoModal.tsx` e `WireframesFase2Modal.tsx` atrás da flag `VITE_DEMO_MODE`.
  3. Quebrar os 3 arquivos monolíticos em componentes e hooks com TanStack Query:
     - `EtapaVisualizador.tsx` ➔ Registry de Blocos em `BlocoConteudo.tsx` + conteúdos dos módulos SEMOB (`mod-03`, `mod-04`).
     - `SupervisorPainel.tsx` ➔ subcomponentes (fila de entregas, homologação, indicadores da turma).
     - `AdminPainel.tsx` ➔ subcomponentes (gestão de usuários, grupos, permissões de módulo/trilha e conteúdos).
- **Critério de conclusão:** Front autentica na API real, aplica o tema do tenant e exibe menus/trilhas conforme grupo + perfil.

### Etapa 4 (P1) — Fluxo Operacional Completo (API + Front)
- **O que será feito:**
  1. `TracksModule` + `SqlSandboxModule` (listagem filtrada por grupo/perfil e cenários SQL dinâmicos do banco).
  2. `ProgressModule` (`tab_evento_progresso` + cálculo ponderado de conclusão + alerta de inatividade).
  3. `SubmissionsModule` (envio de repositório pelo aluno + revisão/aprovação/ajustes pelo Supervisor).
  4. `CertificatesModule` (emissão, homologação SEI condicional por tenant e validação pública `/validar`).
  5. `LibraryModule` + `SupportModule` (busca FTS `tsvector`, glossário, notificações e chamados).
- **Critério de conclusão:** Ciclo completo (Aluno estuda ➔ resolve SQL/Quiz ➔ envia desafio ➔ Supervisor aprova ➔ Certificado emitido e validado publicamente) 100% no PostgreSQL.

### Etapa 5 (P2) — Segurança, LGPD e Go-Live Piloto
- **O que será feito:**
  1. Hardening da API (CORS restrito, `Helmet`, sanitização XSS, rate limiting) e testes adversariais de permissão entre grupos/perfis/tenants.
  2. Páginas de Termos de Uso / Política de Privacidade (LGPD), revisão responsiva/mobile e `eslint.config.js`.
  3. Deploy do `Azimute_Dev` na **Vercel** (via Vercel MCP) e da `azimute-api` no Render/Koyeb com tenants `semob` e `demo`.
- **Critério de conclusão:** Plataforma publicada em produção com o piloto da SEMOB operacional.

### Etapa 6 (P3) — Escala Comercial v2 (Hostinger & Billing)
- **O que será feito:**
  1. `docker-compose.yml` (NestJS + PostgreSQL 16 + Caddy/Nginx SSL + backup diário) e migração via `pg_dump`/`pg_restore` para VPS Hostinger.
  2. Evoluções comerciais: auto-cadastro Freemium, importação de alunos em lote via CSV e cobrança recorrente.
