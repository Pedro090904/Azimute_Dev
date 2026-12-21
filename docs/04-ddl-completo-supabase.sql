-- ============================================================================
-- AZIMUTE DEV — DDL OFICIAL POSTGRESQL 16+ (MULTI-TENANT + GRUPOS + RLS + FTS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

CREATE SCHEMA IF NOT EXISTS azimute;
SET search_path TO azimute, public;

-- ============================================================================
-- 1. DOMÍNIO SAAS: TENANTS, LIMITES DE PLANO E CONFIGURAÇÃO WHITE-LABEL
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_tenant (
    id_tenant           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                VARCHAR(60) NOT NULL UNIQUE,
    nome                VARCHAR(150) NOT NULL,
    documento           VARCHAR(20),
    status              VARCHAR(20) NOT NULL DEFAULT 'TRIAL'
                        CHECK (status IN ('TRIAL', 'ATIVO', 'SUSPENSO', 'CANCELADO')),
    limite_usuarios     INTEGER NOT NULL DEFAULT 25 CHECK (limite_usuarios > 0),
    limite_trilhas      INTEGER NOT NULL DEFAULT 5 CHECK (limite_trilhas > 0),
    valido_ate          TIMESTAMPTZ,
    config_json         JSONB NOT NULL DEFAULT '{
        "logoUrl": null,
        "corPrimaria": "#0ea5e9",
        "exigeProcessoSei": false,
        "habilitaSqlSandbox": true,
        "habilitaBibliotecaPublica": false
    }'::jsonb,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. DOMÍNIO DE ACESSO: USUÁRIOS, GRUPOS, PERMISSÕES GRANULARES E AUDITORIA
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_usuario (
    id_usuario          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                VARCHAR(150) NOT NULL,
    email               VARCHAR(180) NOT NULL UNIQUE,
    senha_hash          VARCHAR(255) NOT NULL,
    avatar_url          TEXT,
    preferencias_json   JSONB NOT NULL DEFAULT '{"tema": "dark", "idioma": "pt-BR"}'::jsonb,
    ativo               BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acesso_em    TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_usuario_tenant (
    id_usuario_tenant   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    perfil              VARCHAR(20) NOT NULL
                        CHECK (perfil IN ('ESTAGIARIO', 'ALUNO', 'DEV', 'SERVIDOR', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')),
    area_setor          VARCHAR(100),
    ativo               BOOLEAN NOT NULL DEFAULT TRUE,
    consentimento_lgpd_em TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, id_usuario)
);

CREATE TABLE IF NOT EXISTS tab_grupo_usuario (
    id_grupo            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    slug                VARCHAR(60) NOT NULL,
    nome                VARCHAR(120) NOT NULL,
    descricao           TEXT,
    ativo               BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, slug)
);

CREATE TABLE IF NOT EXISTS tab_usuario_grupo (
    id_usuario_grupo    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_grupo            UUID NOT NULL REFERENCES tab_grupo_usuario(id_grupo) ON DELETE CASCADE,
    perfil              VARCHAR(20) NOT NULL
                        CHECK (perfil IN ('ESTAGIARIO', 'ALUNO', 'DEV', 'SERVIDOR', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')),
    ativo               BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, id_usuario, id_grupo)
);

CREATE TABLE IF NOT EXISTS tab_permissao (
    id_permissao        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo              VARCHAR(80) NOT NULL UNIQUE,
    recurso             VARCHAR(80) NOT NULL,
    descricao           TEXT
);

CREATE TABLE IF NOT EXISTS tab_permissao_grupo (
    id_permissao_grupo  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_grupo            UUID NOT NULL REFERENCES tab_grupo_usuario(id_grupo) ON DELETE CASCADE,
    perfil              VARCHAR(20) NOT NULL
                        CHECK (perfil IN ('ESTAGIARIO', 'ALUNO', 'DEV', 'SERVIDOR', 'SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')),
    recurso             VARCHAR(80) NOT NULL,
    nivel               VARCHAR(10) NOT NULL CHECK (nivel IN ('LEITURA', 'ESCRITA')),
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, id_grupo, perfil, recurso)
);

CREATE TABLE IF NOT EXISTS tab_convite (
    id_convite          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_grupo            UUID REFERENCES tab_grupo_usuario(id_grupo) ON DELETE SET NULL,
    email               VARCHAR(180) NOT NULL,
    perfil              VARCHAR(20) NOT NULL
                        CHECK (perfil IN ('ESTAGIARIO', 'ALUNO', 'DEV', 'SERVIDOR', 'SUPERVISOR', 'ADMIN')),
    token               VARCHAR(120) NOT NULL UNIQUE,
    convidado_por       UUID REFERENCES tab_usuario(id_usuario),
    expira_em           TIMESTAMPTZ NOT NULL,
    aceito_em           TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_refresh_token (
    id_refresh_token    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    token_hash          VARCHAR(255) NOT NULL UNIQUE,
    expira_em           TIMESTAMPTZ NOT NULL,
    revogado_em         TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_log_auditoria (
    id_log              BIGSERIAL PRIMARY KEY,
    id_tenant           UUID REFERENCES tab_tenant(id_tenant) ON DELETE SET NULL,
    id_usuario          UUID REFERENCES tab_usuario(id_usuario) ON DELETE SET NULL,
    acao                VARCHAR(80) NOT NULL,
    entidade            VARCHAR(60) NOT NULL,
    entidade_id         VARCHAR(80),
    detalhes_json       JSONB,
    ip_origem           VARCHAR(45),
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. DOMÍNIO DE CONTEÚDO: TRILHAS, VERSÕES, MÓDULOS, ETAPAS, BLOCOS E ACESSO
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_trilha (
    id_trilha           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    slug                VARCHAR(100) NOT NULL,
    titulo              VARCHAR(200) NOT NULL,
    descricao           TEXT,
    audiencia           VARCHAR(20) NOT NULL DEFAULT 'INTERNO'
                        CHECK (audiencia IN ('PUBLICO', 'INTERNO', 'RESTRITO_PERFIL')),
    carga_horaria_h     INTEGER NOT NULL DEFAULT 0,
    nota_corte_quiz     INTEGER NOT NULL DEFAULT 70 CHECK (nota_corte_quiz BETWEEN 0 AND 100),
    status              VARCHAR(20) NOT NULL DEFAULT 'RASCUNHO'
                        CHECK (status IN ('RASCUNHO', 'EM_REVISAO', 'PUBLICADO', 'ARQUIVADO')),
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, slug)
);

CREATE TABLE IF NOT EXISTS tab_permissao_trilha (
    id_permissao_trilha UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_trilha           UUID NOT NULL REFERENCES tab_trilha(id_trilha) ON DELETE CASCADE,
    id_grupo            UUID REFERENCES tab_grupo_usuario(id_grupo) ON DELETE CASCADE,
    perfil_permitido    VARCHAR(20) NOT NULL
                        CHECK (perfil_permitido IN ('ESTAGIARIO', 'ALUNO', 'DEV', 'SERVIDOR', 'SUPERVISOR', 'ADMIN', 'TODOS')),
    pode_visualizar     BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_trilha, id_grupo, perfil_permitido)
);

CREATE TABLE IF NOT EXISTS tab_trilha_versao (
    id_trilha_versao    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_trilha           UUID NOT NULL REFERENCES tab_trilha(id_trilha) ON DELETE CASCADE,
    versao              VARCHAR(20) NOT NULL,
    ativa               BOOLEAN NOT NULL DEFAULT TRUE,
    notas_versao        TEXT,
    publicado_em        TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (id_trilha, versao)
);

CREATE TABLE IF NOT EXISTS tab_modulo (
    id_modulo           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_trilha_versao    UUID NOT NULL REFERENCES tab_trilha_versao(id_trilha_versao) ON DELETE CASCADE,
    ordem               INTEGER NOT NULL,
    codigo              VARCHAR(60) NOT NULL,
    titulo              VARCHAR(200) NOT NULL,
    descricao           TEXT,
    tempo_estimado_min  INTEGER DEFAULT 60,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_etapa (
    id_etapa            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_modulo           UUID NOT NULL REFERENCES tab_modulo(id_modulo) ON DELETE CASCADE,
    ordem               INTEGER NOT NULL,
    titulo              VARCHAR(200) NOT NULL,
    tipo_etapa          VARCHAR(30) NOT NULL
                        CHECK (tipo_etapa IN ('LEITURA', 'QUIZ', 'DESAFIO_SQL', 'DESAFIO_REPO', 'PRATICA')),
    obrigatoria         BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_bloco_conteudo (
    id_bloco            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_etapa            UUID NOT NULL REFERENCES tab_etapa(id_etapa) ON DELETE CASCADE,
    ordem               INTEGER NOT NULL,
    tipo_bloco          VARCHAR(40) NOT NULL
                        CHECK (tipo_bloco IN (
                            'MARKDOWN', 'CODIGO', 'CALLOUT', 'TABELA',
                            'VIDEO', 'QUIZ', 'SQL_SANDBOX', 'WIDGET_INTERATIVO'
                        )),
    conteudo_json       JSONB NOT NULL,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. BIBLIOTECA, GLOSSÁRIO E BUSCA GLOBAL (FULL-TEXT SEARCH)
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_artigo_biblioteca (
    id_artigo           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    slug                VARCHAR(120) NOT NULL,
    titulo              VARCHAR(200) NOT NULL,
    categoria           VARCHAR(80) NOT NULL,
    conteudo_md         TEXT NOT NULL,
    audiencia           VARCHAR(20) NOT NULL DEFAULT 'INTERNO'
                        CHECK (audiencia IN ('PUBLICO', 'INTERNO', 'RESTRITO_PERFIL')),
    busca_tsv           TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(titulo, '') || ' ' || coalesce(categoria, '') || ' ' || coalesce(conteudo_md, ''))
    ) STORED,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, slug)
);

CREATE INDEX IF NOT EXISTS idx_artigo_biblioteca_fts ON tab_artigo_biblioteca USING GIN (busca_tsv);

CREATE TABLE IF NOT EXISTS tab_glossario (
    id_termo            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    termo               VARCHAR(120) NOT NULL,
    definicao           TEXT NOT NULL,
    categoria           VARCHAR(60),
    busca_tsv           TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('portuguese', coalesce(termo, '') || ' ' || coalesce(definicao, ''))
    ) STORED,
    UNIQUE (id_tenant, termo)
);

CREATE INDEX IF NOT EXISTS idx_glossario_fts ON tab_glossario USING GIN (busca_tsv);

-- ============================================================================
-- 5. MÓDULO SQL SANDBOX GENÉRICO
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_sql_cenario (
    id_cenario          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    slug                VARCHAR(100) NOT NULL,
    titulo              VARCHAR(200) NOT NULL,
    descricao           TEXT,
    script_ddl_seed     TEXT NOT NULL,
    esquema_visual_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_tenant, slug)
);

CREATE TABLE IF NOT EXISTS tab_sql_questao (
    id_questao          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_cenario          UUID NOT NULL REFERENCES tab_sql_cenario(id_cenario) ON DELETE CASCADE,
    codigo              VARCHAR(20) NOT NULL,
    ordem               INTEGER NOT NULL,
    grupo               VARCHAR(80),
    enunciado           TEXT NOT NULL,
    dica                TEXT,
    sql_gabarito        TEXT NOT NULL,
    exige_where         BOOLEAN NOT NULL DEFAULT TRUE,
    pontos              INTEGER NOT NULL DEFAULT 4,
    UNIQUE (id_cenario, codigo)
);

-- ============================================================================
-- 6. PROGRESSO (EVENT LOG), QUIZZES, ANOTAÇÕES E COMPETÊNCIAS
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_matricula (
    id_matricula        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_trilha_versao    UUID NOT NULL REFERENCES tab_trilha_versao(id_trilha_versao) ON DELETE CASCADE,
    status              VARCHAR(25) NOT NULL DEFAULT 'EM_ANDAMENTO'
                        CHECK (status IN ('EM_ANDAMENTO', 'AGUARDANDO_HOMOLOGACAO', 'CONCLUIDA')),
    percentual_cache    NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    ultima_atividade_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    matriculado_em      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    concluido_em        TIMESTAMPTZ,
    UNIQUE (id_usuario, id_trilha_versao)
);

CREATE TABLE IF NOT EXISTS tab_evento_progresso (
    id_evento           BIGSERIAL PRIMARY KEY,
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_etapa            UUID NOT NULL REFERENCES tab_etapa(id_etapa) ON DELETE CASCADE,
    tipo_evento         VARCHAR(35) NOT NULL
                        CHECK (tipo_evento IN ('ETAPA_INICIADA', 'ETAPA_CONCLUIDA', 'QUIZ_APROVADO', 'SQL_VALIDADO', 'DESAFIO_APROVADO')),
    metadados_json      JSONB,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evento_progresso_usuario ON tab_evento_progresso (id_tenant, id_usuario, id_etapa);

CREATE TABLE IF NOT EXISTS tab_tentativa_quiz (
    id_tentativa        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_etapa            UUID NOT NULL REFERENCES tab_etapa(id_etapa) ON DELETE CASCADE,
    nota_percentual     NUMERIC(5,2) NOT NULL,
    aprovado            BOOLEAN NOT NULL,
    respostas_json      JSONB NOT NULL,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_anotacao_aluno (
    id_anotacao         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_modulo           UUID NOT NULL REFERENCES tab_modulo(id_modulo) ON DELETE CASCADE,
    conteudo            TEXT NOT NULL,
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id_usuario, id_modulo)
);

CREATE TABLE IF NOT EXISTS tab_competencia (
    id_competencia      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    nome                VARCHAR(120) NOT NULL,
    categoria           VARCHAR(60) NOT NULL,
    UNIQUE (id_tenant, nome)
);

CREATE TABLE IF NOT EXISTS tab_usuario_competencia (
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_competencia      UUID NOT NULL REFERENCES tab_competencia(id_competencia) ON DELETE CASCADE,
    nivel_percentual    NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id_usuario, id_competencia)
);

-- ============================================================================
-- 7. ENTREGAS DE DESAFIOS E REVISÃO DO SUPERVISOR
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_entrega_desafio (
    id_entrega          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_etapa            UUID NOT NULL REFERENCES tab_etapa(id_etapa) ON DELETE CASCADE,
    url_repositorio     TEXT,
    observacao_aluno    TEXT,
    checklist_json      JSONB NOT NULL DEFAULT '[]'::jsonb,
    status              VARCHAR(25) NOT NULL DEFAULT 'PENDENTE'
                        CHECK (status IN ('PENDENTE', 'EM_REVISAO', 'AJUSTES_SOLICITADOS', 'APROVADO')),
    enviado_em          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_revisao_entrega (
    id_revisao          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_entrega          UUID NOT NULL REFERENCES tab_entrega_desafio(id_entrega) ON DELETE CASCADE,
    id_supervisor       UUID NOT NULL REFERENCES tab_usuario(id_usuario),
    decisao             VARCHAR(25) NOT NULL CHECK (decisao IN ('AJUSTES_SOLICITADOS', 'APROVADO')),
    comentario          TEXT NOT NULL,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 8. CERTIFICAÇÃO VERIFICÁVEL, NOTIFICAÇÕES E SUPORTE
-- ============================================================================

CREATE TABLE IF NOT EXISTS tab_certificado (
    id_certificado      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    id_trilha_versao    UUID NOT NULL REFERENCES tab_trilha_versao(id_trilha_versao),
    codigo_validacao    VARCHAR(64) NOT NULL UNIQUE,
    carga_horaria_h     INTEGER NOT NULL,
    processo_sei        VARCHAR(60),
    status              VARCHAR(25) NOT NULL DEFAULT 'AGUARDANDO_HOMOLOGACAO'
                        CHECK (status IN ('AGUARDANDO_HOMOLOGACAO', 'EMITIDO', 'REVOGADO')),
    aprovado_por        UUID REFERENCES tab_usuario(id_usuario),
    aprovado_em         TIMESTAMPTZ,
    motivo_revogacao    TEXT,
    ementa_snapshot_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_notificacao (
    id_notificacao      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    titulo              VARCHAR(160) NOT NULL,
    mensagem            TEXT NOT NULL,
    tipo                VARCHAR(30) NOT NULL DEFAULT 'INFO',
    lida                BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tab_chamado_suporte (
    id_chamado          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tenant           UUID NOT NULL REFERENCES tab_tenant(id_tenant) ON DELETE CASCADE,
    id_usuario          UUID NOT NULL REFERENCES tab_usuario(id_usuario) ON DELETE CASCADE,
    assunto             VARCHAR(180) NOT NULL,
    mensagem            TEXT NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'ABERTO'
                        CHECK (status IN ('ABERTO', 'EM_ATENDIMENTO', 'RESOLVIDO')),
    criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 9. ISOLAMENTO MULTI-TENANT VIA ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE tab_grupo_usuario ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_grupo ON tab_grupo_usuario
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_usuario_grupo ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_usuario_grupo ON tab_usuario_grupo
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_permissao_grupo ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_permissao_grupo ON tab_permissao_grupo
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_trilha ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_trilha ON tab_trilha
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_permissao_trilha ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_permissao_trilha ON tab_permissao_trilha
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_matricula ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_matricula ON tab_matricula
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_entrega_desafio ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_entrega ON tab_entrega_desafio
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);

ALTER TABLE tab_certificado ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_certificado ON tab_certificado
    USING (id_tenant = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid);
