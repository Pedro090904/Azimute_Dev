# 09 — Mapeamento Completo de Telas, Mocks e Plano de Ação (100% Real)

> Este documento mapeia **todas as telas e fluxos** do `Azimute_Dev`, aponta exatamente o que ainda está mockado e organiza os **Planos de Ação por Etapa** para substituir 100% dos mocks por dados reais do PostgreSQL (`azimute_back` + Supabase).

---

## 1. Mapeamento Completo do Fluxo de Telas vs. Mocks

| # | Fluxo / Tela | Rota | O que está Mockado Hoje | Fonte Real (API / Banco) | Status no `azimute_back` |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Login & Sessão** (`TelaLogin`, `AppContext`) | `/login`, Global | `DEFAULT_USER` (Lucas Mendes), `setRole()`, `BRANDS` em `mockData.ts`, login simulado sem JWT | `POST /auth/login`, `GET /auth/me`, `GET /tenants/:slug/public-config` | **Pronto** (`AuthModule`, `TenantModule`) |
| 2 | **Aceite de Convite** *(nova tela)* | `/convite/:token` | Não existe tela ainda (usuários são simulados) | `POST /invites/accept` (`tab_convite`) | **Pronto** (`InviteModule`) |
| 3 | **Dashboard do Aluno** (`DashboardAluno`) | `/` | Trilhas, certificados e métricas (`diasSeguidos`, `pontos`) vindos de `mockData.ts`/`localStorage` | `GET /trilhas`, `GET /progresso/minha-evolucao`, `GET /certificados/meus` | Parcial (falta `GET /certificados/meus`) |
| 4 | **Trilhas** (`TrilhasLista`, `TrilhaDetalhe`) | `/trilhas`, `/trilhas/:id` | `TRILHA_*` em `mockData.ts` + inscrição em `localStorage` | `GET /trilhas` (filtrado por grupo+perfil), `GET /trilhas/:id`, `POST /trilhas/:id/matricular` | Parcial (falta `matricular`) |
| 5 | **Visualizador de Etapa** (`EtapaVisualizador`, `BlocoConteudo`, `EditorSQL`, `SemobSqlSandbox`) | `/trilhas/:id/etapas/:etapaId`, `/sql-sandbox` | Blocos de aula, quizzes, anotações, entregas e questões SQL locais (`mockData.ts` / `semobSqlQuestions.ts`) | `GET /trilhas/:id` (`tab_bloco_conteudo`), `GET /sql-sandbox/:slug`, `POST /progresso/eventos`, `POST /entregas`, Quiz & Anotações | Parcial (faltam endpoints de `Quiz` e `Anotações`) |
| 6 | **Competências** (`CompetenciasAluno`) | `/competencias` | `COMPETENCIAS_ALUNO_MOCK` | `GET /progresso/competencias` (`tab_usuario_competencia`) | Pendente |
| 7 | **Biblioteca & Busca Global** (`Biblioteca`, `BuscaGlobal`) | `/biblioteca` | `BIBLIOTECA_CONTEUDOS` em `mockData.ts` + favoritos em `localStorage` | `GET /biblioteca?q=...`, `GET /biblioteca/glossario?q=...` (FTS `tsvector`) | **Pronto** (falta favoritos no banco) |
| 8 | **Certificados & Validação** (`CertificadosLista`, `ValidacaoPublica`) | `/certificados`, `/validar` | `CERTIFICADO_EXEMPLO`, `CERTIFICADO_AVULSA_EXEMPLO` | `GET /certificados/validar/:codigo`, `GET /certificados/meus` | Parcial (`validar` pronto) |
| 9 | **Notificações, Perfil & Suporte** (`CentralNotificacoes`, `PerfilPreferencias`, `PaginaAjudaSuporte`) | `/notificacoes`, `/perfil`, `/suporte` | `NOTIFICACOES_MOCK`, `CHAMADOS_SUPORTE_MOCK`, preferências em `localStorage` | `GET /suporte/notificacoes`, `POST /suporte/chamados`, `PATCH /auth/preferencias` | Parcial (faltam listar chamados, marcar lida e prefs) |
| 10 | **Painel do Supervisor** (`SupervisorPainel`) | `/supervisor` | `ALUNOS_SUPERVISOR_MOCK`, `FILA_ENTREGAS_MOCK`, `FILA_CERTIFICADOS_MOCK`, `PADROES_ERRO_TURMA_MOCK`, `COMPETENCIAS_TURMA_MOCK` | `GET /entregas/fila`, `POST /entregas/:id/revisar`, `GET /certificados/fila`, `POST /certificados/:id/homologar` + indicadores/revogação | Parcial (faltam alunos, indicadores e revogar) |
| 11 | **Painel do Admin** (`AdminPainel`, `GruposPermissoesTab`) | `/admin` | `usuariosSimulados` hardcoded, `CONTEUDOS_ADMIN_MOCK`, `BANCO_PERGUNTAS_MOCK`, `BRANDS`, matriz local de grupos | `AdminModule` (CRUD usuários/convites, grupos/permissões, trilhas/blocos/quizzes, config white-label) | Pendente |
| 12 | **LGPD & Sistema** (`PaginaPrivacidadeLGPD`, `PaginaErro`, Modais Demo) | `/privacidade`, `/404` | Modais demo já isolados sob `VITE_DEMO_MODE` | Sem mock de domínio | **Pronto** |

