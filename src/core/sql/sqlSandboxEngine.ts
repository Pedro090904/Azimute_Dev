import alasql from 'alasql';

export interface SqlExecutionResult {
  success: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTimeMs: number;
  error?: string;
}

export interface SqlValidationReport {
  studentResult: SqlExecutionResult;
  passed: boolean;
  feedback: string;
  hasWhereClause: boolean;
  usedSelectStar: boolean;
  expectedRowCount?: number;
}

let activeCenarioKey: string | null = null;

function registerPostgresFunctions(): void {
  alasql.fn.ST_AsText = (geom: unknown) =>
    (typeof geom === 'string' && geom) || 'LINESTRING(-47.8825 -15.7942, -47.8910 -15.7801)';
  alasql.fn.st_astext = alasql.fn.ST_AsText;

  alasql.fn.LPAD = (str: unknown, len: unknown, padChar: unknown = '0') => {
    const targetLen = Number(len) || 0;
    const pad = padChar !== undefined && padChar !== null ? String(padChar) : '0';
    return String(str ?? '').padStart(targetLen, pad);
  };
  alasql.fn.lpad = alasql.fn.LPAD;

  alasql.fn.SUBSTRING = (str: unknown, start: unknown, length?: unknown) => {
    const s = String(str ?? '');
    const startIdx = Math.max(0, (Number(start) || 1) - 1);
    return length !== undefined && length !== null
      ? s.substring(startIdx, startIdx + Number(length))
      : s.substring(startIdx);
  };
  alasql.fn.substring = alasql.fn.SUBSTRING;

  alasql.fn.CONCAT_WS = (sep: unknown, ...args: unknown[]) =>
    args.filter((v) => v !== null && v !== undefined && v !== '').join(String(sep ?? ', '));
  alasql.fn.concat_ws = alasql.fn.CONCAT_WS;
}

