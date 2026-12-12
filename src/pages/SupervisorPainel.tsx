import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  AlunoSupervisorView,
  ItemFilaEntrega,
  ItemFilaCertificado,
  EntregaStatus,
  PadraoErroTurma,
  CompetenciaTurma
} from '../types';
import { SkeletonTable, SkeletonCard } from '../components/SkeletonLoader';
import {
  CheckCircle2,
  AlertCircle,
  Award,
  ExternalLink,
  X,
  BarChart2,
  Download,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export const SupervisorPainel: React.FC = () => {
  const [abaAtiva, setAbaAtiva] = useState<'entregas' | 'certificados' | 'alunos' | 'competencias' | 'relatorios'>('entregas');
  const [alunos, setAlunos] = useState<AlunoSupervisorView[]>([]);
  const [filaEntregas, setFilaEntregas] = useState<ItemFilaEntrega[]>([]);
  const [filaCertificados, setFilaCertificados] = useState<ItemFilaCertificado[]>([]);
  const [padroesErro, setPadroesErro] = useState<PadraoErroTurma[]>([]);
  const [competenciasTurma, setCompetenciasTurma] = useState<CompetenciaTurma[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Review Modal state
  const [itemRevisao, setItemRevisao] = useState<ItemFilaEntrega | null>(null);
  const [decisaoRevisao, setDecisaoRevisao] = useState<EntregaStatus>('aprovada');
  const [comentarioRevisao, setComentarioRevisao] = useState('');
  const [erroComentario, setErroComentario] = useState('');
  const [salvandoRevisao, setSalvandoRevisao] = useState(false);

  // Student detail modal
  const [alunoDetalhe, setAlunoDetalhe] = useState<AlunoSupervisorView | null>(null);
  const [avisoExportacao, setAvisoExportacao] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [als, fe, fc, pe, ct] = await Promise.all([
        api.supervisor.listarAlunos(),
        api.supervisor.obterFilaEntregas(),
        api.supervisor.obterFilaCertificados(),
        api.competencias.listarPadroesErroTurma(),
        api.competencias.listarCompetenciasTurma()
      ]);
      setAlunos(als);
      setFilaEntregas(fe);
      setFilaCertificados(fc);
      setPadroesErro(pe);
      setCompetenciasTurma(ct);
    } finally {
      setCarregando(false);
    }
  };

  const handleSubmeterRevisao = async () => {
    if (!itemRevisao) return;
    setErroComentario('');

    if (decisaoRevisao === 'precisa_de_correcao' && !comentarioRevisao.trim()) {
      setErroComentario('O comentário é obrigatório ao devolver a entrega para correção do estagiário.');
      return;
    }

    setSalvandoRevisao(true);
    try {
      await api.supervisor.revisarEntrega(itemRevisao.id, decisaoRevisao, comentarioRevisao);
      setItemRevisao(null);
      setComentarioRevisao('');
      await carregarDados();
    } finally {
      setSalvandoRevisao(false);
    }
  };

  const handleHomologarCertificado = async (itemId: string) => {
    await api.supervisor.homologarCertificado(itemId);
    await carregarDados();
  };

  const handleExportarRelatorioCSV = () => {
    const cabecalho = 'Aluno,Email,Area,EtapasConcluidas,TotalEtapas,MediaQuiz,Situacao,UltimoAcesso';
    const linhas = alunos.map(a =>
      `"${a.nome}","${a.email}","${a.area}",${a.etapasConcluidas},${a.totalEtapas},${a.mediaQuiz}%,"${a.situacao}","${a.ultimoAcesso}"`
    );
    const csv = [cabecalho, ...linhas].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-supervisor-azimute-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setAvisoExportacao(true);
    setTimeout(() => setAvisoExportacao(false), 3000);
  };

  if (carregando) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonTable />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Supervisão e Orientação Técnica</span>
            <span aria-hidden="true">·</span>
            <span>Competências da Turma e Exportação [FASE 2]</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Painel do Supervisor
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Fila de revisão de entregas, homologação de certificados, padrões de erro da turma e relatórios exportáveis.
          </p>
        </div>

        <button
          onClick={handleExportarRelatorioCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-brand-600" />
          <span>Exportar Relatório (CSV)</span>
        </button>
      </div>

      {avisoExportacao && (
        <div role="status" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Relatório CSV da turma gerado e baixado com sucesso.</span>
        </div>
      )}

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Entregas Pendentes</span>
          <span className="text-2xl font-bold font-mono text-brand-700 dark:text-brand-400 tabular-nums">
            {filaEntregas.length}
          </span>
          <span className="text-[11px] text-slate-500 block">Fila por antiguidade</span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Certificados Elegíveis</span>
          <span className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
            {filaCertificados.length}
          </span>
          <span className="text-[11px] text-slate-500 block">Aguardando homologação</span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Estagiários Ativos</span>
          <span className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
            {alunos.length}
          </span>
          <span className="text-[11px] text-slate-500 block">Em formação ativa</span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Média Quizzes Turma</span>
          <span className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
            87%
          </span>
          <span className="text-[11px] text-slate-500 block">Mínimo exigido: 70%</span>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto text-xs font-medium">
        {[
          { id: 'entregas', label: `Fila de Entregas (${filaEntregas.length})` },
          { id: 'certificados', label: `Certificados (${filaCertificados.length})` },
          { id: 'alunos', label: `Alunos (${alunos.length})` },
          { id: 'competencias', label: 'Competências & Padrões de Erro [FASE 2]' },
          { id: 'relatorios', label: 'Relatórios de Conclusão' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setAbaAtiva(tab.id as typeof abaAtiva)}
            className={`px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
              abaAtiva === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ENTREGAS */}
      {abaAtiva === 'entregas' && (
        <div className="space-y-3">
          {filaEntregas.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Fila de entregas zerada!</h3>
              <p className="text-xs text-slate-500">Todas as submissões foram avaliadas pelo orientador.</p>
            </div>
          ) : (
            filaEntregas.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-900 dark:text-slate-100">{item.alunoNome}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.trilhaNome}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 dark:text-amber-400 font-mono">
                      Aguardando há {item.tempoEsperaHoras}h
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-brand-700 dark:text-brand-400">
                    {item.etapaTitulo} (Submissão #{item.tentativaNumero})
                  </h4>
                  <a
                    href={item.urlRepositorio}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-mono text-slate-500 hover:text-brand-700 dark:hover:text-brand-400 hover:underline inline-flex items-center gap-1 max-w-full truncate"
                  >
                    <span className="truncate">{item.urlRepositorio}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>

                <button
                  onClick={() => setItemRevisao(item)}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                >
                  Avaliar & Registrar Parecer
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: CERTIFICADOS */}
      {abaAtiva === 'certificados' && (
        <div className="space-y-3">
          {filaCertificados.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-2">
              <Award className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Nenhum certificado pendente</h3>
              <p className="text-xs text-slate-500">Novos certificados elegíveis aparecerão assim que os alunos concluírem todas as etapas.</p>
            </div>
          ) : (
            filaCertificados.map(item => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100">{item.alunoNome}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 font-mono">SEI: {item.processoSei}</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    {item.trilhaNome} · {item.cargaHoraria}h
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Todas as {item.totalEtapas} etapas obrigatórias concluídas e aprovadas
                  </div>
                </div>

                <button
                  onClick={() => handleHomologarCertificado(item.id)}
                  className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                >
                  Aprovar & Homologar Certificado
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: ALUNOS */}
      {abaAtiva === 'alunos' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                  <th className="p-4">Estagiário / Aluno</th>
                  <th className="p-4">Área</th>
                  <th className="p-4">Progresso Oficial</th>
                  <th className="p-4">Média Quizzes</th>
                  <th className="p-4">Último Acesso</th>
                  <th className="p-4">Situação</th>
                  <th className="p-4 text-right">Detalhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {alunos.map(aluno => (
                  <tr key={aluno.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{aluno.nome}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{aluno.email}</div>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{aluno.area}</td>
                    <td className="p-4 font-mono tabular-nums font-medium">
                      {aluno.etapasConcluidas} de {aluno.totalEtapas}
                    </td>
                    <td className="p-4 font-mono tabular-nums font-bold text-brand-700 dark:text-brand-400">
                      {aluno.mediaQuiz}%
                    </td>
                    <td className="p-4 text-slate-500 font-mono text-[11px]">{aluno.ultimoAcesso}</td>
                    <td className="p-4 font-semibold">
                      {aluno.situacao === 'concluido' && <span className="text-emerald-700 dark:text-emerald-400">Concluído</span>}
                      {aluno.situacao === 'aguardando_revisao' && <span className="text-amber-700 dark:text-amber-400">Revisão pendente</span>}
                      {aluno.situacao === 'atencao' && <span className="text-rose-700 dark:text-rose-400">Sem acesso recente</span>}
                      {aluno.situacao === 'em_dia' && <span className="text-brand-700 dark:text-brand-400">Em dia</span>}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setAlunoDetalhe(aluno)}
                        className="text-brand-700 dark:text-brand-400 hover:underline font-semibold"
                      >
                        Abrir ficha
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: FASE 2 — COMPETÊNCIAS DA TURMA E PADRÕES DE ERRO */}
      {abaAtiva === 'competencias' && (
        <div className="space-y-6">
          {/* Chart: Class Average vs Expected Goal */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-600" />
                  Desempenho da Turma por Competência vs. Meta Esperada
                </h2>
                <p className="text-xs text-slate-500">
                  Comparativo entre a média atual dos estagiários e o patamar mínimo esperado para autonomia técnica.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-brand-600 inline-block" /> Média da Turma
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-300 dark:bg-slate-600 inline-block" /> Meta Esperada
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={competenciasTurma} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                  <XAxis dataKey="competencia" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="mediaTurma" name="Média da Turma (%)" fill="var(--brand-primary)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="metaEsperada" name="Meta Esperada (%)" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Error Patterns Identified */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Padrões de Erro Mais Frequentes na Turma
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {padroesErro.map(err => (
                <div
                  key={err.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                      {err.conceito}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-rose-700 dark:text-rose-400 font-bold">{err.taxaErroPercentual}% taxa de erro</span>
                      <span className="text-slate-300 dark:text-slate-700">·</span>
                      <span className="text-slate-500">{err.alunosAfetados} alunos afetados</span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">Origem: {err.etapaOrigem}</div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-900 dark:text-slate-100">Causa recorrente: </strong>
                    {err.causaFrequente}
                  </p>
                  <div className="p-3 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200/60 dark:border-brand-900 text-xs text-slate-700 dark:text-slate-300">
                    <strong className="text-brand-800 dark:text-brand-300">Ação pedagógica sugerida: </strong>
                    {err.acaoSugerida}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: RELATORIOS */}
      {abaAtiva === 'relatorios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-brand-600" />
              Taxa de Conclusão por Etapa da Trilha
            </h3>
            <div className="space-y-3 text-xs">
              {[
                { nome: '1. Cultura e Arquitetura', taxa: 100 },
                { nome: '2. Git e Fluxo no GitLab', taxa: 100 },
                { nome: '3. Modelagem PostgreSQL', taxa: 92 },
                { nome: '4. Desafio Prático SQL', taxa: 78 },
                { nome: '5. Quiz de Avaliação de Banco', taxa: 85 },
                { nome: '6. Back-end NestJS', taxa: 70 },
                { nome: '7. Entrega de Código GitLab', taxa: 60 }
              ].map(item => (
                <div key={item.nome} className="space-y-1">
                  <div className="flex justify-between">
                    <span>{item.nome}</span>
                    <span className="font-mono font-bold tabular-nums">{item.taxa}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full"
                      style={{ width: `${item.taxa}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              Indicadores de Retenção e Aprovação na 1ª Tentativa
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
                <span>Aprovação de quizzes na 1ª tentativa</span>
                <span className="font-mono font-bold text-brand-700 dark:text-brand-400 tabular-nums">74%</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
                <span>Tempo médio de revisão na fila</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">6h 20m</span>
              </div>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between">
                <span>Etapa com maior pausa / abandono</span>
                <span className="font-semibold text-amber-700 dark:text-amber-400">Etapa 4 (Desafio SQL)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      {alunoDetalhe && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAlunoDetalhe(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-500">Ficha Individual do Estagiário</span>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{alunoDetalhe.nome}</h3>
              </div>
              <button onClick={() => setAlunoDetalhe(null)} className="p-1.5 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-slate-500 block">Progresso</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                  {alunoDetalhe.etapasConcluidas} de {alunoDetalhe.totalEtapas} etapas
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-slate-500 block">Média Quizzes</span>
                <span className="font-mono font-bold text-brand-700 dark:text-brand-400">
                  {alunoDetalhe.mediaQuiz}%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 col-span-2">
                <span className="text-slate-500 block">Trilha e Área</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {alunoDetalhe.trilhaNome} · {alunoDetalhe.area}
                </span>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAlunoDetalhe(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold"
              >
                Fechar ficha
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CODE REVIEW MODAL */}
      {itemRevisao && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6"
          onClick={() => setItemRevisao(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-500">Avaliação do Orientador</span>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  Revisão de Código: {itemRevisao.alunoNome}
                </h3>
              </div>
              <button onClick={() => setItemRevisao(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl space-y-1">
                <span className="font-semibold block">Etapa: {itemRevisao.etapaTitulo}</span>
                <a
                  href={itemRevisao.urlRepositorio}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-700 dark:text-brand-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                >
                  {itemRevisao.urlRepositorio}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold block text-slate-700 dark:text-slate-300">
                  Decisão da Revisão:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'aprovada', label: 'Aprovar', color: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200' },
                    { id: 'aprovada_com_ajustes', label: 'Aprovar com ajustes', color: 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-900 dark:text-brand-200' },
                    { id: 'precisa_de_correcao', label: 'Devolver p/ correção', color: 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDecisaoRevisao(opt.id as EntregaStatus)}
                      className={`p-2.5 rounded-xl border text-center font-semibold transition-colors ${
                        decisaoRevisao === opt.id ? opt.color : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold block text-slate-700 dark:text-slate-300">
                  Parecer Técnico e Instruções ao Aluno:
                  {decisaoRevisao === 'precisa_de_correcao' && (
                    <span className="text-rose-600 font-bold ml-1">(Obrigatório na devolução)</span>
                  )}
                </label>
                <textarea
                  rows={4}
                  value={comentarioRevisao}
                  onChange={(e) => setComentarioRevisao(e.target.value)}
                  placeholder="Explique os pontos avaliados, cobertura de testes ou ajustes necessários..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
                {erroComentario && <p role="alert" className="text-rose-600 font-medium">{erroComentario}</p>}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setItemRevisao(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmeterRevisao}
                disabled={salvandoRevisao}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors"
              >
                {salvandoRevisao ? 'Registrando...' : 'Confirmar Avaliação'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
