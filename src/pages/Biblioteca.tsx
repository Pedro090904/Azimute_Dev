import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ConteudoBiblioteca, CategoriaBiblioteca } from '../types';
import { SkeletonCard } from '../components/SkeletonLoader';
import { BlocoConteudo } from '../components/BlocoConteudo';
import {
  Search,
  BookOpen,
  Clock,
  ArrowRight,
  X,
  Bookmark,
  Sparkles
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Biblioteca: React.FC = () => {
  const { conteudoId } = useParams<{ conteudoId?: string }>();
  const { brandConfig } = useApp();
  const [conteudos, setConteudos] = useState<ConteudoBiblioteca[]>([]);
  const [favoritosIds, setFavoritosIds] = useState<string[]>([]);
  const [relacionados, setRelacionados] = useState<ConteudoBiblioteca[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('todos');
  const [escopoAtivo, setEscopoAtivo] = useState<string>('todos');
  const [apenasFavoritos, setApenasFavoritos] = useState(false);
  const [itemSelecionado, setItemSelecionado] = useState<ConteudoBiblioteca | null>(null);

  useEffect(() => {
    carregar();
  }, [busca, categoriaAtiva, escopoAtivo]);

  useEffect(() => {
    if (itemSelecionado) {
      api.biblioteca.obterRelacionados(itemSelecionado).then(setRelacionados);
    } else {
      setRelacionados([]);
    }
  }, [itemSelecionado]);

  const carregar = async () => {
    setCarregando(true);
    try {
      const [res, favs] = await Promise.all([
        api.biblioteca.listar(busca, categoriaAtiva, escopoAtivo),
        api.biblioteca.listarFavoritosIds()
      ]);
      setConteudos(res);
      setFavoritosIds(favs);
      if (conteudoId) {
        const item = res.find(c => c.id === conteudoId);
        if (item) setItemSelecionado(item);
      }
    } finally {
      setCarregando(false);
    }
  };

  const handleToggleFavorito = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const atualizados = await api.biblioteca.alternarFavorito(id);
    setFavoritosIds(atualizados);
  };

  const getCategoriaLabel = (cat: CategoriaBiblioteca) => {
    switch (cat) {
      case 'manual': return 'Manual Técnico';
      case 'pop': return 'POP Operacional';
      case 'modelo': return 'Modelo de Dados';
      case 'curiosidade': return 'História & Curiosidade';
    }
  };

  const listaExibida = apenasFavoritos
    ? conteudos.filter(c => favoritosIds.includes(c.id))
    : conteudos;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Repositório de Conhecimento Permanente</span>
          <span aria-hidden="true">·</span>
          <span>Favoritos e Sugestões Relacionadas [FASE 2]</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Biblioteca Técnica {brandConfig.sigla}
        </h1>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Consulte manuais, padrões de código, procedimentos operacionais (POPs) e dicionários de dados. Salve seus itens favoritos para acesso imediato no dia a dia.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por títulos, tópicos (Git, Docker, PostgreSQL, Bilhetagem) ou tags..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs md:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
            {[
              { id: 'todos', label: 'Todos os Tipos' },
              { id: 'manual', label: 'Manuais' },
              { id: 'pop', label: 'POPs' },
              { id: 'modelo', label: 'Modelos' },
              { id: 'curiosidade', label: 'Curiosidades' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  setApenasFavoritos(false);
                  setCategoriaAtiva(cat.id);
                }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                  !apenasFavoritos && categoriaAtiva === cat.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}

            <button
              onClick={() => setApenasFavoritos(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                apenasFavoritos
                  ? 'bg-brand-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Meus Favoritos ({favoritosIds.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="escopo-bib" className="text-slate-500">Escopo:</label>
            <select
              id="escopo-bib"
              value={escopoAtivo}
              onChange={(e) => setEscopoAtivo(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="todos">Todos os Escopos</option>
              <option value="institucional">Institucional</option>
              <option value="geral">Geral / Conceitual</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {carregando ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : listaExibida.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
            {apenasFavoritos ? 'Você ainda não favoritou nenhum conteúdo' : 'Nenhum conteúdo encontrado'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {apenasFavoritos
              ? 'Toque no ícone de marcador em qualquer manual ou POP para mantê-lo salvo aqui.'
              : 'Não encontramos resultados para os filtros selecionados. Tente limpar os termos de busca.'}
          </p>
          <button
            onClick={() => {
              setBusca('');
              setCategoriaAtiva('todos');
              setEscopoAtivo('todos');
              setApenasFavoritos(false);
            }}
            className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
          >
            Ver toda a biblioteca
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {listaExibida.map(item => {
            const isFav = favoritosIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => setItemSelecionado(item)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 hover:border-brand-300 dark:hover:border-brand-700 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-brand-700 dark:text-brand-400">
                        {getCategoriaLabel(item.categoria)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.area}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{item.escopo}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleToggleFavorito(item.id, e)}
                      aria-label={isFav ? `Remover ${item.titulo} dos favoritos` : `Salvar ${item.titulo} nos favoritos`}
                      aria-pressed={isFav}
                      className={`p-2 rounded-xl border transition-colors shrink-0 ${
                        isFav
                          ? 'border-brand-300 bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.titulo}
                  </h3>

                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.resumo}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {item.tempoLeituraMinutos} min
                    </span>
                    <span>·</span>
                    <span>{item.versao}</span>
                    <span>·</span>
                    <span>{item.dataRevisao}</span>
                  </div>
                  <span className="text-brand-700 dark:text-brand-400 font-sans font-semibold flex items-center gap-1">
                    Ler <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reader Modal with Phase 2 Related Suggestions */}
      {itemSelecionado && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-manual-modal"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6"
          onClick={() => setItemSelecionado(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                  <span>{getCategoriaLabel(itemSelecionado.categoria)}</span>
                  <span>·</span>
                  <span>{itemSelecionado.versao}</span>
                  <span>·</span>
                  <span>Revisado em {itemSelecionado.dataRevisao}</span>
                </div>
                <h2 id="titulo-manual-modal" className="text-base md:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                  {itemSelecionado.titulo}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggleFavorito(itemSelecionado.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    favoritosIds.includes(itemSelecionado.id)
                      ? 'border-brand-300 bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${favoritosIds.includes(itemSelecionado.id) ? 'fill-current' : ''}`} />
                  <span className="hidden sm:inline">{favoritosIds.includes(itemSelecionado.id) ? 'Favoritado' : 'Favoritar'}</span>
                </button>
                <button
                  onClick={() => setItemSelecionado(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-lg"
                  aria-label="Fechar manual"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-6 md:p-8 space-y-6 flex-1 text-slate-800 dark:text-slate-200 leading-relaxed text-sm">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-4">
                {itemSelecionado.resumo}
              </p>

              {itemSelecionado.conteudoBlocos.map(bloco => (
                <BlocoConteudo key={bloco.id} bloco={bloco} />
              ))}

              {/* Phase 2: Related Suggestions */}
              {relacionados.length > 0 && (
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 text-brand-600" aria-hidden="true" />
                    <span>Sugestões Relacionadas na Biblioteca</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relacionados.map(rel => (
                      <button
                        key={rel.id}
                        onClick={() => setItemSelecionado(rel)}
                        className="text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-400 bg-slate-50/70 dark:bg-slate-800/40 transition-colors space-y-1"
                      >
                        <span className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 block">
                          {getCategoriaLabel(rel.categoria)} · {rel.tempoLeituraMinutos} min
                        </span>
                        <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 block">
                          {rel.titulo}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono">Tempo estimado: {itemSelecionado.tempoLeituraMinutos} min</span>
              <button
                onClick={() => setItemSelecionado(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold hover:bg-slate-800"
              >
                Fechar Leitura
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
