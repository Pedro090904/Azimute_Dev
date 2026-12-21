import { describe, it, expect, beforeEach } from 'vitest';
import { validateStudentQuery, executeSandboxSql, resetSqlSandbox } from '../sqlSandboxEngine';
import { SEMOB_SQL_QUESTIONS } from '../semobSqlQuestions';

describe('Motor SQL Interativo em Memória (sqlSandboxEngine)', () => {
  beforeEach(() => {
    resetSqlSandbox();
  });

  it('deve aprovar uma query correta com junção no WHERE para a linha 0.111', () => {
    const gabaritoB = `
      select cd_linha, tx_linha, lin_extensao
      from tab_linha tl, tab_itinerario ti
      where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.111');
    `;

    const tentativaAluno = `
      select tl.cd_linha, tl.tx_linha, ti.lin_extensao
      from tab_linha tl, tab_itinerario ti
      where tl.id_linha = ti.id_linha and tl.cd_linha = '0.111';
    `;

    const report = validateStudentQuery(tentativaAluno, gabaritoB, true);
    expect(report.passed).toBe(true);
    expect(report.studentResult.rowCount).toBeGreaterThan(0);
  });

  it('deve reprovar uma query sem cláusula WHERE obrigatória', () => {
    const gabarito = `select cd_linha, vl_tarifa from tab_linha where vl_tarifa = '5.50';`;
    const tentativaSemWhere = `select cd_linha, vl_tarifa from tab_linha;`;

    const report = validateStudentQuery(tentativaSemWhere, gabarito, true);
    expect(report.passed).toBe(false);
    expect(report.hasWhereClause).toBe(false);
  });

  it('deve executar consulta com hr_prevista de 4 dígitos na madrugada', () => {
    const queryY = `
      select cd_linha, hr_prevista
      from tab_linha tl, tab_operadora_linha tol, tab_horario th
      where tl.id_linha = tol.id_linha
        and tol.id_operadora_linha = th.id_operadora_linha
        and th.hr_prevista between 0 and 400;
    `;
    const res = executeSandboxSql(queryY);
    expect(res.success).toBe(true);
    expect(res.rowCount).toBeGreaterThan(0);
  });

  it('deve bloquear comandos destrutivos (Read-Only)', () => {
    const res = executeSandboxSql('DROP TABLE tab_linha;');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Read-Only');
  });

  it('deve suportar cenário dinâmico multi-tenant via scriptDdlSeed', () => {
    const customSeed = `
      DROP TABLE IF EXISTS tab_pedidos;
      CREATE TABLE tab_pedidos (id INT PRIMARY KEY, cliente VARCHAR(100), valor NUMBER);
      INSERT INTO tab_pedidos VALUES (1, 'Cliente A', 150), (2, 'Cliente B', 300);
    `;
    const res = executeSandboxSql(
      `SELECT cliente, valor FROM tab_pedidos WHERE valor >= 200;`,
      { scriptDdlSeed: customSeed, cenarioKey: 'tenant-demo-vendas' }
    );
    expect(res.success).toBe(true);
    expect(res.rowCount).toBe(1);
    expect(res.rows[0].cliente).toBe('Cliente B');
  });

  it('deve executar com sucesso todas as 25 questões oficiais da SEMOB (a..y)', () => {
    expect(SEMOB_SQL_QUESTIONS).toHaveLength(25);
    for (const q of SEMOB_SQL_QUESTIONS) {
      const res = executeSandboxSql(q.answerSql);
      expect(res.success, `Falha na questão ${q.id}: ${res.error}`).toBe(true);
    }
  });
});
