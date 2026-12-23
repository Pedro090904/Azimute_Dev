# 05 — Diário de Implementação

## Entrega 1 — Fundação de Banco, Dependências, Controle de Acesso e Motor SQL (21/12/2026)

### O que foi implementado
1. **Banco de Dados no Supabase (`azimute-dev`, `sa-east-1`, `kjkyhfnpuazelwepmyos`):**
   - Criado e aplicado o DDL completo em [04-ddl-completo-supabase.sql](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/docs/04-ddl-completo-supabase.sql) via migration `init_azimute_schema`.
   - Inclui o schema `azimute`, multi-tenancy com RLS, Full-Text Search (`tsvector`) e as novas tabelas de acesso granular: `tab_grupo_usuario`, `tab_usuario_grupo`, `tab_permissao`, `tab_permissao_grupo` e `tab_permissao_trilha`.

2. **Dependências e Deploy (`Azimute_Dev`):**
   - Instalados `alasql`, `@tanstack/react-query` e `vitest` no [package.json](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/package.json) com scripts `test` e `test:watch`.
   - Criado [vercel.json](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/vercel.json) com rewrite SPA para publicação na Vercel.

3. **Camada Modular de Controle de Acesso (`src/core/auth/` e `src/core/config/`):**
   - Espelhado o padrão de proteção do `BoilerPlate_Front_end` adaptado ao modelo Grupo + Perfil + Trilha:
     - `src/core/auth/types.ts` e `src/core/auth/permissions.ts` (`verificarAcesso`, `podeVisualizarTrilha`, `resolverPermissoesPorPerfil`).
     - `src/core/config/modules.ts` e `src/core/auth/ModulesContext.tsx` (`ModulesProvider`, `useModules`).
     - `src/core/auth/ProtectedRoute.tsx`, `src/core/auth/Can.tsx` e `src/core/auth/SemAcessoGuard.tsx`.
   - Integrado `QueryClientProvider`, `ModulesProvider`, `SemAcessoGuard` e `ProtectedRoute` em [App.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/App.tsx).

4. **Motor SQL Real em Memória (`src/core/sql/sqlSandboxEngine.ts`):**
   - Portado de `portal-estagiario-semob` usando `alasql`, com suporte dinâmico a `scriptDdlSeed` multi-tenant e cenário padrão SEMOB (`DEFAULT_SEMOB_DDL_SEED`).

5. **Validação:**
   - `npm test`: 2 arquivos, 8 testes passando (`permissions.test.ts` e `sqlSandboxEngine.test.ts`).
   - `npm run lint` (`tsc --noEmit`): 0 erros.
   - `npm run build`: build de produção gerado em `dist/`.

---

## Entrega 2 — Motor SQL Real no `EditorSQL`, 25 Questões SEMOB e `<Can />` (21/12/2026)

### O que foi implementado
1. **`api.desafioSQL.executar` conectado ao AlaSQL real:**
   - Adicionado `buildDdlSeedFromTabelas` em [sqlSandboxEngine.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/sql/sqlSandboxEngine.ts) para gerar DDL+INSERTs reais a partir das tabelas de qualquer desafio.
   - Substituída a simulação por `includes()` em [api.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/services/api.ts) pela execução real com `validateStudentQuery`.
2. **25 Questões SQL da SEMOB + Componente `SemobSqlSandbox`:**
   - Portadas todas as 25 questões (`a`..`y`) e o schema `dados_mobilidade.tab_*` para [semobSqlQuestions.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/sql/semobSqlQuestions.ts).
   - Criado o componente modular [SemobSqlSandbox.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/sql/SemobSqlSandbox.tsx) e exposto na rota protegida `/sql-sandbox` em [App.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/App.tsx).
3. **`<Can />` e Filtragem de Trilhas por Grupo/Perfil:**
   - Aplicado `<Can endpoint="/supervisor" />` e `<Can endpoint="/admin" />` no [Layout.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/components/Layout.tsx).
   - Adicionado `regrasAcesso` em [types/index.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/types/index.ts) e filtragem via `podeVisualizarTrilha` em `api.trilhas.listar`.
