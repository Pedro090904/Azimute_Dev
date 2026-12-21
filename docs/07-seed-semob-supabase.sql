-- ============================================================================
-- AZIMUTE DEV — SEED OFICIAL (TENANTS SEMOB & DEMO, GRUPO SUTINF, PERMISSÕES,
-- TRILHAS COM CONTROLE DE ACESSO E CENÁRIO SQL COM 25 QUESTÕES)
-- ============================================================================

SET search_path TO azimute, public;

-- 1. TENANTS
INSERT INTO tab_tenant (slug, nome, documento, status, limite_usuarios, limite_trilhas, config_json)
VALUES
(
  'semob',
  'SEMOB-DF • Subsecretaria de Tecnologia da Informação (SUTINF)',
  '00.000.000/0001-00',
  'ATIVO',
  100,
  20,
  '{"logoUrl": null, "corPrimaria": "#0ea5e9", "exigeProcessoSei": true, "habilitaSqlSandbox": true, "habilitaBibliotecaPublica": false}'::jsonb
),
(
  'demo',
  'Azimute Dev • Ambiente Comercial Demo',
  NULL,
  'ATIVO',
  50,
  10,
  '{"logoUrl": null, "corPrimaria": "#6366f1", "exigeProcessoSei": false, "habilitaSqlSandbox": true, "habilitaBibliotecaPublica": true}'::jsonb
)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  status = EXCLUDED.status,
  config_json = EXCLUDED.config_json;

-- 2. GRUPOS DE USUÁRIOS
INSERT INTO tab_grupo_usuario (id_tenant, slug, nome, descricao)
SELECT t.id_tenant, 'sutinf', 'SUTINF', 'Subsecretaria de Tecnologia da Informação da SEMOB-DF'
FROM tab_tenant t WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO NOTHING;

INSERT INTO tab_grupo_usuario (id_tenant, slug, nome, descricao)
SELECT t.id_tenant, 'coinf', 'COINF', 'Coordenação de Infraestrutura e Operações'
FROM tab_tenant t WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO NOTHING;

INSERT INTO tab_grupo_usuario (id_tenant, slug, nome, descricao)
SELECT t.id_tenant, 'engenharia', 'Engenharia de Software', 'Grupo padrão de demonstração comercial'
FROM tab_tenant t WHERE t.slug = 'demo'
ON CONFLICT (id_tenant, slug) DO NOTHING;

-- 3. CATÁLOGO BASE DE PERMISSÕES
INSERT INTO tab_permissao (codigo, recurso, descricao) VALUES
('TRILHAS_LER', '/trilhas', 'Visualizar trilhas e etapas'),
('ENTREGAS_ESCREVER', '/entregas', 'Submeter desafios e repositórios'),
('BIBLIOTECA_LER', '/biblioteca', 'Consultar biblioteca técnica e glossário'),
('COMPETENCIAS_LER', '/competencias', 'Visualizar mapa de competências'),
('CERTIFICADOS_LER', '/certificados', 'Visualizar e baixar certificados'),
('CERTIFICADOS_HOMOLOGAR', '/certificados', 'Homologar e revogar certificados'),
('SUPERVISOR_ACESSAR', '/supervisor', 'Revisar entregas e acompanhar turma'),
('ADMIN_GERENCIAR', '/admin', 'Gerenciar usuários, grupos, permissões e conteúdos')
ON CONFLICT (codigo) DO NOTHING;

