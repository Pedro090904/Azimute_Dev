import React, { useEffect, useState } from 'react';
import { Database, Play, HelpCircle, CheckCircle2, AlertTriangle, Code2, Eye } from 'lucide-react';
import { SEMOB_SCHEMA_TABLES, SEMOB_SQL_QUESTIONS, SemobSqlQuestion } from '../../core/sql/semobSqlQuestions';
import { validateStudentQuery, SqlValidationReport } from '../../core/sql/sqlSandboxEngine';
import { tokenStorage } from '../../core/http/apiClient';
import { backendServices } from '../../core/http/backendServices';

interface SemobSqlSandboxProps {
  cenarioSlug?: string;
  onQuestionPassed?: (questionId: string) => void;
}

export const SemobSqlSandbox: React.FC<SemobSqlSandboxProps> = ({
  cenarioSlug = 'semob-dados-mobilidade',
  onQuestionPassed,
}) => {
  const [questions, setQuestions] = useState<SemobSqlQuestion[]>(SEMOB_SQL_QUESTIONS);
  const [scriptDdlSeed, setScriptDdlSeed] = useState<string | undefined>(undefined);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sql, setSql] = useState('SELECT cd_linha, tx_linha\nFROM tab_linha tl;');
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showSchema, setShowSchema] = useState(true);
  const [report, setReport] = useState<SqlValidationReport | null>(null);
  const [passedIds, setPassedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!tokenStorage.getToken()) return;
    backendServices.sqlSandbox
      .obterCenario(cenarioSlug)
      .then((cenario) => {
        if (typeof cenario.script_ddl_seed === 'string') {
          setScriptDdlSeed(cenario.script_ddl_seed);
        }
        const qs = cenario.questoes as Array<{
          codigo: string;
          grupo?: string;
          enunciado: string;
          dica?: string;
          sql_gabarito: string;
          pontos?: number;
        }>;
        if (Array.isArray(qs) && qs.length > 0) {
          setQuestions(
            qs.map((q) => ({
              id: q.codigo,
              part: 'parte1',
              partLabel: q.grupo || 'Desafio SQL',
              points: q.pontos || 4,
              title: `${q.codigo}. ${q.enunciado}`,
              badge: q.grupo || 'SQL',
              hint: q.dica || '',
              explanation: 'Validado dinamicamente contra o cenário do PostgreSQL.',
              answerSql: q.sql_gabarito,
            })),
          );
        }
      })
      .catch(() => {
        // Fallback para questões locais se offline
      });
  }, [cenarioSlug]);

  const question = questions[selectedIdx] || questions[0];

  const handleSelectQuestion = (idx: number) => {
    setSelectedIdx(idx);
    setReport(null);
    setShowHint(false);
    setShowAnswer(false);
  };

  const handleExecute = () => {
    const requireWhere = question.id !== 'a' && question.id !== 'x';
    const res = validateStudentQuery(
      sql,
      question.answerSql,
      requireWhere,
      scriptDdlSeed ? { scriptDdlSeed, cenarioKey: cenarioSlug } : undefined,
    );
    setReport(res);
    if (res.passed && !passedIds.includes(question.id)) {
      setPassedIds((prev) => [...prev, question.id]);
      onQuestionPassed?.(question.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Seletor das 25 questões */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Database className="w-4 h-4 text-brand-600" />
            <span>Desafio SQL SEMOB — 25 Questões (a..y) • Motor AlaSQL em Memória</span>
          </div>
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {passedIds.length} / {questions.length} resolvidas
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isSelected = idx === selectedIdx;
            const isPassed = passedIds.includes(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelectQuestion(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                  isSelected
                    ? 'bg-brand-600 text-white shadow-xs'
                    : isPassed
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Enunciado */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">
            {question.partLabel}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {question.badge}
          </span>
        </div>
        <h3 className="text-sm md:text-base font-semibold text-slate-900 dark:text-slate-100">
          {question.title}
        </h3>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400 hover:underline"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showHint ? 'Ocultar dica' : 'Ver dica'}
          </button>
          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-brand-700 dark:text-brand-400 hover:underline"
          >
            <Eye className="w-3.5 h-3.5" />
            {showAnswer ? 'Ocultar gabarito' : 'Ver gabarito'}
          </button>
          <button
            type="button"
            onClick={() => setShowSchema((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 hover:underline"
          >
            <Database className="w-3.5 h-3.5" />
            {showSchema ? 'Ocultar tabelas' : 'Ver tabelas'}
          </button>
        </div>

        {showHint && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
            {question.hint}
          </div>
        )}

        {showAnswer && (
          <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto space-y-2">
            <pre className="whitespace-pre-wrap">{question.answerSql}</pre>
            <p className="font-sans text-slate-400 text-[11px]">{question.explanation}</p>
          </div>
        )}

        {showSchema && (
          <div className="grid sm:grid-cols-2 gap-2 pt-2">
            {SEMOB_SCHEMA_TABLES.map((t) => (
              <div
                key={t.name}
                className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px]"
              >
                <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{t.name}</div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">{t.columns}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Code2 className="w-4 h-4 text-brand-600" />
            Editor SQL (PostgreSQL / AlaSQL)
          </span>
          <button
            type="button"
            onClick={handleExecute}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Executar SQL
          </button>
        </div>

        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          rows={6}
          spellCheck={false}
          className="w-full font-mono text-xs md:text-sm p-3.5 bg-slate-950 text-emerald-400 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        {report && (
          <div className="space-y-3 pt-1">
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                report.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'
              }`}
            >
              {report.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-semibold">{report.feedback}</p>
                <p className="text-[11px] opacity-80 mt-0.5">
                  {report.studentResult.rowCount} registro(s) • {report.studentResult.executionTimeMs} ms
                </p>
              </div>
            </div>

            {report.studentResult.success && report.studentResult.rows.length > 0 && (
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800">
                      {report.studentResult.columns.map((col) => (
                        <th key={col} className="p-2 font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {report.studentResult.rows.slice(0, 20).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {report.studentResult.columns.map((col) => (
                          <td key={col} className="p-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
