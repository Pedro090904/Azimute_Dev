import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Etapa, Trilha, ChamadoTipo } from '../types';
import { SkeletonCard } from '../components/SkeletonLoader';
import { BlocoConteudo } from '../components/BlocoConteudo';
import { QuizPerguntas } from '../components/QuizPerguntas';
import { EditorSQL } from '../components/EditorSQL';
import { StatusEntrega } from '../components/StatusEntrega';
import { useApp } from '../context/AppContext';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Type,
  GitBranch,
  MessageSquare,
  AlertCircle,
  FileCode,
  Check,
  StickyNote,
  HelpCircle,
  Sparkles,
  RefreshCw,
  X,
  Save
} from 'lucide-react';

export const EtapaVisualizador: React.FC = () => {
  const { trilhaId, etapaId } = useParams<{ trilhaId: string; etapaId: string }>();
  const [trilha, setTrilha] = useState<Trilha | null>(null);
  const [etapa, setEtapa] = useState<Etapa | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [sucessoAviso, setSucessoAviso] = useState<string | null>(null);
  const { fontSizeAdjustment, setFontSizeAdjustment, currentUser } = useApp();

  // Code submission inputs
  const [urlGitLab, setUrlGitLab] = useState('');
  const [comentarioEnvio, setComentarioEnvio] = useState('');
  const [erroValidacaoGitLab, setErroValidacaoGitLab] = useState('');

  // Phase 2: Personal Notes
  const [mostrarNotas, setMostrarNotas] = useState(false);
  const [textoNota, setTextoNota] = useState('');
  const [ultimaNotaSalva, setUltimaNotaSalva] = useState<string | null>(null);

  // Phase 2: Help on Excerpt / Content Improvement Modal
  const [modalFeedbackTipo, setModalFeedbackTipo] = useState<ChamadoTipo | null>(null);
  const [trechoReferencia, setTrechoReferencia] = useState('');
  const [mensagemFeedback, setMensagemFeedback] = useState('');
  const [enviandoFeedback, setEnviandoFeedback] = useState(false);

  useEffect(() => {
    carregarEtapa();
  }, [trilhaId, etapaId]);

  const carregarEtapa = async () => {
    setCarregando(true);
    try {
      const t = await api.trilhas.obterPorId(trilhaId || 'trilha-dev-semob-2026');
      setTrilha(t);
      if (t) {
        const e = t.etapas.find(item => item.id === etapaId) || t.etapas[0];
        setEtapa(e);
        if (e.entregaCodigo?.urlRepositorioEnviada) {
          setUrlGitLab(e.entregaCodigo.urlRepositorioEnviada);
        }
        const nota = await api.anotacoes.obter(e.id);
        setTextoNota(nota?.texto || '');
        setUltimaNotaSalva(nota?.atualizadoEm || null);
      }
    } finally {
      setCarregando(false);
    }
  };

  const mostrarToast = (msg: string) => {
    setSucessoAviso(msg);
    setTimeout(() => setSucessoAviso(null), 3500);
  };

  const handleMarcarComoLida = async () => {
    if (!trilha || !etapa) return;
    setSalvando(true);
    try {
      await api.etapas.marcarComoLida(trilha.id, etapa.id);
      mostrarToast('Etapa concluída e registrada no seu progresso oficial!');
      await carregarEtapa();
    } finally {
      setSalvando(false);
    }
  };

  const handleSalvarNota = async () => {
    if (!etapa) return;
    const salva = await api.anotacoes.salvar(etapa.id, textoNota);
    setUltimaNotaSalva(salva.atualizadoEm);
    mostrarToast('Anotação pessoal salva para esta aula.');
  };

  const handleEnviarFeedbackConteudo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!etapa || !trilha || !modalFeedbackTipo || !mensagemFeedback.trim()) return;
    setEnviandoFeedback(true);
    try {
      const chamado = await api.chamados.criar({
        tipo: modalFeedbackTipo,
        titulo:
          modalFeedbackTipo === 'sugestao_conteudo'
            ? `Sugestão de melhoria: ${etapa.titulo}`
            : `Dúvida sobre trecho: ${etapa.titulo}`,
        descricao: mensagemFeedback,
        autorNome: currentUser.nome,
        autorEmail: currentUser.email,
        origemConteudo: {
          titulo: `Etapa ${etapa.ordem}: ${etapa.titulo}`,
          link: `/trilhas/${trilha.id}/etapas/${etapa.id}`,
          trecho: trechoReferencia || undefined
        }
      });
      setModalFeedbackTipo(null);
      setTrechoReferencia('');
      setMensagemFeedback('');
      mostrarToast(`Protocolo ${chamado.protocolo} aberto com vínculo a esta aula! Acompanhe na aba Suporte.`);
    } finally {
      setEnviandoFeedback(false);
    }
  };

  const handleSubmeterCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroValidacaoGitLab('');

    const regexGitLab = /^(https?:\/\/)?(www\.)?(gitlab\.(com|semob\.gov\.br)|git\.[a-z0-9.-]+)\/.+/i;
    if (!regexGitLab.test(urlGitLab.trim())) {
      setErroValidacaoGitLab('Informe uma URL válida do GitLab institucional (ex: https://gitlab.semob.gov.br/... ou https://gitlab.com/...)');
      return;
    }

    if (!trilha || !etapa) return;
    setSalvando(true);
    try {
      await api.entregas.submeter(trilha.id, etapa.id, urlGitLab, comentarioEnvio);
      setComentarioEnvio('');
      mostrarToast('Entrega enviada! Seu orientador já pode revisar o repositório.');
      await carregarEtapa();
    } finally {
      setSalvando(false);
    }
  };

  if (carregando || !trilha || !etapa) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const currentIndex = trilha.etapas.findIndex(e => e.id === etapa.id);
  const etapaAnterior = currentIndex > 0 ? trilha.etapas[currentIndex - 1] : null;
  const proximaEtapa = currentIndex < trilha.etapas.length - 1 ? trilha.etapas[currentIndex + 1] : null;

  const fontClass = {
    normal: 'text-sm md:text-base',
    large: 'text-base md:text-lg',
    larger: 'text-lg md:text-xl'
  }[fontSizeAdjustment];

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <Link
          to={`/trilhas/${trilha.id}`}
          className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para {trilha.titulo}</span>
        </Link>

        {/* Phase 2 Reader Controls: Font Size + Personal Notes + Help + Suggest Edit */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {(etapa.tipo === 'manual' || etapa.tipo === 'video') && (
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
              <span className="px-2 text-slate-400" aria-hidden="true"><Type className="w-3.5 h-3.5" /></span>
              <button
                onClick={() => setFontSizeAdjustment('normal')}
                className={`px-2 py-1.5 text-xs ${fontSizeAdjustment === 'normal' ? 'bg-brand-600 text-white font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                aria-label="Tamanho de fonte normal"
              >
                A
              </button>
              <button
                onClick={() => setFontSizeAdjustment('large')}
                className={`px-2 py-1.5 text-sm ${fontSizeAdjustment === 'large' ? 'bg-brand-600 text-white font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                aria-label="Tamanho de fonte grande"
              >
                A+
              </button>
              <button
                onClick={() => setFontSizeAdjustment('larger')}
                className={`px-2 py-1.5 text-base ${fontSizeAdjustment === 'larger' ? 'bg-brand-600 text-white font-bold' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                aria-label="Tamanho de fonte muito grande"
              >
                A++
              </button>
            </div>
          )}

          <button
            onClick={() => setMostrarNotas(prev => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium transition-colors ${
              mostrarNotas
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/50 text-brand-800 dark:text-brand-200'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Anotações{textoNota.trim() ? ' (1)' : ''}</span>
          </button>

          <button
            onClick={() => setModalFeedbackTipo('duvida')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-brand-600" aria-hidden="true" />
            <span>Pedir ajuda sobre trecho</span>
          </button>

          <button
            onClick={() => setModalFeedbackTipo('sugestao_conteudo')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span className="hidden sm:inline">Sugerir melhoria</span>
          </button>
        </div>
      </div>

      {/* Content Updated Alert (if revised while in progress) */}
      {etapa.atualizadaRecentemente && (
        <div className="p-4 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200">
          <RefreshCw className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold block">Conteúdo revisado em {etapa.dataUltimaRevisao} ({etapa.versao})</span>
            <p className="text-amber-900/90 dark:text-amber-300/90 mt-0.5">{etapa.notaAtualizacao}</p>
          </div>
        </div>
      )}

      {/* Personal Notes Drawer (Phase 2) */}
      {mostrarNotas && (
        <div className="bg-amber-50/50 dark:bg-slate-900 border border-amber-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <StickyNote className="w-4 h-4 text-amber-600" aria-hidden="true" />
              Suas Anotações Pessoais nesta Etapa (visíveis apenas para você)
            </span>
            {ultimaNotaSalva && (
              <span className="text-[11px] font-mono text-slate-500">Salvo em {ultimaNotaSalva}</span>
            )}
          </div>
          <textarea
            rows={3}
            value={textoNota}
            onChange={(e) => setTextoNota(e.target.value)}
            placeholder="Anote comandos úteis, dúvidas para perguntar ao supervisor ou resumos pessoais..."
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs md:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setMostrarNotas(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Ocultar
            </button>
            <button
              onClick={handleSalvarNota}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Salvar anotação</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Step Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-brand-700 dark:text-brand-400 font-bold">Etapa {etapa.ordem} de {trilha.etapas.length}</span>
            <span>·</span>
            <span className="uppercase">{etapa.tipo.replace('_', ' ')}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {etapa.tempoEstimadoMinutos} min
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span>{etapa.versao}</span>
            <span>·</span>
            <span>Revisão: {etapa.dataUltimaRevisao}</span>
          </div>
        </div>

        <h1 className="text-xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {etapa.titulo}
        </h1>

        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {etapa.descricaoCurta}
        </p>

        {sucessoAviso && (
          <div role="status" className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{sucessoAviso}</span>
          </div>
        )}
      </div>

      {/* Dynamic Content based on Step Type */}
      <div className="space-y-6">
        {/* TYPE 1 & VIDEO: MANUAL OR VIDEO WITH COMPREHENSION */}
        {(etapa.tipo === 'manual' || etapa.tipo === 'video') && etapa.blocosManual && (
          <div className={`space-y-6 ${fontClass}`}>
            <article className="space-y-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-10">
              {etapa.blocosManual.map(bloco => (
                <BlocoConteudo
                  key={bloco.id}
                  bloco={bloco}
                  onValidarVideo={async (blocoId, resposta) => {
                    const res = await api.etapas.validarCompreensaoVideo(trilha.id, etapa.id, blocoId, resposta);
                    if (res.aprovado) {
                      await carregarEtapa();
                    }
                    return res;
                  }}
                />
              ))}
            </article>

            {etapa.tipo === 'manual' && (
              <div className="p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {etapa.status === 'concluida' ? 'Aula marcada como lida' : 'Concluiu a leitura técnica deste manual?'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Marcar como lida registra seu progresso honesto e libera a próxima etapa da trilha.
                  </p>
                </div>

                <button
                  onClick={handleMarcarComoLida}
                  disabled={salvando || etapa.status === 'concluida'}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs md:text-sm transition-colors whitespace-nowrap ${
                    etapa.status === 'concluida'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-200 cursor-default'
                      : 'bg-brand-600 hover:bg-brand-700 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{etapa.status === 'concluida' ? 'Etapa Concluída' : 'Marcar como Lida'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TYPE 2: QUIZ */}
        {etapa.tipo === 'quiz' && etapa.quiz && (
          <QuizPerguntas
            quiz={etapa.quiz}
            onConcluir={async (_nota, aprovado) => {
              if (aprovado) {
                await api.etapas.marcarComoLida(trilha.id, etapa.id);
                await carregarEtapa();
              }
            }}
          />
        )}

        {/* TYPE 3: DESAFIO SQL */}
        {etapa.tipo === 'desafio_sql' && etapa.desafioSQL && (
          <EditorSQL
            desafio={etapa.desafioSQL}
            onAprovado={async () => {
              await api.etapas.marcarComoLida(trilha.id, etapa.id);
              await carregarEtapa();
            }}
          />
        )}

        {/* TYPE 4: ENTREGA DE CÓDIGO & PROJETO */}
        {(etapa.tipo === 'entrega_codigo' || etapa.tipo === 'projeto') && etapa.entregaCodigo && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-brand-600" />
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                    Critérios de Aceite para Revisão do Orientador
                  </h3>
                </div>
                <StatusEntrega status={etapa.entregaCodigo.status} />
              </div>

              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {etapa.entregaCodigo.descricao}
              </p>

              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-slate-500 block">
                  Checklist de Homologação:
                </span>
                <ul className="space-y-2 text-xs">
                  {etapa.entregaCodigo.criteriosAceite.map((crit, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-brand-600" />
                Submeter Link do Repositório no GitLab
              </h3>

              <form onSubmit={handleSubmeterCodigo} className="space-y-4 text-xs md:text-sm">
                <div className="space-y-1.5">
                  <label htmlFor="url-gitlab" className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Link do Repositório ou Merge Request (GitLab)
                  </label>
                  <input
                    id="url-gitlab"
                    type="url"
                    value={urlGitLab}
                    onChange={(e) => setUrlGitLab(e.target.value)}
                    placeholder="https://gitlab.semob.gov.br/estagiarios/seu-usuario/sit-linhas-api"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-xs"
                  />
                  {erroValidacaoGitLab && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {erroValidacaoGitLab}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="comentario-envio" className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Notas da Submissão para o Orientador (Opcional)
                  </label>
                  <textarea
                    id="comentario-envio"
                    rows={3}
                    value={comentarioEnvio}
                    onChange={(e) => setComentarioEnvio(e.target.value)}
                    placeholder="Descreva o que foi implementado, decisões técnicas ou dúvidas para o revisor..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500">
                    O supervisor receberá uma notificação para homologar o código.
                  </span>
                  <button
                    type="submit"
                    disabled={salvando || !urlGitLab.trim()}
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-semibold text-xs md:text-sm transition-colors"
                  >
                    {salvando ? 'Enviando...' : 'Enviar para Revisão'}
                  </button>
                </div>
              </form>
            </div>

            {etapa.entregaCodigo.historicoComentarios.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-4">
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-brand-600" />
                  Histórico de Revisões e Comentários do Supervisor
                </h3>

                <div className="space-y-3">
                  {etapa.entregaCodigo.historicoComentarios.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{rev.autorNome}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500">{rev.autorCargo}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                          <StatusEntrega status={rev.statusDecisao} size="sm" />
                          <span>{rev.dataHora}</span>
                        </div>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                        {rev.comentario}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Step Pagination */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 text-xs">
        {etapaAnterior ? (
          <Link
            to={`/trilhas/${trilha.id}/etapas/${etapaAnterior.id}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="truncate max-w-[140px] sm:max-w-xs">{etapaAnterior.ordem}. {etapaAnterior.titulo}</span>
          </Link>
        ) : (
          <div />
        )}

        {proximaEtapa ? (
          <Link
            to={`/trilhas/${trilha.id}/etapas/${proximaEtapa.id}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors font-semibold"
          >
            <span className="truncate max-w-[140px] sm:max-w-xs">{proximaEtapa.ordem}. {proximaEtapa.titulo}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <Link
            to="/certificados"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white transition-colors font-bold"
          >
            <span>Ver Certificados</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Phase 2 Modal: Help on Excerpt / Suggest Content Improvement */}
      {modalFeedbackTipo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalFeedbackTipo(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs text-brand-700 dark:text-brand-400 font-semibold">
                  Vínculo automático à Etapa {etapa.ordem}
                </span>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                  {modalFeedbackTipo === 'sugestao_conteudo'
                    ? 'Sugerir Melhoria neste Conteúdo'
                    : 'Pedir Ajuda sobre um Trecho da Aula'}
                </h3>
              </div>
              <button
                onClick={() => setModalFeedbackTipo(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                aria-label="Fechar janela"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnviarFeedbackConteudo} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label htmlFor="trecho-ref" className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Trecho ou seção de referência (opcional)
                </label>
                <input
                  id="trecho-ref"
                  type="text"
                  value={trechoReferencia}
                  onChange={(e) => setTrechoReferencia(e.target.value)}
                  placeholder="Ex: Tabela de Serviços Críticos / Comando SSH"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="msg-feedback" className="font-semibold text-slate-700 dark:text-slate-300 block">
                  {modalFeedbackTipo === 'sugestao_conteudo'
                    ? 'O que podemos melhorar ou atualizar?'
                    : 'Qual é a sua dúvida sobre este trecho?'}
                </label>
                <textarea
                  id="msg-feedback"
                  rows={4}
                  required
                  value={mensagemFeedback}
                  onChange={(e) => setMensagemFeedback(e.target.value)}
                  placeholder="Explique com clareza para que o orientador ou administrador possa responder rapidamente..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalFeedbackTipo(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviandoFeedback}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors"
                >
                  {enviandoFeedback ? 'Enviando...' : 'Abrir Protocolo Vinculado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