-- 4. MATRIZ DE PERMISSÕES DO GRUPO SUTINF POR PERFIL
WITH semob_sutinf AS (
  SELECT g.id_tenant, g.id_grupo
  FROM tab_grupo_usuario g
  JOIN tab_tenant t ON t.id_tenant = g.id_tenant
  WHERE t.slug = 'semob' AND g.slug = 'sutinf'
)
INSERT INTO tab_permissao_grupo (id_tenant, id_grupo, perfil, recurso, nivel)
SELECT s.id_tenant, s.id_grupo, v.perfil, v.recurso, v.nivel
FROM semob_sutinf s
CROSS JOIN (VALUES
  ('ESTAGIARIO', '/trilhas', 'LEITURA'),
  ('ESTAGIARIO', '/entregas', 'ESCRITA'),
  ('ESTAGIARIO', '/biblioteca', 'LEITURA'),
  ('ESTAGIARIO', '/competencias', 'LEITURA'),
  ('ESTAGIARIO', '/certificados', 'LEITURA'),

  ('DEV', '/trilhas', 'LEITURA'),
  ('DEV', '/entregas', 'ESCRITA'),
  ('DEV', '/biblioteca', 'LEITURA'),
  ('DEV', '/competencias', 'LEITURA'),
  ('DEV', '/certificados', 'LEITURA'),

  ('SERVIDOR', '/trilhas', 'LEITURA'),
  ('SERVIDOR', '/entregas', 'ESCRITA'),
  ('SERVIDOR', '/biblioteca', 'LEITURA'),
  ('SERVIDOR', '/competencias', 'LEITURA'),
  ('SERVIDOR', '/certificados', 'LEITURA'),

  ('SUPERVISOR', '/trilhas', 'LEITURA'),
  ('SUPERVISOR', '/entregas', 'ESCRITA'),
  ('SUPERVISOR', '/biblioteca', 'LEITURA'),
  ('SUPERVISOR', '/competencias', 'LEITURA'),
  ('SUPERVISOR', '/certificados', 'ESCRITA'),
  ('SUPERVISOR', '/supervisor', 'ESCRITA'),

  ('ADMIN', '/trilhas', 'ESCRITA'),
  ('ADMIN', '/entregas', 'ESCRITA'),
  ('ADMIN', '/biblioteca', 'ESCRITA'),
  ('ADMIN', '/competencias', 'ESCRITA'),
  ('ADMIN', '/certificados', 'ESCRITA'),
  ('ADMIN', '/supervisor', 'ESCRITA'),
  ('ADMIN', '/admin', 'ESCRITA')
) AS v(perfil, recurso, nivel)
ON CONFLICT (id_tenant, id_grupo, perfil, recurso) DO UPDATE SET nivel = EXCLUDED.nivel;

-- 5. TRILHAS SEMOB + REGRAS DE ACESSO GRANULAR (ESTAGIÁRIO vs DEV/SERVIDOR)
INSERT INTO tab_trilha (id_tenant, slug, titulo, descricao, audiencia, carga_horaria_h, nota_corte_quiz, status)
SELECT t.id_tenant, 'semob-onboarding-dev',
  'Trilha Oficial de Integração Dev & Dados (SUTINF)',
  'Capacitação padrão em Git, PostgreSQL/dados_mobilidade, NestJS em camadas e React.',
  'INTERNO', 40, 75, 'PUBLICADO'
FROM tab_tenant t WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO NOTHING;

INSERT INTO tab_trilha (id_tenant, slug, titulo, descricao, audiencia, carga_horaria_h, nota_corte_quiz, status)
SELECT t.id_tenant, 'semob-arquitetura-avancada',
  'Arquitetura Corporativa, Segurança & Deploy em Produção (SUTINF)',
  'Trilha restrita a desenvolvedores e servidores da SUTINF para governança de APIs e infraestrutura.',
  'RESTRITO_PERFIL', 20, 80, 'PUBLICADO'
FROM tab_tenant t WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO NOTHING;

-- Versões 1.0.0 das trilhas
INSERT INTO tab_trilha_versao (id_tenant, id_trilha, versao, ativa, notas_versao)
SELECT tr.id_tenant, tr.id_trilha, '1.0.0', TRUE, 'Versão inicial consolidada'
FROM tab_trilha tr
JOIN tab_tenant t ON t.id_tenant = tr.id_tenant
WHERE t.slug = 'semob'
ON CONFLICT (id_trilha, versao) DO NOTHING;

