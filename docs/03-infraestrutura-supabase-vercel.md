# 03 — Infraestrutura: Supabase (Banco + Storage) e Vercel

> Registro oficial dos ambientes provisionados e decisões de deploy.

---

## 1. Supabase (PostgreSQL 17 + Storage)

- **Organização:** `Azimute_Dev` (`xgndgnsufacoanlucsps`)
- **Projeto Ativo (Novo):** `azimute-dev`
  - **Project ID / Ref:** `kjkyhfnpuazelwepmyos`
  - **Região:** `sa-east-1` (São Paulo)
  - **Status:** `ACTIVE_HEALTHY` (criado em 21/12/2026)
- **Observação:** O projeto anterior `azimute-dev-prod` (`bxzbaxxumdrrphmdwmpt`, `us-east-2`) encontra-se `INACTIVE` por inatividade e foi substituído pelo `azimute-dev`.
- **Uso definido:** Apenas **Banco PostgreSQL Gerenciado** (schema `azimute`, com RLS) + **Storage** (`azimute-public` para logos e avatares). Toda autenticação e regra de negócio ficam no Back-end NestJS, preservando portabilidade para VPS Hostinger via `pg_dump`/`pg_restore`.

---

## 2. Vercel (Front-end `Azimute_Dev`)

- **Objetivo:** Publicar o front-end `Azimute_Dev` via Vercel MCP com suporte a SPA (`vercel.json` com rewrite para `index.html`).
- **Variáveis de Ambiente previstas:**
  - `VITE_API_URL`: URL da API NestJS (Render/Koyeb na v1).
  - `VITE_DEMO_MODE`: `false` em produção (`true` apenas em ambiente de demonstração comercial).

---

## 3. URLs de Produção (Piloto)
- **Front-end (Vercel):** `https://azimute-dev-gray.vercel.app` (Projeto `azimute-dev`, `prj_HpOrU3loEkigaiWRzq5RRTWNSGE1`)
- **Back-end (Render):** `https://azimute-back.onrender.com` (API: `https://azimute-back.onrender.com/api`, Swagger: `https://azimute-back.onrender.com/api/docs`)
- **Banco de Dados (Supabase):** `azimute-dev` (`kjkyhfnpuazelwepmyos`, `sa-east-1`)