export const DEFAULT_SEMOB_DDL_SEED = `
  DROP TABLE IF EXISTS tab_linha;
  DROP TABLE IF EXISTS tab_itinerario;
  DROP TABLE IF EXISTS tab_itinerario_descritivo;
  DROP TABLE IF EXISTS tab_operadora;
  DROP TABLE IF EXISTS tab_operadora_linha;
  DROP TABLE IF EXISTS tab_horario;

  CREATE TABLE tab_linha (
    id_linha INT PRIMARY KEY,
    cd_linha VARCHAR(20),
    tx_linha VARCHAR(255),
    vl_tarifa NUMBER,
    fx_tarifaria VARCHAR(50),
    sentido VARCHAR(20)
  );
  INSERT INTO tab_linha VALUES
  (1, '0.111', 'RODOVIARIA DO PLANO PILOTO / ASA NORTE (UNB)', 3.80, 'CURTA', 'CIRCULAR'),
  (2, '0.170', 'TAGUATINGA SUL / RODOVIARIA DO PLANO PILOTO', 5.50, 'LONGA', 'IDA_VOLTA'),
  (3, '2204',  'GAMA (TERMINAL BRT) / RODOVIARIA DO PLANO PILOTO', 5.50, 'LONGA', 'IDA_VOLTA'),
  (4, '0.152', 'CEILANDIA CENTRO / ESPLANADA DOS MINISTERIOS', 5.50, 'LONGA', 'IDA_VOLTA'),
  (5, '0.024', 'CIRCULAR W3 NORTE / SUL (EIXO MONUMENTAL)', 2.70, 'CURTA', 'CIRCULAR'),
  (6, '0.812', 'GAMA SUL / PARKSHOPPING / EPIG', 5.50, 'LONGA', 'IDA_VOLTA');

  CREATE TABLE tab_itinerario (
    id_itinerario INT PRIMARY KEY,
    id_linha INT,
    lin_sentido VARCHAR(20),
    lin_extensao NUMBER,
    geo_linhas_lin VARCHAR(255)
  );
  INSERT INTO tab_itinerario VALUES
  (101, 1, 'CIRCULAR', 29.70, '0102000020E610000002000000...'),
  (103, 2, 'IDA',      38.40, '0102000020E610000003000000...'),
  (104, 2, 'VOLTA',    39.10, '0102000020E610000004000000...'),
  (105, 3, 'IDA',      74.80, '0102000020E610000005000000...'),
  (106, 3, 'VOLTA',    76.20, '0102000020E610000006000000...'),
  (107, 4, 'IDA',      71.50, '0102000020E610000007000000...'),
  (108, 5, 'CIRCULAR', 8.90,  '0102000020E610000008000000...'),
  (110, 6, 'IDA',      42.30, '0102000020E610000009000000...');

  CREATE TABLE tab_itinerario_descritivo (
    id_itinerario_descritivo INT PRIMARY KEY,
    id_itinerario INT,
    nm_sequencia INT,
    nm_via VARCHAR(150),
    localidade VARCHAR(100)
  );
  INSERT INTO tab_itinerario_descritivo VALUES
  (1, 101, 1, 'PLATAFORMA E - RODOVIARIA DO PLANO PILOTO', 'Plano Piloto'),
  (2, 101, 2, 'EIXO RODOVIARIO NORTE (EIXAO)', 'Asa Norte'),
  (3, 101, 3, 'VIA L2 NORTE - QUADRAS 406/408', 'Asa Norte'),
  (4, 101, 4, 'CAMPUS UNIVERSITARIO DARCY RIBEIRO (UNB)', 'Asa Norte'),
  (7, 103, 1, 'AVENIDA COMERCIAL SUL - TAGUATINGA', 'Taguatinga'),
  (8, 103, 2, 'VIA EPTG (ESTRADA PARQUE TAGUATINGA)', 'Guará'),
  (9, 103, 3, 'EIXO MONUMENTAL - RODOVIARIA', 'Plano Piloto'),
  (10, 104, 1, 'RODOVIARIA DO PLANO PILOTO - PLATAFORMA D', 'Plano Piloto'),
  (11, 104, 2, 'VIA EPTG (SENTIDO TAGUATINGA)', 'Taguatinga');

  CREATE TABLE tab_operadora (
    id_operadora INT PRIMARY KEY,
    nm_operadora VARCHAR(150),
    nm_cpf_cnpj VARCHAR(25)
  );
  INSERT INTO tab_operadora VALUES
  (10, 'VIACAO PIRACICABANA LTDA', '00.111.222/0001-01'),
  (20, 'AUTO VIACAO MARECHAL', '00.333.444/0001-02'),
  (30, 'VIACAO PIONEIRA LTDA', '00.555.666/0001-03'),
  (40, 'URBI MOBILIDADE URBANA', '00.777.888/0001-04');

  CREATE TABLE tab_operadora_linha (
    id_operadora_linha INT PRIMARY KEY,
    id_linha INT,
    id_operadora INT
  );
  INSERT INTO tab_operadora_linha VALUES
  (501, 1, 10),
  (502, 2, 20),
  (503, 3, 30),
  (504, 3, 10),
  (505, 4, 20),
  (506, 5, 10),
  (507, 6, 30),
  (508, 6, 40);

  CREATE TABLE tab_horario (
    id_horario INT PRIMARY KEY,
    id_operadora_linha INT,
    sentido VARCHAR(20),
    hr_prevista INT,
    domingo CHAR(1),
    segunda CHAR(1),
    terca CHAR(1),
    quarta CHAR(1),
    quinta CHAR(1),
    sexta CHAR(1),
    sabado CHAR(1)
  );
  INSERT INTO tab_horario VALUES
  (901, 501, 'CIRCULAR', 615,  'N', 'S', 'S', 'S', 'S', 'S', 'N'),
  (902, 501, 'CIRCULAR', 730,  'S', 'S', 'S', 'S', 'S', 'S', 'S'),
  (903, 501, 'CIRCULAR', 1815, 'N', 'S', 'S', 'S', 'S', 'S', 'N'),
  (904, 502, 'IDA',      545,  'S', 'S', 'S', 'S', 'S', 'S', 'S'),
  (905, 502, 'IDA',      630,  'N', 'S', 'S', 'S', 'S', 'S', 'N'),
  (906, 502, 'VOLTA',    1730, 'N', 'S', 'S', 'S', 'S', 'S', 'N'),
  (907, 503, 'IDA',      130,  'S', 'S', 'S', 'S', 'S', 'S', 'S'),
  (908, 505, 'IDA',      245,  'S', 'S', 'S', 'S', 'S', 'S', 'S');
`;

/**
 * Inicializa o banco relacional em memória a partir de um script DDL+Seed dinâmico
 * (suportando múltiplos cenários/tenants de tab_sql_cenario) ou do cenário padrão SEMOB.
 */
export function initSqlSandbox(
  scriptDdlSeed: string = DEFAULT_SEMOB_DDL_SEED,
  cenarioKey = 'semob-dados-mobilidade'
): void {
  if (activeCenarioKey === cenarioKey) return;

  registerPostgresFunctions();

  const statements = scriptDdlSeed
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    alasql(stmt);
  }

  activeCenarioKey = cenarioKey;
}

export function resetSqlSandbox(): void {
  activeCenarioKey = null;
}

export interface TabelaSchemaInput {
  nome: string;
  colunas: { nome: string; tipo: string }[];
  linhasExemplo: Record<string, unknown>[];
}

/**
 * Gera um script DDL + INSERTs compatível com AlaSQL a partir dos metadados de tabelas
 * de um desafio (permite executar SQL real sobre qualquer cenário cadastrado).
 */