-- Regras em tab_permissao_trilha:
-- Onboarding: visível para ESTAGIARIO, DEV, SERVIDOR, SUPERVISOR, ADMIN do grupo SUTINF
INSERT INTO tab_permissao_trilha (id_tenant, id_trilha, id_grupo, perfil_permitido, pode_visualizar)
SELECT tr.id_tenant, tr.id_trilha, g.id_grupo, p.perfil, TRUE
FROM tab_trilha tr
JOIN tab_tenant t ON t.id_tenant = tr.id_tenant
JOIN tab_grupo_usuario g ON g.id_tenant = t.id_tenant AND g.slug = 'sutinf'
CROSS JOIN (VALUES ('ESTAGIARIO'), ('DEV'), ('SERVIDOR'), ('SUPERVISOR'), ('ADMIN')) AS p(perfil)
WHERE t.slug = 'semob' AND tr.slug = 'semob-onboarding-dev'
ON CONFLICT (id_trilha, id_grupo, perfil_permitido) DO NOTHING;

-- Arquitetura Avançada: visível APENAS para DEV, SERVIDOR, SUPERVISOR, ADMIN (oculta para ESTAGIARIO)
INSERT INTO tab_permissao_trilha (id_tenant, id_trilha, id_grupo, perfil_permitido, pode_visualizar)
SELECT tr.id_tenant, tr.id_trilha, g.id_grupo, p.perfil, TRUE
FROM tab_trilha tr
JOIN tab_tenant t ON t.id_tenant = tr.id_tenant
JOIN tab_grupo_usuario g ON g.id_tenant = t.id_tenant AND g.slug = 'sutinf'
CROSS JOIN (VALUES ('DEV'), ('SERVIDOR'), ('SUPERVISOR'), ('ADMIN')) AS p(perfil)
WHERE t.slug = 'semob' AND tr.slug = 'semob-arquitetura-avancada'
ON CONFLICT (id_trilha, id_grupo, perfil_permitido) DO NOTHING;

-- 6. CENÁRIO SQL SEMOB + 25 QUESTÕES (a..y)
INSERT INTO tab_sql_cenario (id_tenant, slug, titulo, descricao, script_ddl_seed, esquema_visual_json)
SELECT
  t.id_tenant,
  'semob-dados-mobilidade',
  'dados_mobilidade (SEMOB-DF)',
  'Cenário oficial com as 6 tabelas de linhas, itinerários, operadoras e quadros horários do transporte público do DF.',
  $$DROP TABLE IF EXISTS tab_linha;
