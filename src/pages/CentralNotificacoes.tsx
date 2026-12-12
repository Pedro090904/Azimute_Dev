import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NotificacaoTipo } from '../types';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Award,
  FileText,
  MessageSquare,
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';
import { EstadoVazio } from '../components/EstadoVazio';

export const CentralNotificacoes: React.FC = () => {
  const { notificacoes, marcarNotificacaoLida, marcarTodasNotificacoesLidas } = useApp();
  const [filtro, setFiltro] = useState<'todas' | 'nao_lidas' | NotificacaoTipo>('todas');

  const getTipoMeta = (tipo: NotificacaoTipo) => {
    switch (tipo) {
      case 'avaliacao':
        return { label: 'Avaliação e Revisão', icon: FileText, color: 'text-amber-700 dark:text-amber-400' };
      case 'certificado':
        return { label: 'Certificação', icon: Award, color: 'text-emerald-700 dark:text-emerald-400' };
      case 'conteudo':
        return { label: 'Conteúdo Atualizado', icon: RefreshCw, color: 'text-brand-700 dark:text-brand-400' };
      case 'chamado':
        return { label: 'Chamado de Suporte', icon: MessageSquare, color: 'text-indigo-700 dark:text-indigo-400' };
      case 'lembrete':
        return { label: 'Lembrete de Constância', icon: Clock, color: 'text-slate-600 dark:text-slate-400' };
    }
  };

  const filtradas = notificacoes.filter(n => {
    if (filtro === 'todas') return true;
    if (filtro === 'nao_lidas') return !n.lida;
    return n.tipo === filtro;
  });

  const naoLidas = notificacoes.filter(n => !n.lida).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Central de Avisos [FASE 2]</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{naoLidas} não lidas</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Notificações
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Acompanhe pareceres do orientador, atualizações em aulas já lidas, emissão de certificados e respostas de chamados.
          </p>
        </div>

        {naoLidas > 0 && (
          <button
            onClick={marcarTodasNotificacoesLidas}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors shrink-0"
          >
            <CheckCheck className="w-4 h-4 text-brand-600" />
            <span>Marcar todas como lidas</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto text-xs font-medium">
        {[
          { id: 'todas', label: `Todas (${notificacoes.length})` },
          { id: 'nao_lidas', label: `Não lidas (${naoLidas})` },
          { id: 'conteudo', label: 'Conteúdo Atualizado' },
          { id: 'avaliacao', label: 'Avaliações' },
          { id: 'certificado', label: 'Certificados' },
          { id: 'chamado', label: 'Chamados' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFiltro(tab.id as typeof filtro)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
              filtro === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filtradas.length === 0 ? (
        <EstadoVazio
          titulo="Nenhuma notificação neste filtro"
          descricao="Você está em dia com todos os avisos e atualizações desta categoria."
          icone={Bell}
          acaoTexto="Ver todas as notificações"
          onAcao={() => setFiltro('todas')}
        />
      ) : (
        <div className="space-y-3">
          {filtradas.map(not => {
            const meta = getTipoMeta(not.tipo);
            const Icon = meta.icon;

            return (
              <div
                key={not.id}
                className={`p-5 rounded-2xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  not.lida
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-brand-50/40 dark:bg-brand-950/25 border-brand-200 dark:border-brand-800'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5">
                    <Icon className={`w-4 h-4 ${meta.color}`} aria-hidden="true" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[11px]">{not.dataHora}</span>
                      {!not.lida && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-brand-700 dark:text-brand-400">Nova</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {not.titulo}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {not.mensagem}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {!not.lida && (
                    <button
                      onClick={() => marcarNotificacaoLida(not.id)}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                    >
                      Marcar lida
                    </button>
                  )}
                  {not.linkDestino && (
                    <Link
                      to={not.linkDestino}
                      onClick={() => !not.lida && marcarNotificacaoLida(not.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>Abrir</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
