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
