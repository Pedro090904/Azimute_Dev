-- ============================================================================
-- AZIMUTE DEV — SEED DE CONTEÚDOS SEMOB (MÓDULOS, ETAPAS, BLOCOS, COMPETÊNCIAS
-- E BIBLIOTECA TÉCNICA)
-- ============================================================================

SET search_path TO azimute, public;

-- 1. MÓDULOS DA TRILHA semob-onboarding-dev (v1.0.0)
WITH versao AS (
  SELECT tv.id_tenant, tv.id_trilha_versao
  FROM tab_trilha_versao tv
  JOIN tab_trilha tr ON tr.id_trilha = tv.id_trilha
  JOIN tab_tenant t ON t.id_tenant = tr.id_tenant
  WHERE t.slug = 'semob' AND tr.slug = 'semob-onboarding-dev' AND tv.ativa = TRUE
  LIMIT 1
)
INSERT INTO tab_modulo (id_tenant, id_trilha_versao, ordem, codigo, titulo, descricao, tempo_estimado_min)
SELECT v.id_tenant, v.id_trilha_versao, m.ordem, m.codigo, m.titulo, m.descricao, m.tempo
FROM versao v
CROSS JOIN (VALUES
  (1, 'mod-01-git', 'Git & GitLab Flow Institucional', 'Fluxo de branches, commits semânticos e Code Review na SUTINF.', 90),
  (2, 'mod-02-sql', 'Bancos Relacionais & Engenharia SQL (PostgreSQL)', 'Modelo das três chaves, junções no WHERE e consultas no schema dados_mobilidade.', 180),
  (3, 'mod-03-backend', 'Back-end em Camadas (NestJS + TypeORM)', 'Padrão SISMOB-Boilerplate: Controller, Service, Repository, DTO e Swagger.', 210),
  (4, 'mod-04-frontend', 'Front-end Modular (React + Vite + Proteção de Rotas)', 'Componentização, TanStack Query, ProtectedRoute, Can e ModulesProvider.', 180)
) AS m(ordem, codigo, titulo, descricao, tempo)
WHERE NOT EXISTS (
  SELECT 1 FROM tab_modulo tm WHERE tm.id_trilha_versao = v.id_trilha_versao AND tm.codigo = m.codigo
);

-- 2. ETAPAS DOS MÓDULOS
WITH mods AS (
  SELECT m.id_tenant, m.id_modulo, m.codigo
  FROM tab_modulo m
  JOIN tab_trilha_versao tv ON tv.id_trilha_versao = m.id_trilha_versao
  JOIN tab_trilha tr ON tr.id_trilha = tv.id_trilha
  JOIN tab_tenant t ON t.id_tenant = tr.id_tenant
  WHERE t.slug = 'semob' AND tr.slug = 'semob-onboarding-dev'
)
INSERT INTO tab_etapa (id_tenant, id_modulo, ordem, titulo, tipo_etapa, obrigatoria)
SELECT m.id_tenant, m.id_modulo, e.ordem, e.titulo, e.tipo_etapa, TRUE
FROM mods m
JOIN (VALUES
  ('mod-01-git', 1, 'Manual de Git & GitLab Flow', 'LEITURA'),
  ('mod-01-git', 2, 'Quiz de Git & Versionamento', 'QUIZ'),
  ('mod-02-sql', 1, 'Manual de Bases de Dados & WHERE Join', 'LEITURA'),
  ('mod-02-sql', 2, 'Desafio Prático SQL (25 Questões dados_mobilidade)', 'DESAFIO_SQL'),
  ('mod-03-backend', 1, 'Arquitetura em Camadas NestJS (Boilerplate)', 'LEITURA'),
  ('mod-03-backend', 2, 'Entrega de API de Linhas (Repositório)', 'DESAFIO_REPO'),
  ('mod-04-frontend', 1, 'Padrão Modular & Proteção de Rotas React', 'LEITURA'),
  ('mod-04-frontend', 2, 'Entrega de Tela Protegida (Repositório)', 'DESAFIO_REPO')
) AS e(mod_codigo, ordem, titulo, tipo_etapa) ON e.mod_codigo = m.codigo
WHERE NOT EXISTS (
  SELECT 1 FROM tab_etapa et WHERE et.id_modulo = m.id_modulo AND et.ordem = e.ordem
);

