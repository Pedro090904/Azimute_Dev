import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { CompetenciaAluno, NivelCompetencia } from '../types';
import { SkeletonCard } from '../components/SkeletonLoader';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle2,
  Target,
  AlertTriangle,
  ArrowRight,
  BarChart3
} from 'lucide-react';

export const CompetenciasAluno: React.FC = () => {
  const [competencias, setCompetencias] = useState<CompetenciaAluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroNivel, setFiltroNivel] = useState<string>('todos');

  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        const res = await api.competencias.listarDoAluno();
        setCompetencias(res);
      } finally {
        setCarregando(false);
      }
    };
    carregar();
  }, []);

  if (carregando) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const getNivelConfig = (nivel: NivelCompetencia) => {
    switch (nivel) {
      case 'consolidada':
        return {
          label: 'Consolidada',
          icon: CheckCircle2,
          barColor: 'bg-emerald-600 dark:bg-emerald-500',
          textColor: 'text-emerald-700 dark:text-emerald-400',
          borderColor: 'border-emerald-200 dark:border-emerald-900'
        };
      case 'proficiente':
        return {
          label: 'Proficiente',
          icon: Target,
          barColor: 'bg-brand-600 dark:bg-brand-500',
          textColor: 'text-brand-700 dark:text-brand-400',
          borderColor: 'border-brand-200 dark:border-brand-900'
        };
      case 'em_desenvolvimento':
        return {
          label: 'Em desenvolvimento',
          icon: AlertTriangle,
          barColor: 'bg-amber-600 dark:bg-amber-500',
          textColor: 'text-amber-700 dark:text-amber-400',
          borderColor: 'border-amber-200 dark:border-amber-900'
        };
    }
  };

  const filtradas = filtroNivel === 'todos'
    ? competencias
    : competencias.filter(c => c.nivel === filtroNivel);

  const consolidadasCount = competencias.filter(c => c.nivel === 'consolidada').length;
  const evolucaoMedia = Math.round(
    competencias.reduce((acc, c) => acc + (c.pontuacaoAtual - c.pontuacaoAnterior), 0) / competencias.length
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Acompanhamento Pedagógico</span>
          <span aria-hidden="true">·</span>
          <span>Análise de Competências [FASE 2]</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Minhas Competências e Evolução
        </h1>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Diagnóstico contínuo baseado nas suas entregas de código, consultas SQL e revisões de quizzes. Nenhum indicador depende apenas de cor — cada nível traz explicação e próximo passo prático.
        </p>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Competências Consolidadas</span>
          <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {consolidadasCount} de {competencias.length}
          </span>
          <span className="text-xs text-slate-500 block">Autonomia comprovada na prática</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Evolução nos Últimos 30 Dias</span>
          <span className="text-2xl font-bold font-mono tabular-nums text-brand-700 dark:text-brand-400 flex items-center gap-1.5">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
            +{evolucaoMedia} pts
          </span>
          <span className="text-xs text-slate-500 block">Crescimento médio entre tentativas</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
          <span className="text-xs text-slate-500 block">Prioridade de Estudo Atual</span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 block pt-1">
            Testes Unitários em NestJS
          </span>
          <Link
            to="/trilhas/trilha-dev-semob-2026/etapas/etapa-07"
            className="text-xs font-medium text-brand-700 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Ir para prática recomendada</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-medium overflow-x-auto">
          {[
            { id: 'todos', label: 'Todas as Competências' },
            { id: 'em_desenvolvimento', label: 'Em desenvolvimento' },
            { id: 'proficiente', label: 'Proficiente' },
            { id: 'consolidada', label: 'Consolidada' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setFiltroNivel(opt.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                filtroNivel === opt.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <BarChart3 className="w-4 h-4" aria-hidden="true" />
          <span>Atualizado automaticamente após cada avaliação</span>
        </div>
      </div>

      {/* Competencies List */}
      <div className="space-y-4">
        {filtradas.map(comp => {
          const cfg = getNivelConfig(comp.nivel);
          const Icon = cfg.icon;
          const delta = comp.pontuacaoAtual - comp.pontuacaoAnterior;

          return (
            <div
              key={comp.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{comp.area}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {comp.etapasConcluidas} de {comp.etapasRelacionadas} etapas concluídas
                    </span>
                  </div>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {comp.nome}
                  </h2>
                </div>

                {/* Accessible Dual-Coded Status (Icon + Text + Score) */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cfg.textColor}`}>
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{cfg.label}</span>
                  </div>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
                  <div className="text-right">
                    <span className="font-mono font-bold text-base tabular-nums text-slate-900 dark:text-slate-100">
                      {comp.pontuacaoAtual}/100
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 block">
                      +{delta} pts vs ciclo anterior
                    </span>
                  </div>
                </div>
              </div>

              {/* Dual-comparison Bar */}
              <div className="space-y-1.5">
                <div
                  className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative"
                  role="progressbar"
                  aria-valuenow={comp.pontuacaoAtual}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Domínio de ${comp.nome}: ${comp.pontuacaoAtual} de 100`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${cfg.barColor}`}
                    style={{ width: `${comp.pontuacaoAtual}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Ciclo anterior: {comp.pontuacaoAnterior}</span>
                  <span>Atual: {comp.pontuacaoAtual}</span>
                </div>
              </div>

              {/* Actionable Recommendation */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Orientação: </span>
                  {comp.recomendacao}
                </p>
                <Link
                  to={comp.linkPratica}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-brand-700 dark:text-brand-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Praticar agora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
