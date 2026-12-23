# 08 — Guia de Teste Local e Fluxo de Deploy (GitHub ➔ Vercel + Render)

---

## 1. Como Testar Localmente (Passo a Passo)

### Passo 1 — Configurar a senha do Supabase no `azimute_back/.env`
Abra o arquivo `azimute_back/.env` e preencha:
- `DB_PASSWORD`: senha definida na criação do banco no Supabase.
- `JWT_SECRET`: uma chave aleatória forte.
- Confirme os demais campos do pooler (`sa-east-1`):
  - `DB_HOST=aws-0-sa-east-1.pooler.supabase.com`
  - `DB_PORT=5432`
  - `DB_SCHEMA=azimute`
  - `DB_USER=postgres.kjkyhfnpuazelwepmyos`
  - `DB_SSL=true`

### Passo 2 — Subir o Back-end (`azimute_back`)
Em um terminal PowerShell:
```powershell
cd "p:\Projetos Git\Azimute\azimute_back"
npm run start:dev
```
- **Swagger (OpenAPI):** `http://localhost:8097/api/docs`
- **Teste rápido de conexão com o Supabase:** abra no navegador ou via `curl`:
  `http://localhost:8097/api/tenants/semob/public-config`
  *(Deve retornar o JSON do tenant `semob` com `exigeProcessoSei: true`.)*

### Passo 3 — Subir o Front-end (`Azimute_Dev`)
Em um segundo terminal PowerShell:
```powershell
cd "p:\Projetos Git\Azimute\Azimute_Dev"
npm run dev
```
- **URL do Front:** `http://localhost:3000`
- **Rotas recomendadas para validar:**
  - `/` e `/trilhas`
  - `/sql-sandbox` (25 questões da SEMOB executando no AlaSQL em memória)
  - `/admin` (aba **Grupos & Permissões**) e `/supervisor`
  - `/privacidade` (LGPD) e `/validar`

### Passo 4 — Rodar Testes Automatizados e Builds
```powershell
# Back-end
cd "p:\Projetos Git\Azimute\azimute_back"
npm test; npm run lint; npm run build

# Front-end
cd "p:\Projetos Git\Azimute\Azimute_Dev"
npm test; npm run lint; npm run build
```

---

## 2. Fluxo de Publicação (GitHub ➔ Vercel + Render)

1. **GitHub:**
   - Garantir que `azimute_back/.env` e `Azimute_Dev/.env` estão ignorados pelo `.gitignore` antes do commit/push.
2. **Back-end no Render (`azimute_back`):**
   - Criar Web Service conectado ao repositório (`Root Directory`: `azimute_back`).
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start:prod`
   - Configurar as variáveis de ambiente (`DB_*`, `JWT_SECRET`, `CORS_ORIGINS=https://<sua-url>.vercel.app`).
3. **Front-end na Vercel (`Azimute_Dev`):**
   - Criar/vincular projeto `azimute-dev` (`Root Directory`: `Azimute_Dev`).
   - Configurar `VITE_API_URL=https://<sua-api>.onrender.com/api`, `VITE_DEMO_MODE=false` e `VITE_TENANT_SLUG=semob`.

---

## 3. Guia Completo: Publicando o `azimute_back` no Render

### 3.1 Qual serviço escolher
1. Acesse [dashboard.render.com](https://dashboard.render.com) e clique em **New + ➔ Web Service**.
2. Conecte sua conta do GitHub e selecione o repositório **`azimute_back`**.

### 3.2 Configurações do Web Service
- **Name:** `azimute-back` (ou `azimute-api`)
- **Region:** `Oregon (US West)` ou `Ohio (US East)` (qualquer região gratuita funciona bem com o Supabase `sa-east-1`)
- **Branch:** `main`
- **Root Directory:** *(deixe em branco, pois o repositório já é a raiz do `azimute_back`)*
- **Runtime:** `Node`
- **Build Command:**
  ```bash
  npm install && npm run build
  ```
- **Start Command:**
  ```bash
  npm run start:prod
  ```
- **Instance Type:** `Free` (para piloto/validação) ou `Starter` (para evitar *cold start* de ~50s após 15 min sem uso).

### 3.3 Variáveis de Ambiente (Environment Variables)
Na etapa **Environment Variables** (ou depois em **Environment ➔ Add Environment Variable**), cadastre exatamente:

| Chave (`Key`) | Valor (`Value`) |
| :--- | :--- |
| `APP_PREFIX` | `api` |
| `DB_HOST` | `aws-1-sa-east-1.pooler.supabase.com` |
| `DB_PORT` | `5432` |
| `DB_SERVICE_NAME` | `postgres` |
| `DB_SCHEMA` | `azimute` |
| `DB_USER` | `postgres.kjkyhfnpuazelwepmyos` |
| `DB_PASSWORD` | *(a mesma senha que você validou no `.env` local)* |
| `DB_SSL` | `true` |
| `DB_SYNCHRONIZE` | `false` |
| `DB_LOGGING` | `false` |
| `JWT_SECRET` | *(chave aleatória longa e forte)* |
| `JWT_EXPIRES_IN` | `1d` |
| `JWT_REFRESH_EXPIRES_DAYS` | `7` |
| `CORS_ORIGINS` | `https://<seu-projeto>.vercel.app,http://localhost:3000` |

> **Dica:** Não precisa definir `PORT`, pois o Render injeta a porta automaticamente e o `src/main.ts` já lê `process.env.PORT`.

### 3.4 Como Validar após o Deploy no Render
1. Aguarde o status ficar **Live** (verde) nos logs do Render.
2. Abra a URL gerada pelo Render (ex.: `https://azimute-back.onrender.com`):
   - **Swagger:** `https://azimute-back.onrender.com/api/docs`
   - **Teste real no Supabase:** `https://azimute-back.onrender.com/api/tenants/semob/public-config`
3. Depois, na **Vercel** (`azimute-dev`), configure:
   - `VITE_API_URL=https://azimute-back.onrender.com/api`
   - `VITE_DEMO_MODE=false`
   - `VITE_TENANT_SLUG=semob`
   e faça um **Redeploy** do front-end.
