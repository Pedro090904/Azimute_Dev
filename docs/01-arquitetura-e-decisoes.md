# Azimute Dev — Arquitetura, Diretrizes e Decisões de Produto

> **Pasta oficial de documentação:** `Azimute_Dev/docs/`
> Todas as decisões arquiteturais, modelagem de dados, fluxos de permissão e planos de execução ficam centralizados aqui.

---

## 1. Diretrizes Definidas

1. **Front-end Definitivo (`Azimute_Dev`) — Modular & Componentizado:**
   - Adotar o protótipo `Azimute_Dev` como base definitiva da plataforma.
   - Refatorar para arquitetura modular (*Feature-Driven*): tudo o que puder ser extraído em componente reutilizável, hook ou serviço isolado deve ser componentizado.
   - Migrar os motores reais (`sqlSandboxEngine.ts` com `alasql`, cálculo de progresso ponderado) e o conteúdo da SEMOB do protótipo original (`portal-estagiario-semob`).

2. **Back-end (`azimute-api`) — Padrão NestJS em Camadas:**
   - Construído seguindo a arquitetura do modelo de back-end documentado no `portal-estagiario-semob` (`MANUAL_DESENVOLVIMENTO_BACKEND.html` / `BoilerPlate_Back_end`): separação em camadas, TypeORM, SQL parametrizado, `ValidationPipe`, `AllExceptionsFilter` e Swagger.

3. **Controle de Acesso, Grupos, Perfis e Proteção de Rotas:**
   - Fluxo completo de permissões combinando **Tenant + Grupo de Usuários + Perfil + Permissão de Módulo/Trilha + Proteção de Rotas**:
     - **Usuários** (`tab_usuario`) pertencem a **Grupos** (`tab_grupo_usuario`, ex.: `SUTINF`, `DIREX`) com um **Perfil** (`estagiario`, `dev`, `supervisor`, `admin`, etc.).
     - **Permissões de Grupo e Módulo/Trilha:** permitem que um usuário do grupo `SUTINF` com perfil `estagiario` acesse os recursos do grupo `SUTINF` liberados para `estagiario`, mas **não** acesse outras trilhas/módulos do mesmo grupo `SUTINF` que exijam outro perfil ou permissão específica.
     - **Proteção de Rotas no Front-end:** alinhada ao padrão do boilerplate de front-end do GitHub (aguardando link/acesso ao repositório de referência para espelhar a estrutura exata de guards e módulos).

4. **Infraestrutura, Banco de Dados e Deploy (MCPs Conectados):**
   - **Supabase (Banco PostgreSQL + Storage):**
     - Organização identificada via MCP: `Azimute_Dev` (`xgndgnsufacoanlucsps`).
     - O projeto anterior `azimute-dev-prod` (`us-east-2`) encontra-se `INACTIVE`. Será criado um **novo projeto** na região `sa-east-1` (São Paulo) para receber o DDL atualizado (DDL mestre + tabelas de Grupos e Permissões por Módulo/Trilha).
   - **Vercel (Front-end):**
     - Publicação do repositório `Azimute_Dev` via Vercel MCP.

---

## 2. Extensão Necessária no DDL (Grupos e Permissões Granulares)

O DDL base (`arquitetura_ddl_completo_e_guia_supabase_azimute_dev.md`) já cobre `tab_tenant`, `tab_usuario`, `tab_usuario_tenant`, `tab_trilha`, `tab_modulo`, `tab_etapa` e RLS. Para atender à diretriz de **Grupos + Perfis + Permissões de Módulo/Trilha**, o modelo será estendido com:

- `tab_grupo_usuario`: grupos organizacionais dentro de cada tenant (ex.: `SUTINF`, `COINF`, `FINANCEIRO`).
- `tab_usuario_grupo`: vínculo N:N entre usuário, grupo e papel/perfil dentro do grupo.
- `tab_permissao`: catálogo de ações/recursos (ex.: `TRILHA_VER`, `TRILHA_EDITAR`, `ENTREGA_REVISAR`, `CERTIFICADO_HOMOLOGAR`, `ADMIN_ACESSAR`).
- `tab_permissao_grupo`: permissões atribuídas por `(id_grupo, perfil)`.
- `tab_permissao_modulo` (e/ou `tab_trilha_acesso`): regras explícitas de visibilidade/acesso vinculando uma trilha ou módulo a um `id_grupo` e/ou `perfil` mínimo/permitido — garantindo isolamento fino mesmo dentro do mesmo grupo (ex.: trilhas `SUTINF` exclusivas de `dev`/`servidor` ocultas para `estagiario`).

---

## 3. Pendências / Próximos Pontos de Alinhamento

- [ ] **Boilerplate Front-end (GitHub):** usuário fornecerá o caminho/URL do repositório no GitHub (ou conexão via MCP/clone) para alinhar o padrão exato de proteção de rotas e módulos.
- [ ] **Novo Projeto Supabase:** confirmar nome/região (`sa-east-1`) e criar via `supabase_mcp`, aplicando o DDL completo + extensão de Grupos/Permissões.
- [ ] **Higiene Inicial do `Azimute_Dev`:** corrigir conflito de `esbuild` no `package.json`, instalar dependências (`alasql`, `@tanstack/react-query`, `vitest`) e iniciar a modularização.
