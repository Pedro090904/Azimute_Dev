import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Trilha } from '../types';
import { SkeletonCard } from '../components/SkeletonLoader';
import { Link } from 'react-router-dom';
import { Clock, Users, ArrowRight, Plus, Check } from 'lucide-react';

export const TrilhasLista: React.FC = () => {
  const [trilhas, setTrilhas] = useState<Trilha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<'todas' | 'obrigatoria' | 'avulsa'>('todas');
  const [filtroArea, setFiltroArea] = useState<'todas' | 'desenvolvimento' | 'secretaria' | 'geral'>('todas');

  useEffect(() => {
    carregarTrilhas();
  }, []);

  const carregarTrilhas = async () => {
    setCarregando(true);
    try {
      const lista = await api.trilhas.listar();
      setTrilhas(lista);
    } finally {
      setCarregando(false);
    }
  };

  const handleAlternarInscricao = async (trilhaId: string) => {
    await api.trilhas.alternarInscricao(trilhaId);
    await carregarTrilhas();
  };

  if (carregando) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const filtradas = trilhas.filter(t => {
    if (filtroTipo !== 'todas' && t.tipoTrilha !== filtroTipo) return false;
    if (filtroArea !== 'todas' && t.area !== filtroArea) return false;
    return true;
  });

  const getAreaLabel = (area: Trilha['area']) => {
    if (area === 'desenvolvimento') return 'Desenvolvimento & TI';
    if (area === 'secretaria') return 'Secretaria & Processos SEI';
    return 'Transversal';
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Catálogo Completo</span>
          <span aria-hidden="true">·</span>
          <span>Trilhas Institucionais, Secretaria e Avulsas [FASE 2]</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Trilhas de Aprendizagem
        </h1>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Siga a trilha obrigatória da sua área (Desenvolvimento ou Secretaria) ou inscreva-se em trilhas avulsas de livre escolha para aprofundar habilidades específicas.
        </p>
      </div>

      {/* Interactive Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl font-medium">
          {[
            { id: 'todas', label: `Todas (${trilhas.length})` },
            { id: 'obrigatoria', label: 'Institucionais' },
            { id: 'avulsa', label: 'Trilhas Avulsas' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setFiltroTipo(opt.id as typeof filtroTipo)}
              className={`px-3.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                filtroTipo === opt.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filtro-area-trilha" className="text-slate-500">Área:</label>
          <select
            id="filtro-area-trilha"
            value={filtroArea}
            onChange={(e) => setFiltroArea(e.target.value as typeof filtroArea)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="todas">Todas as áreas</option>
            <option value="desenvolvimento">Desenvolvimento & TI</option>
            <option value="secretaria">Secretaria & Processos SEI</option>
            <option value="geral">Transversal</option>
          </select>
        </div>
      </div>

      {/* Tracks List */}
      <div className="space-y-5">
        {filtradas.map((t) => {
          const concluidas = t.etapas.filter(e => e.status === 'concluida').length;
          const total = t.etapas.length;

          return (
            <div
              key={t.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-7 hover:border-brand-300 dark:hover:border-brand-700 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-brand-700 dark:text-brand-400">
                      {t.sigla}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getAreaLabel(t.area)}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${t.obrigatoria ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-300'}`}>
                      {t.obrigatoria ? 'Trilha Institucional Obrigatória' : 'Trilha Avulsa (Livre Escolha)'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{concluidas} de {total} etapas</span>
                  </div>

                  <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    {t.titulo}
                  </h2>

                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.descricao}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-mono pt-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.cargaHorariaHoras}h de carga horária
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.publicoAlvo}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  {t.tipoTrilha === 'avulsa' && !t.inscrito ? (
                    <button
                      onClick={() => handleAlternarInscricao(t.id)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs md:text-sm transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Iniciar Trilha Avulsa</span>
                    </button>
                  ) : (
                    <Link
                      to={`/trilhas/${t.id}`}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs md:text-sm transition-colors whitespace-nowrap"
                    >
                      <span>Acessar Mapa da Trilha</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}

                  {t.tipoTrilha === 'avulsa' && t.inscrito && (
                    <button
                      onClick={() => handleAlternarInscricao(t.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Inscrito (Sair da trilha)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