---

## 2. Planos de Ação por Etapa (Do Mock ao Produto Real)

### Etapa A — Autenticação Real, Convites e `AppContext` (Prioridade P0)
- **Objetivo:** Eliminar o usuário fake `Lucas Mendes` e o `setRole()` de simulação em produção.
- **Ações:**
  1. Atualizar `TelaLogin.tsx` para chamar `backendServices.auth.login(email, senha, slug)` e armazenar JWT + tenant.
  2. Atualizar `AppContext.tsx` para hidratar o usuário real via `GET /auth/me` (preenchendo `grupos`, `rotasPermitidas` e `permissoesServicos`), mantendo `setRole()` apenas se `ENV.DEMO_MODE === true`.
  3. Criar a página pública `TelaAceiteConvite.tsx` (`/convite/:token`) consumindo `POST /invites/accept`.
  4. Criar um script/seed de usuário inicial (`ADMIN` e `ESTAGIARIO` no grupo `SUTINF`) no Supabase para o primeiro login real.

### Etapa B — Trilhas, Conteúdos, Quiz, Anotações e SQL Sandbox Real (Prioridade P1)
- **Objetivo:** Fazer o fluxo de estudo do aluno persistir 100% no PostgreSQL.
- **Ações no `azimute_back`:**
  1. Adicionar `POST /trilhas/:id/matricular` (`tab_matricula`).
  2. Adicionar `GET /trilhas/:id` retornando também `tab_bloco_conteudo` de cada etapa.
  3. Adicionar `POST /quizzes/:etapaId/submeter` (`tab_tentativa_quiz`) e `GET/PUT /anotacoes/:moduloId` (`tab_anotacao_aluno`).
  4. Adicionar `GET /progresso/competencias` (`tab_usuario_competencia`).
- **Ações no `Azimute_Dev`:**
  1. Conectar `TrilhasLista`, `TrilhaDetalhe`, `DashboardAluno` e `CompetenciasAluno` aos hooks TanStack Query com `backendServices`.
  2. Conectar `SemobSqlSandbox.tsx` a `GET /sql-sandbox/semob-dados-mobilidade` (usando `script_ddl_seed` e as 25 questões do banco) + `POST /progresso/eventos` (`SQL_VALIDADO`).
  3. Popular o banco (Seed de conteúdo) com os módulos `mod-03`, `mod-04` e artigos iniciais da biblioteca/glossário.

### Etapa C — Biblioteca FTS, Certificados, Notificações e Suporte (Prioridade P1)
- **Objetivo:** Fechar todas as telas transversais do aluno e a validação pública.
- **Ações no `azimute_back`:**
  1. Adicionar `GET /certificados/meus` e `POST /certificados/:id/revogar`.
  2. Adicionar `GET /suporte/chamados`, `PATCH /suporte/notificacoes/:id/lida` e `PATCH /auth/preferencias`.
- **Ações no `Azimute_Dev`:**
  1. Conectar `Biblioteca.tsx` e `BuscaGlobal.tsx` a `GET /biblioteca` e `GET /biblioteca/glossario`.
  2. Conectar `CertificadosLista.tsx` e `ValidacaoPublica.tsx` à API real de certificados.
  3. Conectar `CentralNotificacoes.tsx`, `PaginaAjudaSuporte.tsx` e `PerfilPreferencias.tsx` à API.

### Etapa D — Painéis de Gestão Reais (`SupervisorPainel` + `AdminPainel`) e Remoção Final do `mockData.ts` (Prioridade P2)
- **Objetivo:** Operação real de Supervisores e Administradores + eliminação dos mocks do bundle de produção.
- **Ações no `azimute_back`:**
  1. Completar `SupervisorController`: `GET /supervisor/alunos` (com alerta de inatividade) e `GET /supervisor/indicadores`.
  2. Criar `AdminModule`: CRUD de convites/usuários, CRUD de grupos e matriz (`tab_permissao_grupo`, `tab_permissao_trilha`), CRUD de trilhas/blocos/quizzes e atualização de `tab_tenant.config_json`.
- **Ações no `Azimute_Dev`:**
  1. Conectar `SupervisorPainel.tsx` (usando `useSupervisorDashboardQuery`) às filas reais de entregas e certificados.
  2. Conectar `AdminPainel.tsx` e `GruposPermissoesTab.tsx` ao `AdminModule`.
  3. Carregar `mockData.ts` apenas dinamicamente quando `ENV.DEMO_MODE === true` (ou removê-lo das rotas de produção).