-- 3. BLOCOS DE CONTEÚDO INICIAIS
WITH etapas AS (
  SELECT et.id_tenant, et.id_etapa, m.codigo, et.ordem
  FROM tab_etapa et
  JOIN tab_modulo m ON m.id_modulo = et.id_modulo
  JOIN tab_tenant t ON t.id_tenant = et.id_tenant
  WHERE t.slug = 'semob'
)
INSERT INTO tab_bloco_conteudo (id_tenant, id_etapa, ordem, tipo_bloco, conteudo_json)
SELECT e.id_tenant, e.id_etapa, 1, 'MARKDOWN',
  jsonb_build_object(
    'titulo', 'Visão Geral da Etapa',
    'conteudo', 'Conteúdo oficial da trilha SUTINF/SEMOB armazenado no PostgreSQL. Utilize os blocos, exemplos SQL e desafios práticos para avançar na sua certificação.'
  )
FROM etapas e
WHERE NOT EXISTS (
  SELECT 1 FROM tab_bloco_conteudo b WHERE b.id_etapa = e.id_etapa
);

-- 4. COMPETÊNCIAS DO TENANT SEMOB
INSERT INTO tab_competencia (id_tenant, nome, categoria)
SELECT t.id_tenant, c.nome, c.categoria
FROM tab_tenant t
CROSS JOIN (VALUES
  ('Git & GitLab Flow', 'Versionamento'),
  ('SQL Relacional (PostgreSQL)', 'Dados'),
  ('NestJS em Camadas & DTOs', 'Back-end'),
  ('React Modular & Proteção de Rotas', 'Front-end'),
  ('Segurança Multi-Tenant & RLS', 'Arquitetura')
) AS c(nome, categoria)
WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, nome) DO NOTHING;

-- 5. ARTIGOS DA BIBLIOTECA & GLOSSÁRIO (FULL-TEXT SEARCH)
INSERT INTO tab_artigo_biblioteca (id_tenant, slug, titulo, categoria, conteudo_md, audiencia)
SELECT t.id_tenant, a.slug, a.titulo, a.categoria, a.conteudo_md, 'INTERNO'
FROM tab_tenant t
CROSS JOIN (VALUES
  ('manual-git-sutinf', 'Manual de Git & GitLab Flow (SUTINF)', 'Versionamento', 'Padronização de branches (main, develop, feature/*), commits semânticos e revisão de Merge Requests na SEMOB.'),
  ('manual-sql-dados-mobilidade', 'Guia Prático SQL: Schema dados_mobilidade', 'Banco de Dados', 'Estrutura das tabelas tab_linha, tab_itinerario, tab_itinerario_descritivo, tab_operadora, tab_operadora_linha e tab_horario.'),
  ('manual-backend-nestjs', 'Manual de Desenvolvimento Back-end (SISMOB-Boilerplate)', 'Back-end', 'Arquitetura em camadas Controller -> Service -> Repository, TypeORM, SQL parametrizado, ValidationPipe e Swagger.')
) AS a(slug, titulo, categoria, conteudo_md)
WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO NOTHING;

INSERT INTO tab_glossario (id_tenant, termo, definicao, categoria)
SELECT t.id_tenant, g.termo, g.definicao, g.categoria
FROM tab_tenant t
CROSS JOIN (VALUES
  ('SUTINF', 'Subsecretaria de Tecnologia da Informação da SEMOB-DF.', 'Institucional'),
  ('RLS (Row Level Security)', 'Mecanismo do PostgreSQL que isola linhas por tenant automaticamente na camada de banco.', 'Banco de Dados'),
  ('dados_mobilidade', 'Schema relacional e espacial oficial das linhas, itinerários e horários de transporte público do DF.', 'Banco de Dados'),
  ('SEI-GDF', 'Sistema Eletrônico de Informações utilizado para homologação formal de processos e certificados.', 'Institucional')
) AS g(termo, definicao, categoria)
WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, termo) DO NOTHING;