DROP TABLE IF EXISTS tab_itinerario;
DROP TABLE IF EXISTS tab_itinerario_descritivo;
DROP TABLE IF EXISTS tab_operadora;
DROP TABLE IF EXISTS tab_operadora_linha;
DROP TABLE IF EXISTS tab_horario;
CREATE TABLE tab_linha (id_linha INT PRIMARY KEY, cd_linha VARCHAR(20), tx_linha VARCHAR(255), vl_tarifa NUMBER, fx_tarifaria VARCHAR(50), sentido VARCHAR(20));
INSERT INTO tab_linha VALUES (1, '0.111', 'RODOVIARIA DO PLANO PILOTO / ASA NORTE (UNB)', 3.80, 'CURTA', 'CIRCULAR'), (2, '0.170', 'TAGUATINGA SUL / RODOVIARIA DO PLANO PILOTO', 5.50, 'LONGA', 'IDA_VOLTA'), (3, '2204', 'GAMA (TERMINAL BRT) / RODOVIARIA DO PLANO PILOTO', 5.50, 'LONGA', 'IDA_VOLTA'), (4, '0.152', 'CEILANDIA CENTRO / ESPLANADA DOS MINISTERIOS', 5.50, 'LONGA', 'IDA_VOLTA'), (5, '0.024', 'CIRCULAR W3 NORTE / SUL (EIXO MONUMENTAL)', 2.70, 'CURTA', 'CIRCULAR'), (6, '0.812', 'GAMA SUL / PARKSHOPPING / EPIG', 5.50, 'LONGA', 'IDA_VOLTA');
CREATE TABLE tab_itinerario (id_itinerario INT PRIMARY KEY, id_linha INT, lin_sentido VARCHAR(20), lin_extensao NUMBER, geo_linhas_lin VARCHAR(255));
INSERT INTO tab_itinerario VALUES (101, 1, 'CIRCULAR', 29.70, '0102000020E610000002000000...'), (103, 2, 'IDA', 38.40, '0102000020E610000003000000...'), (104, 2, 'VOLTA', 39.10, '0102000020E610000004000000...'), (105, 3, 'IDA', 74.80, '0102000020E610000005000000...'), (106, 3, 'VOLTA', 76.20, '0102000020E610000006000000...'), (107, 4, 'IDA', 71.50, '0102000020E610000007000000...'), (108, 5, 'CIRCULAR', 8.90, '0102000020E610000008000000...'), (110, 6, 'IDA', 42.30, '0102000020E610000009000000...');
CREATE TABLE tab_itinerario_descritivo (id_itinerario_descritivo INT PRIMARY KEY, id_itinerario INT, nm_sequencia INT, nm_via VARCHAR(150), localidade VARCHAR(100));
INSERT INTO tab_itinerario_descritivo VALUES (1, 101, 1, 'PLATAFORMA E - RODOVIARIA DO PLANO PILOTO', 'Plano Piloto'), (2, 101, 2, 'EIXO RODOVIARIO NORTE (EIXAO)', 'Asa Norte'), (3, 101, 3, 'VIA L2 NORTE - QUADRAS 406/408', 'Asa Norte'), (4, 101, 4, 'CAMPUS UNIVERSITARIO DARCY RIBEIRO (UNB)', 'Asa Norte'), (7, 103, 1, 'AVENIDA COMERCIAL SUL - TAGUATINGA', 'Taguatinga'), (8, 103, 2, 'VIA EPTG (ESTRADA PARQUE TAGUATINGA)', 'Guará'), (9, 103, 3, 'EIXO MONUMENTAL - RODOVIARIA', 'Plano Piloto'), (10, 104, 1, 'RODOVIARIA DO PLANO PILOTO - PLATAFORMA D', 'Plano Piloto'), (11, 104, 2, 'VIA EPTG (SENTIDO TAGUATINGA)', 'Taguatinga');
CREATE TABLE tab_operadora (id_operadora INT PRIMARY KEY, nm_operadora VARCHAR(150), nm_cpf_cnpj VARCHAR(25));
INSERT INTO tab_operadora VALUES (10, 'VIACAO PIRACICABANA LTDA', '00.111.222/0001-01'), (20, 'AUTO VIACAO MARECHAL', '00.333.444/0001-02'), (30, 'VIACAO PIONEIRA LTDA', '00.555.666/0001-03'), (40, 'URBI MOBILIDADE URBANA', '00.777.888/0001-04');
CREATE TABLE tab_operadora_linha (id_operadora_linha INT PRIMARY KEY, id_linha INT, id_operadora INT);
INSERT INTO tab_operadora_linha VALUES (501, 1, 10), (502, 2, 20), (503, 3, 30), (504, 3, 10), (505, 4, 20), (506, 5, 10), (507, 6, 30), (508, 6, 40);
CREATE TABLE tab_horario (id_horario INT PRIMARY KEY, id_operadora_linha INT, sentido VARCHAR(20), hr_prevista INT, domingo CHAR(1), segunda CHAR(1), terca CHAR(1), quarta CHAR(1), quinta CHAR(1), sexta CHAR(1), sabado CHAR(1));
INSERT INTO tab_horario VALUES (901, 501, 'CIRCULAR', 615, 'N', 'S', 'S', 'S', 'S', 'S', 'N'), (902, 501, 'CIRCULAR', 730, 'S', 'S', 'S', 'S', 'S', 'S', 'S'), (903, 501, 'CIRCULAR', 1815, 'N', 'S', 'S', 'S', 'S', 'S', 'N'), (904, 502, 'IDA', 545, 'S', 'S', 'S', 'S', 'S', 'S', 'S'), (905, 502, 'IDA', 630, 'N', 'S', 'S', 'S', 'S', 'S', 'N'), (906, 502, 'VOLTA', 1730, 'N', 'S', 'S', 'S', 'S', 'S', 'N'), (907, 503, 'IDA', 130, 'S', 'S', 'S', 'S', 'S', 'S', 'S'), (908, 505, 'IDA', 245, 'S', 'S', 'S', 'S', 'S', 'S', 'S');$$,
  '[
    {"nome": "tab_linha (tl)", "pk": "id_linha", "colunas": ["id_linha", "cd_linha", "tx_linha", "vl_tarifa", "fx_tarifaria", "sentido"]},
    {"nome": "tab_itinerario (ti)", "pk": "id_itinerario", "colunas": ["id_itinerario", "id_linha", "lin_sentido", "lin_extensao", "geo_linhas_lin"]},
    {"nome": "tab_itinerario_descritivo (tid)", "pk": "id_itinerario_descritivo", "colunas": ["id_itinerario_descritivo", "id_itinerario", "nm_sequencia", "nm_via", "localidade"]},
    {"nome": "tab_operadora_linha (tol)", "pk": "id_operadora_linha", "colunas": ["id_operadora_linha", "id_linha", "id_operadora"]},
    {"nome": "tab_operadora (too)", "pk": "id_operadora", "colunas": ["id_operadora", "nm_operadora", "nm_cpf_cnpj"]},
    {"nome": "tab_horario (th)", "pk": "id_horario", "colunas": ["id_horario", "id_operadora_linha", "sentido", "hr_prevista", "domingo..sabado"]}
  ]'::jsonb