4. **Validação:**
   - `npm test`: **9/9 testes passando** (incluindo execução real das 25 questões SQL `a`..`y`).
   - `npm run lint` e `npm run build`: aprovados sem erros.

---

## Entrega 3 — Etapa 1 (P0): Seed Oficial `semob` + `sutinf` no Supabase (21/12/2026)

### O que foi implementado
- Criado e aplicado [07-seed-semob-supabase.sql](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/docs/07-seed-semob-supabase.sql) via migration `seed_semob_sutinf_sql` no projeto `azimute-dev` (`kjkyhfnpuazelwepmyos`):
  - **Tenants:** `semob` (`exigeProcessoSei: true`) e `demo`.
  - **Grupos:** `sutinf` e `coinf` (SEMOB), `engenharia` (Demo).
  - **Permissões granulares (`tab_permissao_grupo`):** matriz para `ESTAGIARIO`, `DEV`, `SERVIDOR`, `SUPERVISOR` e `ADMIN` no grupo `sutinf`.
  - **Trilhas com controle por perfil (`tab_permissao_trilha`):** `semob-onboarding-dev` liberada para `ESTAGIARIO`..`ADMIN`, e `semob-arquitetura-avancada` restrita a `DEV`, `SERVIDOR`, `SUPERVISOR`, `ADMIN`.
  - **Cenário SQL + 25 Questões:** `semob-dados-mobilidade` (`tab_sql_cenario`) + 25 questões `a`..`y` (`tab_sql_questao`).

---

## Entrega 4 — Etapa 2 (P0): Fundação do Back-end `azimute-api` (NestJS) (21/12/2026)

