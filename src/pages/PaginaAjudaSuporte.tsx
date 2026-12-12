import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Mail,
  MessageSquare,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Paperclip,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { ChamadoSuporte, ChamadoTipo, ChamadoStatus } from '../types';

export const PaginaAjudaSuporte: React.FC = () => {
  const { brandConfig, currentUser } = useApp();
  const [abaAtiva, setAbaAtiva] = useState<'chamados' | 'novo' | 'faq'>('chamados');
  const [chamados, setChamados] = useState<ChamadoSuporte[]>([]);
  const [perguntaAberta, setPerguntaAberta] = useState<number | null>(0);

  // New ticket form
  const [tipo, setTipo] = useState<ChamadoTipo>('duvida');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [anexoNome, setAnexoNome] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [protocoloCriado, setProtocoloCriado] = useState<string | null>(null);

  useEffect(() => {
    carregarChamados();
  }, []);

  const carregarChamados = async () => {
    const lista = await api.chamados.listar();
    setChamados(lista);
  };

  const handleCriarChamado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !descricao.trim()) return;
    setEnviando(true);
    try {
      const novo = await api.chamados.criar({
        tipo,
        titulo,
        descricao,
        autorNome: currentUser.nome,
        autorEmail: currentUser.email,
        anexoNome: anexoNome || undefined
      });
      setProtocoloCriado(novo.protocolo);
      setTitulo('');
      setDescricao('');
      setAnexoNome('');
      await carregarChamados();
      setAbaAtiva('chamados');
    } finally {
      setEnviando(false);
    }
  };

  const getTipoLabel = (t: ChamadoTipo) => {
    switch (t) {
      case 'duvida': return 'Dúvida Técnica';
      case 'reclamacao': return 'Reclamação';
      case 'erro': return 'Erro na Plataforma';
      case 'sugestao_conteudo': return 'Sugestão de Conteúdo';
    }
  };

  const getStatusDisplay = (status: ChamadoStatus) => {
    switch (status) {
      case 'aberto':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Aberto
          </span>
        );
      case 'em_analise':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400">
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Em análise
          </span>
        );
      case 'resolvido':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Resolvido
          </span>
        );
    }
  };

  const faqs = [
    {
      p: 'Como é calculado o progresso da minha trilha de formação?',
      r: 'O progresso é 100% honesto e reflete as etapas obrigatórias concluídas de fato (ex: 4 de 8 etapas). Para ser considerada concluída, a etapa exige marcação de leitura, compreensão do vídeo ou aprovação na avaliação associada.'
    },
    {
      p: 'O que acontece se eu errar uma pergunta no quiz?',
      r: 'O erro é tratado como parte do aprendizado. Todas as alternativas oferecem explicação detalhada e você tem tentativas ilimitadas. O sistema registra sua melhor nota.'
    },
    {
      p: 'Como funciona a emissão e validação do certificado?',
      r: 'Após cumprir 100% das etapas obrigatórias, o orientador homologa a emissão. O certificado é vinculado ao número de Processo SEI e possui consulta pública sem login por código ou QR code.'
    },
    {
      p: 'Como abrir um pedido de ajuda ligado a um trecho específico de uma aula?',
      r: 'Dentro de qualquer aula ou manual, clique no botão "Pedir ajuda sobre trecho" no topo da leitura. O chamado já é criado automaticamente com o link direto para a etapa.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Central de Atendimento</span>
            <span aria-hidden="true">·</span>
            <span>Canal de Chamados [FASE 2]</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Suporte, Chamados e Perguntas Frequentes
          </h1>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
            Abra chamados de dúvida, erro técnico ou sugestão de melhoria e acompanhe o retorno da equipe {brandConfig.sigla}.
          </p>
        </div>

        <button
          onClick={() => setAbaAtiva('novo')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Abrir Novo Chamado</span>
        </button>
      </div>

      {protocoloCriado && (
        <div role="status" className="p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Chamado aberto com sucesso sob o protocolo <strong className="font-mono">{protocoloCriado}</strong>!
          </span>
          <button onClick={() => setProtocoloCriado(null)} className="underline text-[11px]">Fechar</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit text-xs font-medium overflow-x-auto">
        <button
          onClick={() => setAbaAtiva('chamados')}
          className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            abaAtiva === 'chamados'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Acompanhamento de Chamados ({chamados.length})
        </button>
        <button
          onClick={() => setAbaAtiva('novo')}
          className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            abaAtiva === 'novo'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Abrir Chamado
        </button>
        <button
          onClick={() => setAbaAtiva('faq')}
          className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
            abaAtiva === 'faq'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Perguntas Frequentes ({faqs.length})
        </button>
      </div>

      {/* TAB 1: TICKETS LIST */}
      {abaAtiva === 'chamados' && (
        <div className="space-y-4">
          {chamados.map(ch => (
            <div
              key={ch.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{ch.protocolo}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-brand-700 dark:text-brand-400">{getTipoLabel(ch.tipo)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{ch.dataAbertura}</span>
                </div>
                {getStatusDisplay(ch.status)}
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {ch.titulo}
              </h3>

              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {ch.descricao}
              </p>

              {ch.origemConteudo && (
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 pt-1">
                  <span>Origem:</span>
                  <Link
                    to={ch.origemConteudo.link}
                    className="text-brand-700 dark:text-brand-400 hover:underline font-medium inline-flex items-center gap-1"
                  >
                    <span>{ch.origemConteudo.titulo}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  {ch.origemConteudo.trecho && (
                    <span className="text-slate-400">({ch.origemConteudo.trecho})</span>
                  )}
                </div>
              )}

              {ch.anexoNome && (
                <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{ch.anexoNome}</span>
                </div>
              )}

              {/* Replies */}
              {ch.respostas.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  {ch.respostas.map(resp => (
                    <div key={resp.id} className="p-3.5 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200/60 dark:border-brand-900/50 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {resp.autorNome} · {resp.autorCargo}
                        </span>
                        <span className="font-mono text-[11px]">{resp.dataHora}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{resp.mensagem}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: OPEN NEW TICKET */}
      {abaAtiva === 'novo' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              Registrar Novo Chamado de Suporte
            </h2>
            <p className="text-xs text-slate-500">
              Qualquer perfil pode abrir chamados para tirar dúvidas, relatar falhas ou sugerir melhorias nos conteúdos.
            </p>
          </div>

          <form onSubmit={handleCriarChamado} className="space-y-4 text-xs md:text-sm">
            <div className="space-y-1.5">
              <label htmlFor="tipo-chamado" className="font-semibold text-slate-700 dark:text-slate-300 block">
                Tipo do chamado
              </label>
              <select
                id="tipo-chamado"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as ChamadoTipo)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
              >
                <option value="duvida">Dúvida sobre conteúdo ou exercício</option>
                <option value="erro">Erro técnico na plataforma</option>
                <option value="sugestao_conteudo">Sugestão de melhoria de conteúdo</option>
                <option value="reclamacao">Reclamação ou ajuste operacional</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="titulo-chamado" className="font-semibold text-slate-700 dark:text-slate-300 block">
                Assunto resumido
              </label>
              <input
                id="titulo-chamado"
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Dúvida na cláusula HAVING do Desafio SQL"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="desc-chamado" className="font-semibold text-slate-700 dark:text-slate-300 block">
                Descrição detalhada
              </label>
              <textarea
                id="desc-chamado"
                rows={4}
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o contexto, o que tentou fazer e a mensagem exibida (se houver)..."
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="anexo-chamado" className="font-semibold text-slate-700 dark:text-slate-300 block">
                Anexo opcional (captura de tela ou log)
              </label>
              <input
                id="anexo-chamado"
                type="file"
                onChange={(e) => setAnexoNome(e.target.files?.[0]?.name || '')}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-200"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAbaAtiva('chamados')}
                className="px-4 py-2.5 rounded-xl text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={enviando}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
              >
                {enviando ? 'Registrando...' : 'Enviar Chamado'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: FAQ */}
      {abaAtiva === 'faq' && (
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = perguntaAberta === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
              >
                <button
                  onClick={() => setPerguntaAberta(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-left text-xs md:text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span>{faq.p}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-brand-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {faq.r}
                  </div>
                )}
              </div>
            );
          })}

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              Prefere falar por e-mail institucional?
            </span>
            <a
              href={`mailto:${brandConfig.suporteEmail}`}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-700 dark:text-brand-400 hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{brandConfig.suporteEmail}</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
