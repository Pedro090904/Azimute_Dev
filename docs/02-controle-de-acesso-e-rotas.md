# 02 — Controle de Acesso, Grupos, Módulos e Proteção de Rotas

> **Referência adotada:** Padrão do repositório `Pedro090904/BoilerPlate_Front_end` adaptado ao contexto multi-tenant e educacional do **Azimute Dev**.

---

## 1. Modelo de Autorização Combinado (ABAC/RBAC)

Para atender cenários organizacionais reais (ex.: um usuário do grupo **`SUTINF`** com perfil **`estagiario`** vê os recursos do grupo `SUTINF` liberados para `estagiario`, mas **não** vê outras trilhas/módulos do mesmo grupo `SUTINF` restritas a `dev` ou `servidor`), a autorização combina **4 camadas**:

1. **Tenant (`tab_tenant`):** Isolamento absoluto dos dados da organização (`id_tenant` + PostgreSQL RLS).
2. **Grupo de Usuários (`tab_grupo_usuario` + `tab_usuario_grupo`):** Unidade/setor dentro do tenant (ex.: `SUTINF`, `COINF`, `DIREX`). Um usuário pode pertencer a um ou mais grupos, cada qual com um **perfil** (`estagiario`, `dev`, `supervisor`, `admin`, `super_admin`).
3. **Permissões de Rotas e Ações (`tab_permissao_grupo`):** Define quais rotas/módulos da plataforma e qual nível (`LEITURA` ou `ESCRITA`) cada par `(grupo, perfil)` possui.
4. **Permissões de Conteúdo/Trilha (`tab_permissao_trilha` / `tab_permissao_modulo`):** Vincula trilhas e módulos específicos a grupos e perfis permitidos. Mesmo dentro do grupo `SUTINF`, uma trilha marcada para `['dev', 'supervisor']` fica invisível e bloqueada (HTTP 403) para `estagiario`.

---

## 2. Padrão de Proteção no Front-end (Espelhado do `BoilerPlate_Front_end`)

O `Azimute_Dev` adotará os mesmos 4 pilares do boilerplate de referência:

### 2.1 Registro Central de Módulos (`core/config/modules.ts`)
- Lista declarativa de módulos (`modulos_sistema`) com `id`, `sigla`, `nome`, `rota`, `icone`, `componente` (carregado via `lazyWithRetry` para evitar quebra de chunk após deploy) e `subMenus`.

### 2.2 `ModulesProvider` (`core/auth/ModulesContext.tsx`)
- Filtra `modulos_sistema` dinamicamente com base em `usuario.rotasPermitidas` (verificando rota principal e `subMenus`), exibindo na navegação apenas o que o usuário tem permissão de acessar.

### 2.3 `useAuth` com `temAcesso` e `temEscrita` (`core/auth/AuthContext.tsx`)
- `temAcesso(recurso, nivelRequerido: 'LEITURA' | 'ESCRITA' = 'LEITURA')`:
  - Libera rotas públicas (`/login`, `/validar`, `/suporte`).
  - Verifica se o usuário possui a rota em `rotasPermitidas` ou chave em `permissoesServicos`.
  - Se `nivelRequerido === 'ESCRITA'`, exige `permissoesServicos[recurso] === 'ESCRITA'`.
- `temEscrita(recurso)`: atalho para `temAcesso(recurso, 'ESCRITA')`.
- Controle de inatividade de sessão + alternância de perfil/grupo simulado apenas quando `VITE_DEMO_MODE=true`.

### 2.4 Componentes de Proteção
- **`<ProtectedRoute endpoint="...">`**: envolve rotas/telas inteiras exigindo `'LEITURA'`; caso contrário exibe tela de Acesso Restrito.
- **`<Can endpoint="..." action="ESCRITA">`**: oculta botões, formulários e ações de criação/edição/homologação quando o usuário só possui `'LEITURA'`.
- **`<SemAcessoGuard />`**: intercepta eventos globais de permissão negada (`403` da API) e exibe modal de bloqueio com redirecionamento seguro.

---

## 3. Fluxo de Dados entre Back-end e Front-end

1. No login (`POST /auth/login` ou `GET /auth/me`), o Back-end NestJS resolve os grupos do usuário no tenant, cruza com `tab_permissao_grupo` e retorna:
   ```json
   {
     "usuario": { "id": "...", "nome": "...", "email": "..." },
     "tenant": { "slug": "semob", "config": { "exigeProcessoSei": true } },
     "grupos": [{ "id": "...", "slug": "sutinf", "nome": "SUTINF", "perfil": "estagiario" }],
     "rotasPermitidas": ["dashboard", "trilhas", "biblioteca", "certificados"],
     "permissoesServicos": {
       "trilhas": "LEITURA",
       "entregas": "ESCRITA",
       "admin-usuarios": "NENHUM"
     }
   }
   ```
2. As consultas de catálogo (`GET /trilhas`, `GET /trilhas/:id`, `GET /biblioteca`) são filtradas **no servidor** pela interseção `(id_tenant, grupos do usuário, perfil no grupo)`, garantindo que nenhuma regra dependa apenas do front-end.