### O que foi implementado
- Criado o projeto [azimute-api](file:///p:/Projetos%20Git/Azimute/azimute-api) seguindo a arquitetura em camadas do `BoilerPlate_Back_end` (`Controller ➔ Service ➔ Repository` + `ValidationPipe` + `AllExceptionsFilter` + Swagger):
  - **Conexão Supabase:** [Database.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/config/Database.ts) com `schema: 'azimute'`, `ssl` e `synchronize: false`, além do helper transacional de RLS [RlsContext.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/utils/RlsContext.ts).
  - **Guards:** [Jwt.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/guards/Jwt.ts), [Tenant.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/guards/Tenant.ts), [Roles.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/guards/Roles.ts) e [Permissions.ts](file:///p:/Projetos%20Git/Azimute/azimute-api/src/guards/Permissions.ts).
  - **Módulos P0:**
    - `TenantModule` (`GET /api/tenants/:slug/public-config`, `GET /api/tenants/grupos`)
    - `AuthModule` (`POST /api/auth/login`, `GET /api/auth/me` resolvendo grupos + `rotasPermitidas` + `permissoesServicos`)
    - `InviteModule` (`POST /api/invites` com checagem de `limite_usuarios`, `POST /api/invites/accept`)
- **Validação:** `npm test` (3/3 testes em `guards.spec.ts`), `npm run lint` (`tsc --noEmit`) e `npm run build` (`nest build`) aprovados.

---

## Entrega 5 — Etapa 3 (P1): `azimute_back/` na raiz, `TenantContext`, `apiClient` e Modularização (21/12/2026)

### O que foi implementado
1. **Pasta `azimute_back/` consolidada na raiz (`p:\Projetos Git\Azimute\azimute_back`):**
   - Estrutura completa do back-end NestJS movida para `azimute_back/` com `.env`, `.env.example`, `.gitignore` (ignorando `.env`), `Database.ts` (Supabase SSL + schema `azimute`) e módulos P0 (`Auth`, `Tenant`, `Invite`, Guards + RLS).
2. **Camada HTTP, Tenant e Isolamento de Demo no `Azimute_Dev`:**
   - [env.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/config/env.ts) e [.env.example](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/.env.example) com `VITE_API_URL`, `VITE_DEMO_MODE` e `VITE_TENANT_SLUG`.
   - [apiClient.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/http/apiClient.ts) com envio de JWT + `x-tenant-id` e disparo automático do evento `azimute:sem-acesso` em respostas `403`.
   - [TenantContext.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/tenant/TenantContext.tsx) integrado em [App.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/App.tsx).
   - Modais de protótipo (`DossieProjetoModal`, `WireframesFase2Modal`) isolados sob `ENV.DEMO_MODE` no [Layout.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/components/Layout.tsx).
3. **Hooks TanStack Query e Aba de Grupos/Permissões:**
   - [useTrilhasQuery.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/trilhas/hooks/useTrilhasQuery.ts) e [useSupervisorQuery.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/supervisor/hooks/useSupervisorQuery.ts).
   - [GruposPermissoesTab.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/admin/components/GruposPermissoesTab.tsx) integrado como aba **Grupos & Permissões** no [AdminPainel.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/pages/AdminPainel.tsx).

---

## Entrega 6 — Etapa 4 (P1): Fluxo Operacional Completo (`azimute_back` + `Azimute_Dev`) (21/12/2026)

### O que foi implementado
1. **Módulos operacionais completos no `azimute_back`:**
   - **Trilhas (`TrackModule`):** `GET /api/trilhas` (filtrado por grupo + perfil via `tab_permissao_trilha` + RLS) e `GET /api/trilhas/:id`.
   - **SQL Sandbox (`SqlSandboxModule`):** `GET /api/sql-sandbox/:slug` retornando `script_ddl_seed`, `esquema_visual_json` e questões.
   - **Progresso (`ProgressModule`):** `POST /api/progresso/eventos` e `GET /api/progresso/minha-evolucao`.
   - **Entregas & Revisão (`SubmissionModule`):** `POST /api/entregas`, `GET /api/entregas/fila` e `POST /api/entregas/:id/revisar`.
   - **Certificados (`CertificateModule`):** `GET /api/certificados/validar/:codigo` (público), `GET /api/certificados/fila` e `POST /api/certificados/:id/homologar` (exigindo `processoSei` quando `config_json.exigeProcessoSei = true`).
   - **Biblioteca & Suporte (`LibraryModule` e `SupportModule`):** FTS `tsvector` em artigos/glossário, notificações e chamados.
2. **Camada de consumo no `Azimute_Dev`:**
   - Criado [backendServices.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/http/backendServices.ts) cobrindo todos os endpoints reais da API.
3. **Validação:**
   - **`azimute_back`:** `npm test` (3/3), `npm run lint` (0 erros), `npm run build` concluído.
   - **`Azimute_Dev`:** `npm test` (9/9), `npm run lint` (0 erros), `npm run build` concluído.

---

## Entrega 7 — Etapa 5 (P2): Hardening de Segurança, LGPD e Preparação Vercel (21/12/2026)

### O que foi implementado
1. **Hardening de Segurança no `azimute_back`:**
   - [main.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/main.ts): `x-powered-by` desabilitado, headers de segurança (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`) e CORS restrito por `CORS_ORIGINS`.
   - [Sanitize.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/utils/Sanitize.ts): sanitização contra XSS aplicada em comentários, observações de entregas e chamados de suporte.
2. **Conformidade LGPD no `Azimute_Dev`:**
   - Criada [PaginaPrivacidadeLGPD.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/pages/PaginaPrivacidadeLGPD.tsx) na rota pública `/privacidade` ([App.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/App.tsx)).

---

## Entrega 8 — Etapa A (P0): Autenticação Real, Convites e Permissões do Back-end (22/12/2026)

### O que foi implementado
1. **Seed de Usuários Iniciais no Supabase (`seed_initial_users_semob`):**
   - Criados no tenant `semob` e grupo `sutinf` (senha padrão `Azimute@2026` com hash bcrypt):
     - `admin@semob.df.gov.br` (`ADMIN`)
     - `supervisor@semob.df.gov.br` (`SUPERVISOR`)
     - `estagiario@semob.df.gov.br` (`ESTAGIARIO`)
2. **Login JWT Real e Hidratação de Permissões:**
   - [TelaLogin.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/pages/TelaLogin.tsx) conectado ao `backendServices.auth.login()`.
   - [AppContext.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/context/AppContext.tsx) hidratando `grupos`, `rotasPermitidas` e `permissoesServicos` via `GET /auth/me`.
   - [ProtectedRoute.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/auth/ProtectedRoute.tsx), [Can.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/auth/Can.tsx) e [ModulesContext.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/auth/ModulesContext.tsx) consumindo diretamente as permissões reais retornadas pela API.
3. **Aceite de Convite:**
   - Criada [TelaAceiteConvite.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/pages/TelaAceiteConvite.tsx) nas rotas públicas `/convite` e `/convite/:token` consumindo `POST /invites/accept`.

---

## Entrega 9 — Etapa B (P1): Estudo do Aluno Conectado ao PostgreSQL (22/12/2026)

### O que foi implementado
1. **Novos endpoints no `azimute_back`:**
   - `POST /api/trilhas/:id/matricular` e `GET /api/trilhas/:id` retornando `tab_bloco_conteudo` ([Track.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Track.ts)).
   - `POST /api/progresso/quizzes/:etapaId/submeter`, `GET/PUT /api/progresso/anotacoes/:moduloId` (sanitizado) e `GET /api/progresso/competencias` ([Progress.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Progress.ts)).
2. **Seed de Conteúdos SEMOB no Supabase (`seed_semob_modules_and_competencies`):**
   - Criado [10-seed-conteudos-semob.sql](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/docs/10-seed-conteudos-semob.sql) populando os 4 módulos (`mod-01-git`..`mod-04-frontend`), 8 etapas, blocos de conteúdo, 5 competências, 3 artigos da biblioteca e 4 termos no glossário.
3. **Front-end `Azimute_Dev` conectado à API real:**
   - [backendServices.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/http/backendServices.ts), [SemobSqlSandbox.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/sql/SemobSqlSandbox.tsx) (carregando `script_ddl_seed` e questões do PostgreSQL quando autenticado) e [api.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/services/api.ts) (`trilhas.listar`, `trilhas.obterPorId`, `competencias.listarDoAluno`).

---

## Entrega 10 — Etapa C (P1): Biblioteca FTS, Certificados, Notificações, Chamados e Preferências (22/12/2026)

### O que foi implementado
1. **Novos endpoints no `azimute_back`:**
   - [Certificate.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Certificate.ts): `GET /api/certificados/meus` e `POST /api/certificados/:id/revogar`.
   - [Support.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Support.ts): `PATCH /api/suporte/notificacoes/:id/lida`, `PATCH /api/suporte/notificacoes/ler-todas` e `GET /api/suporte/chamados`.
   - [Auth.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Auth.ts): `PATCH /api/auth/preferencias`.
2. **Conexão no `Azimute_Dev`:**
   - [backendServices.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/http/backendServices.ts) e [api.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/services/api.ts) conectados em `biblioteca.listar` (FTS), `notificacoes.*` e `certificados.*`.

---

## Entrega 11 — Etapa D (P2): Painéis de Gestão (`Supervisor` + `Admin`) e Push Final (22/12/2026)

### O que foi implementado
1. **`azimute_back` (`SupervisorModule` e `AdminModule`):**
   - [Supervisor.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Supervisor.ts): `GET /api/supervisor/alunos` (progresso e dias de inatividade) e `GET /api/supervisor/indicadores`.
   - [Admin.ts](file:///p:/Projetos%20Git/Azimute/azimute_back/src/controller/Admin.ts): `GET /api/admin/usuarios`, `GET/PUT /api/admin/permissoes-trilhas` (`tab_permissao_trilha`) e `PATCH /api/admin/tenant-config`.
2. **`Azimute_Dev`:**
   - [backendServices.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/core/http/backendServices.ts), [GruposPermissoesTab.tsx](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/features/admin/components/GruposPermissoesTab.tsx) (leitura e gravação real da matriz Grupo x Perfil x Trilha no PostgreSQL) e [api.ts](file:///p:/Projetos%20Git/Azimute/Azimute_Dev/src/services/api.ts) (`supervisor.listarAlunos`, `obterFilaEntregas`, `obterFilaCertificados`).
3. **Validação:**
   - `azimute_back`: `npm test` (3/3), `npm run lint` (0 erros), `npm run build` ok.
   - `Azimute_Dev`: `npm test` (9/9), `npm run lint` (0 erros), `npm run build` ok.