export function buildDdlSeedFromTabelas(tabelas: TabelaSchemaInput[]): string {
  return tabelas
    .map((tab) => {
      const colsDef = tab.colunas
        .map((c) => {
          const tipoLower = c.tipo.toLowerCase();
          const sqlType =
            tipoLower.includes('int') ? 'INT'
            : tipoLower.includes('num') || tipoLower.includes('dec') ? 'NUMBER'
            : 'VARCHAR(255)';
          return `${c.nome} ${sqlType}`;
        })
        .join(', ');

      const inserts = tab.linhasExemplo
        .map((row) => {
          const vals = tab.colunas
            .map((c) => {
              const v = row[c.nome];
              if (v === null || v === undefined) return 'NULL';
              if (typeof v === 'number') return String(v);
              return `'${String(v).replace(/'/g, "''")}'`;
            })
            .join(', ');
          return `INSERT INTO ${tab.nome} VALUES (${vals});`;
        })
        .join('\n');

      return `DROP TABLE IF EXISTS ${tab.nome};\nCREATE TABLE ${tab.nome} (${colsDef});\n${inserts}`;
    })
    .join('\n');
}

function preprocessPostgresSql(rawSql: string): string {
  return rawSql
    .trim()
    .replace(/--.*$/gm, '')
    .replace(/\bdados_mobilidade\./gi, '')
    .replace(/\bpublic\./gi, '')
    .replace(/::text\b/gi, '')
    .replace(/::varchar\b/gi, '')
    .replace(/\bILIKE\b/gi, 'LIKE')
    .replace(/vl_tarifa\s*=\s*'([0-9.]+)'/gi, 'vl_tarifa = $1');
}

export function executeSandboxSql(
  rawSql: string,
  options?: { scriptDdlSeed?: string; cenarioKey?: string }
): SqlExecutionResult {
  initSqlSandbox(options?.scriptDdlSeed, options?.cenarioKey);
  const start = performance.now();

  const cleaned = rawSql.trim();
  if (!cleaned) {
    return {
      success: false,
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: 'Digite uma consulta SQL antes de executar.',
    };
  }

  if (/\b(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE|CREATE)\b/i.test(cleaned)) {
    return {
      success: false,
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: 'Ambiente de consulta seguro (Read-Only): apenas instruções SELECT são permitidas.',
    };
  }

  try {
    const normalizedSql = preprocessPostgresSql(cleaned);
    const result = alasql(normalizedSql);
    const rows = Array.isArray(result) ? (result as Record<string, unknown>[]) : [];
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

    return {
      success: true,
      columns,
      rows,
      rowCount: rows.length,
      executionTimeMs: Math.round((performance.now() - start) * 100) / 100,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: Math.round((performance.now() - start) * 100) / 100,
      error: `Erro de sintaxe ou execução SQL: ${msg}`,
    };
  }
}

export function validateStudentQuery(
  studentSql: string,
  expectedGabaritoSql: string,
  requireWhere = true,
  options?: { scriptDdlSeed?: string; cenarioKey?: string }
): SqlValidationReport {
  const studentResult = executeSandboxSql(studentSql, options);
  const hasWhereClause = /\bwhere\b/i.test(studentSql);
  const usedSelectStar = /select\s+\*/i.test(studentSql);

  if (!studentResult.success) {
    return {
      studentResult,
      passed: false,
      hasWhereClause,
      usedSelectStar,
      feedback: studentResult.error || 'A consulta contém erros de sintaxe.',
    };
  }

  if (requireWhere && !hasWhereClause) {
    return {
      studentResult,
      passed: false,
      hasWhereClause,
      usedSelectStar,
      feedback:
        'A sua consulta executou, mas não utiliza a cláusula WHERE obrigatória para filtrar ou juntar as tabelas.',
    };
  }

  const expectedResult = executeSandboxSql(expectedGabaritoSql, options);
  if (!expectedResult.success) {
    return {
      studentResult,
      passed: studentResult.rowCount > 0,
      hasWhereClause,
      usedSelectStar,
      feedback: 'Consulta executada com sucesso!',
    };
  }

  if (studentResult.rowCount !== expectedResult.rowCount) {
    return {
      studentResult,
      passed: false,
      hasWhereClause,
      usedSelectStar,
      expectedRowCount: expectedResult.rowCount,
      feedback: `O número de registros retornados (${studentResult.rowCount}) difere do esperado pelo gabarito (${expectedResult.rowCount} registros).`,
    };
  }

  const serializeRows = (rows: Record<string, unknown>[]) =>
    rows
      .map((r) =>
        Object.values(r)
          .map((v) => String(v ?? '').trim().toUpperCase())
          .sort()
          .join('|')
      )
      .sort()
      .join(';;');

  if (serializeRows(studentResult.rows) !== serializeRows(expectedResult.rows)) {
    return {
      studentResult,
      passed: false,
      hasWhereClause,
      usedSelectStar,
      expectedRowCount: expectedResult.rowCount,
      feedback:
        'A quantidade de linhas está certa, mas as colunas selecionadas ou valores diferem do gabarito oficial.',
    };
  }

  return {
    studentResult,
    passed: true,
    hasWhereClause,
    usedSelectStar,
    expectedRowCount: expectedResult.rowCount,
    feedback: 'Resposta Exata! A query retornou exatamente os mesmos dados do gabarito oficial.',
  };
}
