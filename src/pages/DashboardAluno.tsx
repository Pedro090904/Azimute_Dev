import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { Trilha, CompetenciaAluno } from '../types';
import { ProgressoEtapas } from '../components/ProgressoEtapas';
import { SkeletonCard } from '../components/SkeletonLoader';
import { EstadoErro } from '../components/EstadoErro';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Zap,
  Calendar,
  ArrowRight,
  Clock,
  BookOpen,
  MessageSquare,
  Bell,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

export const DashboardAluno: React.FC = () => {
  const { currentUser, brandConfig, networkError, setNetworkError, notificacoes, naoLidasCount, t } = useApp();
  const [trilha, setTrilha] = useState<Trilha | null>(null);
  const [competencias, setCompetencias] = useState<CompetenciaAluno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();

  const trilhaPadraoId = currentUser.role === 'servidor' ? 'trilha-sec-2026' : 'trilha-dev-semob-2026';

  useEffect(() => {
    carregarDados();
  }, [trilhaPadraoId]);

  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [trilhaRes, compsRes] = await Promise.all([
        api.trilhas.obterPorId(trilhaPadraoId),
        api.competencias.listarDoAluno()
      ]);
      setTrilha(trilhaRes);
      setCompetencias(compsRes);
    } catch (e) {
      console.error(e);
      setNetworkError(true);
    } finally {
      setCarregando(false);
    }
  };

  if (networkError) {
    return (
      <EstadoErro
        onTentarNovamente={() => {
          setNetworkError(false);
          carregarDados();
        }}
      />
    );
  }

  if (carregando || !trilha) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const proximaEtapa =
    trilha.etapas.find(e => e.status === 'em_andamento') ||
    trilha.etapas.find(e => e.status === 'disponivel') ||
    trilha.etapas[0];

  const etapaAtualizada = trilha.etapas.find(e => e.atualizadaRecentemente);
  const competenciaPrioritaria = competencias.find(c => c.nivel === 'em_desenvolvimento') || competencias[0];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{brandConfig.nomeCompleto}</span>
            <span aria-hidden="true">·</span>
            <span>{currentUser.area}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Olá, {currentUser.nome.split(' ')[0]}!
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Você está cursando <strong className="text-slate-900 dark:text-slate-200">{trilha.titulo}</strong>. Seu progresso e competências são atualizados a cada etapa aprovada.
          </p>
        </div>

        {/* Engagement stats (Streak & Points - no badges) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200">
            <Flame className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <div className="text-left">
              <span className="font-mono font-bold text-sm leading-none block tabular-nums">
                {currentUser.diasSeguidos} dias
              </span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400">{t('dashboard.streak')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 text-brand-900 dark:text-brand-100">
            <Zap className="w-5 h-5 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden="true" />
            <div className="text-left">
              <span className="font-mono font-bold text-sm leading-none block tabular-nums">
                {currentUser.pontos} pts
              </span>
              <span className="text-[11px] text-brand-700 dark:text-brand-300">{t('dashboard.points')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Updated Notice (Flow 10) */}
      {etapaAtualizada && (
        <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-3">
            <RefreshCw className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <span className="font-semibold text-amber-950 dark:text-amber-200 block">
                Conteúdo atualizado na Etapa {etapaAtualizada.ordem} ({etapaAtualizada.versao})
              </span>
              <p className="text-amber-900/90 dark:text-amber-300/90">
                {etapaAtualizada.notaAtualizacao}
              </p>
            </div>
          </div>
          <Link
            to={`/trilhas/${trilha.id}/etapas/${etapaAtualizada.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-semibold hover:bg-amber-100/60 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <span>Revisar atualização</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Primary Focal Anchor: Highlighted Next Step */}
      <section aria-labelledby="proxima-etapa-titulo" className="bg-gradient-to-br from-brand-800 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-200">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>{t('dashboard.nextStep')}</span>
              <span aria-hidden="true">·</span>
              <span className="text-white/80 font-normal">Ordem recomendada</span>
            </div>

            <h2 id="proxima-etapa-titulo" className="text-xl md:text-2xl font-bold tracking-tight text-white">
              {proximaEtapa.ordem}. {proximaEtapa.titulo}
            </h2>

            <p className="text-xs md:text-sm text-brand-100 leading-relaxed font-normal">
              {proximaEtapa.descricaoCurta}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-brand-200 font-mono pt-1">
              <span>{proximaEtapa.tipo.replace('_', ' ')}</span>
              <span aria-hidden="true">·</span>
              <span>{proximaEtapa.tempoEstimadoMinutos} min</span>
              <span aria-hidden="true">·</span>
              <span>{proximaEtapa.versao}</span>
            </div>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to={`/trilhas/${trilha.id}/etapas/${proximaEtapa.id}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 hover:bg-brand-50 font-bold text-xs md:text-sm shadow-sm transition-colors whitespace-nowrap"
            >
              <span>{t('dashboard.continueStep')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={`/trilhas/${trilha.id}`}
              className="inline-flex items-center justify-center px-4 py-2 text-xs text-brand-100 hover:text-white transition-colors"
            >
              {t('dashboard.viewMap')}
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ProgressoEtapas
            etapas={trilha.etapas}
            etapaAtualId={proximaEtapa.id}
            onSelecionarEtapa={(etapaId) => navigate(`/trilhas/${trilha.id}/etapas/${etapaId}`)}
          />

          {/* Schedule and Deadlines */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" aria-hidden="true" />
                Cronograma e Prazos da Trilha
              </span>
              <span className="text-slate-500 font-mono text-[11px]">{trilha.sigla}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <span className="text-[11px] text-slate-500 block">Início da Trilha</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">{trilha.dataInicio || 'Livre'}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <span className="text-[11px] text-slate-500 block">Previsão para Certificação</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">{trilha.dataConclusaoEstimada || 'Sem prazo fixo'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Rail: Competencies [FASE 2], Notifications [FASE 2], Notices & Library */}
        <div className="space-y-6">
          {/* Phase 2: Competency Snapshot */}
          {competenciaPrioritaria && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-600" aria-hidden="true" />
                  Foco de Competência
                </span>
                <Link to="/competencias" className="text-brand-700 dark:text-brand-400 hover:underline text-[11px]">
                  Ver painel
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{competenciaPrioritaria.nome}</span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                    {competenciaPrioritaria.pontuacaoAtual}/100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${competenciaPrioritaria.pontuacaoAtual}%` }}
                  />
                </div>
                <p className="text-slate-500 leading-relaxed text-[11px]">
                  {competenciaPrioritaria.recomendacao}
                </p>
              </div>
            </div>
          )}

          {/* Phase 2: Recent Notifications Preview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-brand-600" aria-hidden="true" />
                Notificações ({naoLidasCount} novas)
              </span>
              <Link to="/notificacoes" className="text-brand-700 dark:text-brand-400 hover:underline text-[11px]">
                Central
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              {notificacoes.slice(0, 2).map(n => (
                <Link
                  key={n.id}
                  to={n.linkDestino || '/notificacoes'}
                  className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-brand-50/50 dark:hover:bg-brand-950/30 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">{n.titulo}</span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">{n.dataHora}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{n.mensagem}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Supervisor Notice */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
              <MessageSquare className="w-4 h-4 text-brand-600" aria-hidden="true" />
              <span>Avisos do Orientador Técnico</span>
            </div>
            <div className="p-3 rounded-xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-200/60 dark:border-brand-900/40 text-slate-800 dark:text-slate-200 space-y-1 text-xs">
              <span className="font-semibold block text-brand-900 dark:text-brand-300">
                Carlos Silveira · Orientador
              </span>
              <p className="leading-relaxed text-[11px] text-slate-700 dark:text-slate-300">
                "Na etapa 4 (Desafio SQL), lembre-se de aplicar HAVING apenas após o GROUP BY ao filtrar agregados. Qualquer dúvida, abra um chamado direto pelo trecho da aula!"
              </p>
            </div>
          </div>

          {/* Quick Technical Library */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
                Biblioteca de Consulta Rápida
              </span>
              <Link to="/biblioteca" className="text-brand-700 dark:text-brand-400 hover:underline text-[11px]">
                Ver tudo
              </Link>
            </div>
            <div className="space-y-1.5 text-xs">
              <Link
                to="/biblioteca/bib-01"
                className="block p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 block truncate">
                  Guia de Convenção Git e Versionamento
                </span>
                <span className="text-[11px] text-slate-500">15 min · v2.3</span>
              </Link>
              <Link
                to="/biblioteca/bib-02"
                className="block p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 block truncate">
                  POP-TI-014: Deploy em Homologação
                </span>
                <span className="text-[11px] text-slate-500">20 min · v4.0</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
