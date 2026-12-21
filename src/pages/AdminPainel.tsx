import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import {
  BrandTheme,
  ConteudoAdminItem,
  BlocoConteudoItem,
  BlocoTipo,
  ChamadoSuporte,
  ChamadoStatus,
  PerguntaQuiz
} from '../types';
import { SkeletonTable } from '../components/SkeletonLoader';
import { BlocoConteudo } from '../components/BlocoConteudo';
import { GruposPermissoesTab } from '../features/admin/components/GruposPermissoesTab';
import {
  Eye,
  Search,
  Building,
  Save,
  Check,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  History,
  RotateCcw,
  MessageSquare,
  HelpCircle,
  Edit3,
  Send
} from 'lucide-react';

export const AdminPainel: React.FC = () => {
  const { brandConfig, setBrand, activeBrand, currentUser } = useApp();
  const [abaAtiva, setAbaAtiva] = useState<'conteudos' | 'editor' | 'chamados' | 'quizzes' | 'usuarios' | 'grupos_permissoes' | 'instancia'>('conteudos');

  const [conteudos, setConteudos] = useState<ConteudoAdminItem[]>([]);
  const [chamados, setChamados] = useState<ChamadoSuporte[]>([]);
  const [perguntas, setPerguntas] = useState<PerguntaQuiz[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Block Editor State [FASE 2]
  const [editandoId, setEditandoId] = useState<string>('etapa-01');
  const [blocosEditor, setBlocosEditor] = useState<BlocoConteudoItem[]>([]);
  const [resumoVersao, setResumoVersao] = useState('');
  const [modoPreviaEditor, setModoPreviaEditor] = useState(false);
  const [mensagemAdmin, setMensagemAdmin] = useState<string | null>(null);

  // Version History Modal [FASE 2]
  const [historicoItem, setHistoricoItem] = useState<ConteudoAdminItem | null>(null);

  // Ticket Reply State [FASE 2]
  const [chamadoSelecionado, setChamadoSelecionado] = useState<ChamadoSuporte | null>(null);
  const [respostaChamadoTexto, setRespostaChamadoTexto] = useState('');
  const [novoStatusChamado, setNovoStatusChamado] = useState<ChamadoStatus>('resolvido');

  // Quiz Question Bank Form [FASE 2]
  const [novoEnunciado, setNovoEnunciado] = useState('');
  const [novoConceito, setNovoConceito] = useState('');
  const [altCorreta, setAltCorreta] = useState('');
  const [expCorreta, setExpCorreta] = useState('');
  const [altIncorreta, setAltIncorreta] = useState('');
  const [expIncorreta, setExpIncorreta] = useState('');

  // Instance config
  const [nomeInstancia, setNomeInstancia] = useState(brandConfig.nomeCompleto);
  const [siglaInstancia, setSiglaInstancia] = useState(brandConfig.sigla);
  const [emailSuporte, setEmailSuporte] = useState(brandConfig.suporteEmail);
  const [buscaUsuario, setBuscaUsuario] = useState('');

  const usuariosSimulados = [
    { id: 'u1', nome: 'Lucas Mendes Ferreira', email: 'lucas.mendes@estagio.azimute.dev.br', perfil: 'Aluno (Estagiário)', area: 'Engenharia SIT', status: 'Ativo' },
    { id: 'u2', nome: 'Carlos Eduardo Silveira', email: 'carlos.silveira@azimute.dev.br', perfil: 'Supervisor Técnico', area: 'Gerência de Sistemas', status: 'Ativo' },
    { id: 'u3', nome: 'Beatriz Vasconcelos Lima', email: 'beatriz.lima@estagio.azimute.dev.br', perfil: 'Aluno (Estagiário)', area: 'Ciência de Dados', status: 'Ativo' },
    { id: 'u4', nome: 'Fernanda Nogueira Castro', email: 'fernanda.castro@semob.gov.br', perfil: 'Servidora (Secretaria)', area: 'Processos SEI', status: 'Ativo' },
    { id: 'u5', nome: 'Renata Abreu Santos', email: 'renata.abreu@azimute.dev.br', perfil: 'Administrador', area: 'Diretoria de TI', status: 'Ativo' }
  ];

  useEffect(() => {
    carregarTudo();
  }, []);

  useEffect(() => {
    setNomeInstancia(brandConfig.nomeCompleto);
    setSiglaInstancia(brandConfig.sigla);
    setEmailSuporte(brandConfig.suporteEmail);
  }, [brandConfig]);

  const notificar = (msg: string) => {
    setMensagemAdmin(msg);
    setTimeout(() => setMensagemAdmin(null), 3500);
  };

  const carregarTudo = async () => {
    setCarregando(true);
    try {
      const [c, ch, pq] = await Promise.all([
        api.admin.listarConteudos(),
        api.chamados.listar(),
        api.admin.listarBancoPerguntas()
      ]);
      setConteudos(c);
      setChamados(ch);
      setPerguntas(pq);
      const selecionado = c.find(item => item.id === editandoId) || c[0];
      if (selecionado) {
        setEditandoId(selecionado.id);
        setBlocosEditor(selecionado.blocos);
      }
    } finally {
      setCarregando(false);
    }
  };

  const abrirNoEditor = (item: ConteudoAdminItem) => {
    setEditandoId(item.id);
    setBlocosEditor([...item.blocos]);
    setResumoVersao('');
    setModoPreviaEditor(false);
    setAbaAtiva('editor');
  };

  const adicionarBloco = (tipo: BlocoTipo) => {
    const novo: BlocoConteudoItem = {
      id: 'blk-' + Date.now(),
      tipo,
      titulo:
        tipo === 'texto' ? 'Novo parágrafo explicativo' :
        tipo === 'destaque' ? 'Ponto de atenção importante' :
        tipo === 'codigo' ? 'Exemplo de código' :
        tipo === 'cartao_comando' ? 'Comando de terminal' :
        tipo === 'video_externo' ? 'Vídeo complementar' :
        'Cenário prático',
      conteudo: tipo === 'texto' || tipo === 'destaque' || tipo === 'cenario' ? 'Escreva aqui em linguagem simples e direta para o aluno.' : undefined,
      tipoDestaque: tipo === 'destaque' ? 'info' : undefined,
      linguagem: tipo === 'codigo' ? 'typescript' : undefined,
      codigo: tipo === 'codigo' ? '// Cole ou escreva seu trecho de exemplo aqui' : undefined,
      comando: tipo === 'cartao_comando' ? 'npm run test' : undefined,
      explicacao: tipo === 'cartao_comando' ? 'Executa a suíte de testes unitários.' : undefined,
      videoExterno: tipo === 'video_externo' ? {
        url: 'https://www.youtube.com/watch?v=exemplo',
        provedor: 'YouTube',
        duracaoMinutos: 6,
        perguntaCompreensao: 'Qual foi o principal conceito demonstrado no vídeo?',
        palavrasChaveMinimas: ['conceito', 'pratica', 'fluxo'],
        transcricaoResumo: 'Resumo textual para acessibilidade e leitores de tela.'
      } : undefined
    };
    setBlocosEditor(prev => [...prev, novo]);
  };

  const moverBloco = (index: number, direcao: -1 | 1) => {
    const alvo = index + direcao;
    if (alvo < 0 || alvo >= blocosEditor.length) return;
    const copia = [...blocosEditor];
    [copia[index], copia[alvo]] = [copia[alvo], copia[index]];
    setBlocosEditor(copia);
  };

  const atualizarBloco = (index: number, patch: Partial<BlocoConteudoItem>) => {
    setBlocosEditor(prev => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  };

  const removerBloco = (index: number) => {
    setBlocosEditor(prev => prev.filter((_, i) => i !== index));
  };

  const handleSalvarEditor = async (publicar: boolean) => {
    const atualizada = await api.admin.salvarBlocosConteudo(editandoId, blocosEditor, resumoVersao, publicar);
    setConteudos(atualizada);
    setResumoVersao('');
    notificar(publicar ? 'Nova versão publicada com sucesso no catálogo!' : 'Rascunho salvo no histórico de versões.');
  };

  const handleReverterVersao = async (conteudoId: string, versaoAlvo: string) => {
    const atualizada = await api.admin.reverterVersao(conteudoId, versaoAlvo);
    setConteudos(atualizada);
    const updatedItem = atualizada.find(c => c.id === conteudoId) || null;
    setHistoricoItem(updatedItem);
    notificar(`Conteúdo revertido para a versão ${versaoAlvo}.`);
  };

  const handleResponderChamado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chamadoSelecionado) return;
    const lista = await api.chamados.responder(
      chamadoSelecionado.id,
      respostaChamadoTexto,
      novoStatusChamado,
      currentUser.nome,
      currentUser.cargo
    );
    setChamados(lista);
    setChamadoSelecionado(null);
    setRespostaChamadoTexto('');
    notificar('Chamado atualizado e resposta enviada ao usuário.');
  };

  const handleAdicionarPergunta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoEnunciado.trim() || !altCorreta.trim() || !altIncorreta.trim()) return;
    const atualizada = await api.admin.adicionarPergunta({
      enunciado: novoEnunciado,
      conceitoChave: novoConceito || 'Conceito Geral',
      trilhaRelacionada: 'DEV-AZM',
      alternativaCorretaId: 'a-1',
      alternativas: [
        { id: 'a-1', texto: altCorreta, explicacao: expCorreta || 'Alternativa correta.' },
        { id: 'a-2', texto: altIncorreta, explicacao: expIncorreta || 'Alternativa incorreta.' }
      ]
    });
    setPerguntas(atualizada);
    setNovoEnunciado('');
    setNovoConceito('');
    setAltCorreta('');
    setExpCorreta('');
    setAltIncorreta('');
    setExpIncorreta('');
    notificar('Pergunta adicionada ao banco de questões dos quizzes.');
  };

  const handleRemoverPergunta = async (id: string) => {
    const atualizada = await api.admin.removerPergunta(id);
    setPerguntas(atualizada);
    notificar('Pergunta removida do banco de questões.');
  };

  if (carregando) {
    return <SkeletonTable />;
  }

  const usuariosFiltrados = usuariosSimulados.filter(u =>
    u.nome.toLowerCase().includes(buscaUsuario.toLowerCase()) ||
    u.email.toLowerCase().includes(buscaUsuario.toLowerCase()) ||
    u.perfil.toLowerCase().includes(buscaUsuario.toLowerCase())
  );

  const itemAtualEditor = conteudos.find(c => c.id === editandoId);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Governança de Conteúdo & Instância White-Label</span>
          <span aria-hidden="true">·</span>
          <span>Autoria por Blocos, Versões, Chamados e Quizzes [FASE 2]</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Painel do Administrador
        </h1>
        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
          Edite aulas sem código no construtor por blocos, reverta versões, gerencie o banco de questões, responda chamados e configure a marca da instância.
        </p>
      </div>

      {mensagemAdmin && (
        <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{mensagemAdmin}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl overflow-x-auto text-xs font-medium">
        {[
          { id: 'conteudos', label: `Conteúdos & Versões (${conteudos.length})` },
          { id: 'editor', label: 'Editor por Blocos [FASE 2]' },
          { id: 'chamados', label: `Chamados (${chamados.filter(c => c.status !== 'resolvido').length})` },
          { id: 'quizzes', label: `Banco de Quizzes (${perguntas.length})` },
          { id: 'usuarios', label: `Usuários (${usuariosSimulados.length})` },
          { id: 'grupos_permissoes', label: 'Grupos & Permissões' },
          { id: 'instancia', label: 'Marca & Instância' }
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

      {/* TAB 1: CONTEUDOS & HISTORICO DE VERSOES */}
      {abaAtiva === 'conteudos' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                  <th className="p-4">Título do Conteúdo</th>
                  <th className="p-4">Audiência</th>
                  <th className="p-4">Versão</th>
                  <th className="p-4">Revisão</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {conteudos.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{c.titulo}</div>
                      <div className="text-[11px] text-slate-400">{c.tipo} · {c.escopo} · {c.blocos.length} blocos</div>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{c.audiencia}</td>
                    <td className="p-4 font-mono font-semibold text-brand-700 dark:text-brand-400">{c.versao}</td>
                    <td className="p-4 font-mono text-slate-500">{c.dataRevisao}</td>
                    <td className="p-4 font-semibold">
                      {c.status === 'publicado' && <span className="text-emerald-700 dark:text-emerald-400">Publicado</span>}
                      {c.status === 'em_revisao' && <span className="text-amber-700 dark:text-amber-400">Em revisão</span>}
                      {c.status === 'rascunho' && <span className="text-slate-500">Rascunho</span>}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => abrirNoEditor(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 font-semibold hover:bg-brand-100 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar blocos</span>
                        </button>
                        <button
                          onClick={() => setHistoricoItem(c)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Versões ({c.historicoVersoes.length})</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: NO-CODE VISUAL BLOCK EDITOR [FASE 2] */}
      {abaAtiva === 'editor' && (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label htmlFor="select-conteudo-editor" className="font-semibold text-slate-700 dark:text-slate-300">
                Editando:
              </label>
              <select
                id="select-conteudo-editor"
                value={editandoId}
                onChange={(e) => {
                  const item = conteudos.find(c => c.id === e.target.value);
                  if (item) abrirNoEditor(item);
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-semibold"
              >
                {conteudos.map(c => (
                  <option key={c.id} value={c.id}>{c.titulo} ({c.versao})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={() => setModoPreviaEditor(prev => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold transition-colors ${
                  modoPreviaEditor
                    ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/40 text-brand-800 dark:text-brand-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{modoPreviaEditor ? 'Voltar à Edição' : 'Prévia como Aluno'}</span>
              </button>
              <button
                onClick={() => handleSalvarEditor(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold"
              >
                Salvar Rascunho
              </button>
              <button
                onClick={() => handleSalvarEditor(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Publicar Nova Versão</span>
              </button>
            </div>
          </div>

          {/* Add Block Palette */}
          {!modoPreviaEditor && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium mr-1">Adicionar bloco sem código:</span>
              {([
                { tipo: 'texto', label: '+ Texto' },
                { tipo: 'destaque', label: '+ Destaque' },
                { tipo: 'codigo', label: '+ Código' },
                { tipo: 'cartao_comando', label: '+ Comando' },
                { tipo: 'cenario', label: '+ Cenário Real' },
                { tipo: 'video_externo', label: '+ Vídeo Externo' }
              ] as { tipo: BlocoTipo; label: string }[]).map(btn => (
                <button
                  key={btn.tipo}
                  type="button"
                  onClick={() => adicionarBloco(btn.tipo)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-500 text-slate-700 dark:text-slate-200 font-medium transition-colors"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          {/* Editor Canvas OR Live Student Preview */}
          {modoPreviaEditor ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-10 space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
                  Prévia exata da experiência do aluno
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {itemAtualEditor?.titulo}
                </h2>
              </div>
              {blocosEditor.map(b => (
                <BlocoConteudo key={b.id} bloco={b} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {blocosEditor.map((bloco, idx) => (
                <div
                  key={bloco.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 text-xs">
                    <span className="font-mono font-semibold text-brand-700 dark:text-brand-400">
                      Bloco #{idx + 1} · {bloco.tipo.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moverBloco(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Mover bloco para cima"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moverBloco(idx, 1)}
                        disabled={idx === blocosEditor.length - 1}
                        aria-label="Mover bloco para baixo"
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removerBloco(idx)}
                        aria-label="Remover bloco"
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <input
                      type="text"
                      value={bloco.titulo || ''}
                      onChange={(e) => atualizarBloco(idx, { titulo: e.target.value })}
                      placeholder="Título do bloco"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold text-slate-900 dark:text-slate-100"
                    />

                    {(bloco.tipo === 'texto' || bloco.tipo === 'destaque' || bloco.tipo === 'cenario') && (
                      <textarea
                        rows={3}
                        value={bloco.conteudo || ''}
                        onChange={(e) => atualizarBloco(idx, { conteudo: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                      />
                    )}

                    {bloco.tipo === 'codigo' && (
                      <textarea
                        rows={4}
                        value={bloco.codigo || ''}
                        onChange={(e) => atualizarBloco(idx, { codigo: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-800 bg-slate-950 text-emerald-400 font-mono"
                      />
                    )}

                    {bloco.tipo === 'cartao_comando' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={bloco.comando || ''}
                          onChange={(e) => atualizarBloco(idx, { comando: e.target.value })}
                          placeholder="Comando de terminal"
                          className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-emerald-400 font-mono"
                        />
                        <input
                          type="text"
                          value={bloco.explicacao || ''}
                          onChange={(e) => atualizarBloco(idx, { explicacao: e.target.value })}
                          placeholder="Explicação simples do comando"
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    )}

                    {bloco.tipo === 'video_externo' && bloco.videoExterno && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="url"
                          value={bloco.videoExterno.url}
                          onChange={(e) =>
                            atualizarBloco(idx, {
                              videoExterno: { ...bloco.videoExterno!, url: e.target.value }
                            })
                          }
                          placeholder="URL do vídeo no YouTube/Vimeo"
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                        />
                        <input
                          type="text"
                          value={bloco.videoExterno.perguntaCompreensao}
                          onChange={(e) =>
                            atualizarBloco(idx, {
                              videoExterno: { ...bloco.videoExterno!, perguntaCompreensao: e.target.value }
                            })
                          }
                          placeholder="Pergunta curta de compreensão pós-vídeo"
                          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Version Changelog Note */}
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2 text-xs">
                <label htmlFor="nota-versao" className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Resumo da alteração para o histórico de versões (exibido ao aluno caso a aula mude):
                </label>
                <input
                  id="nota-versao"
                  type="text"
                  value={resumoVersao}
                  onChange={(e) => setResumoVersao(e.target.value)}
                  placeholder="Ex: Adicionado exemplo prático de Docker Compose conforme sugestão do chamado CH-2026-048"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GESTAO DE CHAMADOS [FASE 2] */}
      {abaAtiva === 'chamados' && (
        <div className="space-y-4">
          {chamados.map(ch => (
            <div
              key={ch.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{ch.protocolo}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ch.autorNome}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{ch.dataAbertura}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-semibold ${
                    ch.status === 'resolvido' ? 'text-emerald-700 dark:text-emerald-400' :
                    ch.status === 'em_analise' ? 'text-brand-700 dark:text-brand-400' :
                    'text-amber-700 dark:text-amber-400'
                  }`}>
                    {ch.status === 'resolvido' ? 'Resolvido' : ch.status === 'em_analise' ? 'Em análise' : 'Aberto'}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{ch.titulo}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">{ch.descricao}</p>
              </div>

              <button
                onClick={() => {
                  setChamadoSelecionado(ch);
                  setNovoStatusChamado(ch.status === 'aberto' ? 'em_analise' : 'resolvido');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Responder / Tratar</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: BANCO DE PERGUNTAS DOS QUIZZES [FASE 2] */}
      {abaAtiva === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {perguntas.map(p => (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
                      {p.conceitoChave} · {p.trilhaRelacionada || 'Geral'}
                    </span>
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {p.enunciado}
                    </h4>
                  </div>
                  <button
                    onClick={() => handleRemoverPergunta(p.id)}
                    aria-label="Excluir questão do banco"
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  {p.alternativas.length} alternativas com explicação individual
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 h-fit">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-brand-600" />
              Nova Questão no Banco
            </h3>
            <form onSubmit={handleAdicionarPergunta} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={novoConceito}
                onChange={(e) => setNovoConceito(e.target.value)}
                placeholder="Conceito avaliado (ex: Índices PostgreSQL)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <textarea
                rows={3}
                required
                value={novoEnunciado}
                onChange={(e) => setNovoEnunciado(e.target.value)}
                placeholder="Enunciado da pergunta..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="text"
                required
                value={altCorreta}
                onChange={(e) => setAltCorreta(e.target.value)}
                placeholder="Alternativa correta"
                className="w-full px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-950"
              />
              <input
                type="text"
                value={expCorreta}
                onChange={(e) => setExpCorreta(e.target.value)}
                placeholder="Explicação da alternativa correta"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="text"
                required
                value={altIncorreta}
                onChange={(e) => setAltIncorreta(e.target.value)}
                placeholder="Alternativa incorreta (distrator)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="text"
                value={expIncorreta}
                onChange={(e) => setExpIncorreta(e.target.value)}
                placeholder="Explicação do porquê está incorreta"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar ao Banco</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: USUARIOS */}
      {abaAtiva === 'usuarios' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={buscaUsuario}
              onChange={(e) => setBuscaUsuario(e.target.value)}
              placeholder="Filtrar por nome, e-mail ou perfil..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold">
                  <th className="p-3">Nome do Usuário</th>
                  <th className="p-3">E-mail Institucional</th>
                  <th className="p-3">Perfil de Acesso</th>
                  <th className="p-3">Área</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {usuariosFiltrados.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">{u.nome}</td>
                    <td className="p-3 font-mono text-slate-500">{u.email}</td>
                    <td className="p-3 font-medium text-brand-700 dark:text-brand-400">{u.perfil}</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">{u.area}</td>
                    <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{u.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: INSTANCIA WHITE-LABEL */}
      {abaAtiva === 'grupos_permissoes' && <GruposPermissoesTab />}

      {abaAtiva === 'instancia' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 max-w-2xl">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              <Building className="w-5 h-5 text-brand-600" />
              Configuração White-Label da Instância
            </h3>
            <p className="text-xs text-slate-500">
              Alterne a marca ativa ou ajuste metadados da organização sem modificar o código-fonte.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {([
              { id: 'azimute', label: 'Azimute Dev', color: 'bg-emerald-600' },
              { id: 'semob', label: 'SEMOB', color: 'bg-blue-700' },
              { id: 'novagov', label: 'NovaGov', color: 'bg-indigo-600' }
            ] as { id: BrandTheme; label: string; color: string }[]).map(b => (
              <button
                key={b.id}
                onClick={() => {
                  setBrand(b.id);
                  notificar(`Instância alternada para a identidade visual ${b.label}.`);
                }}
                className={`p-3 rounded-xl border text-left font-semibold flex items-center gap-2.5 transition-colors ${
                  activeBrand === b.id
                    ? 'border-brand-600 bg-brand-50 dark:bg-brand-950/40 text-brand-900 dark:text-brand-100'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${b.color}`} />
                <span>{b.label}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              notificar('Metadados da instância atualizados com sucesso!');
            }}
            className="space-y-4 text-xs"
          >
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-700 dark:text-slate-300 block">Nome Completo da Organização</label>
              <input
                type="text"
                value={nomeInstancia}
                onChange={(e) => setNomeInstancia(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">Sigla</label>
                <input
                  type="text"
                  value={siglaInstancia}
                  onChange={(e) => setSiglaInstancia(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">E-mail de Suporte</label>
                <input
                  type="email"
                  value={emailSuporte}
                  onChange={(e) => setEmailSuporte(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Parâmetros</span>
            </button>
          </form>
        </div>
      )}

      {/* VERSION HISTORY & REVERSION MODAL [FASE 2] */}
      {historicoItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setHistoricoItem(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-500">Histórico de Versões e Reversão [FASE 2]</span>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{historicoItem.titulo}</h3>
              </div>
              <button onClick={() => setHistoricoItem(null)} className="text-xs text-slate-500 hover:text-slate-900">
                Fechar
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto">
              {historicoItem.historicoVersoes.map(v => (
                <div
                  key={v.versao}
                  className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                    v.ativa
                      ? 'border-brand-400 bg-brand-50/50 dark:bg-brand-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{v.versao}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500">{v.data}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-sans text-slate-600 dark:text-slate-400">{v.autor}</span>
                    </div>
                    {v.ativa ? (
                      <span className="font-semibold text-brand-700 dark:text-brand-400">Versão ativa</span>
                    ) : (
                      <button
                        onClick={() => handleReverterVersao(historicoItem.id, v.versao)}
                        className="inline-flex items-center gap-1 text-brand-700 dark:text-brand-400 hover:underline font-semibold"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reverter</span>
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{v.resumoMudanca}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADMIN TICKET REPLY MODAL [FASE 2] */}
      {chamadoSelecionado && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setChamadoSelecionado(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-slate-500">{chamadoSelecionado.protocolo}</span>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{chamadoSelecionado.titulo}</h3>
              </div>
              <button onClick={() => setChamadoSelecionado(null)} className="text-xs text-slate-500">Fechar</button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
              {chamadoSelecionado.descricao}
            </p>
            <form onSubmit={handleResponderChamado} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">Atualizar status:</label>
                <select
                  value={novoStatusChamado}
                  onChange={(e) => setNovoStatusChamado(e.target.value as ChamadoStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="aberto">Aberto</option>
                  <option value="em_analise">Em análise</option>
                  <option value="resolvido">Resolvido</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">Resposta ao usuário:</label>
                <textarea
                  rows={4}
                  required
                  value={respostaChamadoTexto}
                  onChange={(e) => setRespostaChamadoTexto(e.target.value)}
                  placeholder="Digite a orientação ou solução aplicada..."
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setChamadoSelecionado(null)} className="px-4 py-2 text-slate-500">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar Resposta</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
