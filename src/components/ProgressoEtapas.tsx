import React from 'react';
import { Etapa } from '../types';
import { CheckCircle2, Circle, Clock, Lock, AlertCircle } from 'lucide-react';

interface ProgressoEtapasProps {
  etapas: Etapa[];
  etapaAtualId?: string;
  onSelecionarEtapa?: (etapaId: string) => void;
  modoCompacto?: boolean;
}

export const ProgressoEtapas: React.FC<ProgressoEtapasProps> = ({
  etapas,
  etapaAtualId,
  onSelecionarEtapa,
  modoCompacto = false
}) => {
  const etapasObrigatorias = etapas.filter(e => e.obrigatoria);
  const concluidas = etapasObrigatorias.filter(e => e.status === 'concluida').length;
  const total = Math.max(etapasObrigatorias.length, 1);

  const getStatusIcon = (status: Etapa['status'], isCurrent: boolean) => {
    if (status === 'concluida') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />;
    }
    if (status === 'em_andamento' || isCurrent) {
      return <Clock className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden="true" />;
    }
    if (status === 'disponivel') {
      return <Circle className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />;
    }
    if (status === 'reprovada') {
      return <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />;
    }
    return <Lock className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" aria-hidden="true" />;
  };

  const getTipoRotulo = (tipo: Etapa['tipo']) => {
    switch (tipo) {
      case 'manual': return 'Manual';
      case 'video': return 'Vídeo';
      case 'quiz': return 'Quiz';
      case 'desafio_sql': return 'Desafio SQL';
      case 'entrega_codigo': return 'Código';
      case 'projeto': return 'Projeto';
      default: return 'Etapa';
    }
  };

  if (modoCompacto) {
    return (
      <div className="space-y-2" aria-label="Progresso da trilha">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {concluidas} de {etapasObrigatorias.length} etapas obrigatórias concluídas
          </span>
          <span className="font-mono tabular-nums text-slate-500">
            Faltam {Math.max(etapasObrigatorias.length - concluidas, 0)}
          </span>
        </div>
        <div
          className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={concluidas}
          aria-valuemin={0}
          aria-valuemax={etapasObrigatorias.length}
          aria-valuetext={`${concluidas} de ${etapasObrigatorias.length} etapas concluídas`}
        >
          <div
            className="h-full bg-brand-600 dark:bg-brand-500 transition-all duration-300 rounded-full"
            style={{ width: `${(concluidas / total) * 100}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Progresso Oficial da Trilha
          </h3>
          <span className="text-xs font-mono font-semibold text-brand-700 dark:text-brand-400 tabular-nums">
            {concluidas} de {etapasObrigatorias.length} etapas concluídas
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          A trilha é concluída somente quando todas as etapas obrigatórias forem finalizadas e aprovadas.
        </p>
      </div>

      <div className="space-y-1.5">
        <div
          className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/60 dark:border-slate-700"
          role="progressbar"
          aria-valuenow={concluidas}
          aria-valuemin={0}
          aria-valuemax={etapasObrigatorias.length}
        >
          <div
            className="h-full bg-brand-600 dark:bg-brand-500 transition-all duration-300"
            style={{ width: `${(concluidas / total) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums">
          <span>Início (0/{etapasObrigatorias.length})</span>
          <span>Atual ({concluidas}/{etapasObrigatorias.length})</span>
          <span>Certificação ({etapasObrigatorias.length}/{etapasObrigatorias.length})</span>
        </div>
      </div>

      <nav aria-label="Etapas da trilha" className="space-y-1 pt-1">
        {etapas.map((etapa) => {
          const isCurrent = etapa.id === etapaAtualId;
          const isBlocked = etapa.status === 'bloqueada';

          return (
            <button
              key={etapa.id}
              onClick={() => !isBlocked && onSelecionarEtapa && onSelecionarEtapa(etapa.id)}
              disabled={isBlocked || !onSelecionarEtapa}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-3 border ${
                isCurrent
                  ? 'bg-brand-50/80 dark:bg-brand-950/40 border-brand-300 dark:border-brand-800 text-brand-900 dark:text-brand-100 font-medium'
                  : isBlocked
                  ? 'bg-slate-50/50 dark:bg-slate-900/50 border-transparent text-slate-400 dark:text-slate-600 cursor-not-allowed'
                  : 'bg-transparent border-transparent hover:bg-slate-100/70 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {getStatusIcon(etapa.status, isCurrent)}
                <span className="truncate">
                  {etapa.ordem}. {etapa.titulo}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-500">
                <span>{getTipoRotulo(etapa.tipo)}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{etapa.tempoEstimadoMinutos}m</span>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