FROM tab_tenant t WHERE t.slug = 'semob'
ON CONFLICT (id_tenant, slug) DO UPDATE SET
  script_ddl_seed = EXCLUDED.script_ddl_seed,
  esquema_visual_json = EXCLUDED.esquema_visual_json;

WITH cenario AS (
  SELECT c.id_tenant, c.id_cenario
  FROM tab_sql_cenario c
  JOIN tab_tenant t ON t.id_tenant = c.id_tenant
  WHERE t.slug = 'semob' AND c.slug = 'semob-dados-mobilidade'
)
INSERT INTO tab_sql_questao (id_tenant, id_cenario, codigo, ordem, grupo, enunciado, dica, sql_gabarito, exige_where, pontos)
SELECT c.id_tenant, c.id_cenario, q.codigo, q.ordem, q.grupo, q.enunciado, q.dica, q.sql_gabarito, q.exige_where, 4
FROM cenario c
CROSS JOIN (VALUES
  ('a', 1,  'Parte I • Linha 0.111', 'Liste as linhas de ônibus disponíveis, trazendo apenas o nome e o número da linha.', 'Selecione cd_linha e tx_linha diretamente de tab_linha tl.', 'select cd_linha, tx_linha from tab_linha tl;', FALSE),
  ('b', 2,  'Parte I • Linha 0.111', 'Apresente o nome, código e extensão especificamente da linha 0.111.', 'Relacione tab_linha tl e tab_itinerario ti no WHERE filtrando 0.111.', $$select cd_linha, tx_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.111');$$, TRUE),
  ('c', 3,  'Parte I • Linha 0.111', 'Qual é a extensão total da linha 0.111?', 'Projete cd_linha e lin_extensao unindo tab_itinerario ti e tab_linha tl.', $$select cd_linha, lin_extensao from tab_itinerario ti, tab_linha tl where ti.id_linha = tl.id_linha and tl.cd_linha in ('0.111');$$, TRUE),
  ('d', 4,  'Parte I • Linha 0.111', 'Qual o traçado espacial (geometria) da linha 0.111?', 'Selecione cd_linha e ti.geo_linhas_lin no WHERE.', $$select cd_linha, ti.geo_linhas_lin from tab_itinerario ti, tab_linha tl where ti.id_linha = tl.id_linha and tl.cd_linha in ('0.111');$$, TRUE),
  ('e', 5,  'Parte I • Linha 0.111', 'Qual é o itinerário em formato de texto descritivo da linha 0.111?', 'Una tab_itinerario_descritivo tid, tab_linha tl e tab_itinerario ti.', $$select tl.cd_linha, tid.nm_sequencia, tid.nm_via from tab_itinerario_descritivo tid, tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.id_itinerario = tid.id_itinerario and tl.cd_linha in ('0.111');$$, TRUE),
  ('f', 6,  'Parte I • Linha 0.111', 'Qual o valor atual da tarifa da linha 0.111?', 'Consulte cd_linha e vl_tarifa em tab_linha.', $$select cd_linha, vl_tarifa from tab_linha where cd_linha in ('0.111');$$, TRUE),
  ('g', 7,  'Parte I • Linha 0.111', 'Quais são os horários de operação da linha 0.111, detalhados por dia da semana e ordem de partida?', 'Relacione tl, tol, th e ti no WHERE e formate hr_prevista com LPAD e CASE WHEN.', $$select tl.cd_linha AS "Linha", ti.lin_sentido AS "Sentido", SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 1, 2) || ':' || SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 3, 2) AS "Horário", CASE WHEN th.domingo = 'S' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'S' THEN 'Todos os dias' WHEN th.domingo = 'N' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'N' THEN 'Segunda a Sexta' ELSE 'Parcial' END AS "Dias de operação" FROM tab_linha tl, tab_operadora_linha tol, tab_horario th, tab_itinerario ti WHERE tl.id_linha = tol.id_linha AND tol.id_operadora_linha = th.id_operadora_linha AND tl.id_linha = ti.id_linha AND tl.cd_linha = '0.111' ORDER BY ti.lin_sentido, th.hr_prevista;$$, TRUE),
  ('h', 8,  'Parte I • Linha 0.111', 'Qual empresa permissionária opera a linha 0.111?', 'Vincule tab_operadora too, tab_operadora_linha tol e tab_linha tl.', $$select cd_linha, nm_operadora from tab_operadora too, tab_operadora_linha tol, tab_linha tl where too.id_operadora = tol.id_operadora and tol.id_linha = tl.id_linha and tl.cd_linha in ('0.111');$$, TRUE),
  ('i', 9,  'Parte II • Linha 0.170', 'Apresente o nome, código e extensão da linha 0.170.', 'Selecione cd_linha, tx_linha e lin_extensao para 0.170.', $$select cd_linha, tx_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');$$, TRUE),
  ('j', 10, 'Parte II • Linha 0.170', 'Qual a extensão da linha 0.170, separada por sentido (ida/volta)?', 'Projete cd_linha, lin_extensao e lin_sentido para 0.170.', $$select cd_linha, lin_extensao, lin_sentido from tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');$$, TRUE),
  ('k', 11, 'Parte II • Linha 0.170', 'Qual o traçado espacial da linha 0.170, segmentado por sentido?', 'Projete cd_linha, lin_sentido e geo_linhas_lin para 0.170.', $$select cd_linha, lin_sentido, geo_linhas_lin from tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');$$, TRUE),
  ('l', 12, 'Parte II • Linha 0.170', 'Qual o itinerário em formato de texto da linha 0.170, por sentido?', 'Una tid, ti e tl e ordene por lin_sentido, nm_sequencia.', $$select tl.cd_linha, ti.lin_sentido, tid.nm_sequencia, tid.nm_via from tab_itinerario_descritivo tid, tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and ti.id_itinerario = tid.id_itinerario and tl.cd_linha in ('0.170') order by ti.lin_sentido, tid.nm_sequencia;$$, TRUE),
  ('m', 13, 'Parte II • Linha 0.170', 'Qual o valor da tarifa da linha 0.170?', 'Consulte vl_tarifa para 0.170.', $$select cd_linha, vl_tarifa from tab_linha where cd_linha in ('0.170');$$, TRUE),
  ('n', 14, 'Parte II • Linha 0.170', 'Quais são os horários da linha 0.170, agrupados por sentido?', 'Mesma estrutura da questão g filtrando 0.170.', $$select tl.cd_linha AS "Linha", ti.lin_sentido AS "Sentido", SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 1, 2) || ':' || SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 3, 2) AS "Horário" FROM tab_linha tl, tab_operadora_linha tol, tab_horario th, tab_itinerario ti WHERE tl.id_linha = tol.id_linha AND tol.id_operadora_linha = th.id_operadora_linha AND tl.id_linha = ti.id_linha AND tl.cd_linha = '0.170' ORDER BY ti.lin_sentido, th.hr_prevista;$$, TRUE),
  ('o', 15, 'Parte II • Linha 0.170', 'Qual empresa opera a linha 0.170?', 'Relacione tl, tol e too para 0.170.', $$select cd_linha, nm_operadora from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora and tl.cd_linha in ('0.170');$$, TRUE),
  ('p', 16, 'Parte III • Cruzamentos & BI', 'Quais linhas do sistema possuem uma extensão superior a 70 km?', 'Filtre lin_extensao > 70.', $$select tl.cd_linha, ti.lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and lin_extensao > 70 order by ti.lin_extensao;$$, TRUE),
  ('q', 17, 'Parte III • Cruzamentos & BI', 'Qual é a linha de ônibus mais curta de todo o sistema?', 'Ordene por lin_extensao LIMIT 1.', $$select cd_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha order by lin_extensao limit 1;$$, TRUE),
  ('r', 18, 'Parte III • Cruzamentos & BI', 'Qual é a linha de ônibus mais longa do sistema?', 'Ordene por lin_extensao DESC LIMIT 1.', $$select cd_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha order by lin_extensao desc limit 1;$$, TRUE),
  ('s', 19, 'Parte III • Cruzamentos & BI', 'Quantas linhas no total operam no formato "circular"?', 'Use count(*) filtrando CIRCULAR.', $$select count(*) from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.lin_sentido in ('CIRCULAR');$$, TRUE),
  ('t', 20, 'Parte III • Cruzamentos & BI', 'Dentre as linhas de sentido circular, qual possui a maior extensão?', 'Filtre CIRCULAR e ordene DESC LIMIT 1.', $$select cd_linha, lin_extensao, lin_sentido from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.lin_sentido in ('CIRCULAR') order by ti.lin_extensao desc limit 1;$$, TRUE),
  ('u', 21, 'Parte III • Cruzamentos & BI', 'Quais linhas possuem a tarifa exata de R$ 5,50?', 'Filtre vl_tarifa = 5.50.', $$select cd_linha, vl_tarifa from tab_linha where vl_tarifa = '5.50';$$, TRUE),
  ('v', 22, 'Parte III • Cruzamentos & BI', 'Quais linhas são operadas especificamente pela empresa "Piracicabana"?', 'Use LIKE %PIRACICABANA%.', $$select cd_linha, nm_operadora from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora and too.nm_operadora like '%PIRACICABANA%';$$, TRUE),
  ('w', 23, 'Parte III • Cruzamentos & BI', 'Quais linhas contêm a palavra "Gama" em sua nomenclatura?', 'Use LIKE %GAMA% em tx_linha.', $$select cd_linha, tx_linha from tab_linha where tx_linha like '%GAMA%';$$, TRUE),
  ('x', 24, 'Parte III • Cruzamentos & BI', 'Quais linhas do sistema possuem operação compartilhada (mais de uma empresa operando)?', 'Agrupe por cd_linha e use HAVING COUNT(DISTINCT nm_operadora) > 1.', $$select cd_linha from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora group by tl.cd_linha having count(distinct too.nm_operadora) > 1;$$, FALSE),
  ('y', 25, 'Parte III • Cruzamentos & BI', 'Quais linhas compõem o sistema noturno e operam de madrugada (00h00 às 04h00)?', 'Filtre hr_prevista BETWEEN 0 AND 400.', $$select cd_linha, hr_prevista from tab_linha tl, tab_operadora_linha tol, tab_horario th where tl.id_linha = tol.id_linha and tol.id_operadora_linha = th.id_operadora_linha and th.hr_prevista between 0 and 400;$$, TRUE)
) AS q(codigo, ordem, grupo, enunciado, dica, sql_gabarito, exige_where)
ON CONFLICT (id_cenario, codigo) DO UPDATE SET
  enunciado = EXCLUDED.enunciado,
  sql_gabarito = EXCLUDED.sql_gabarito;
