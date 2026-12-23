import {
  Trilha,
  Etapa,
  ConteudoBiblioteca,
  Certificado,
  AlunoSupervisorView,
  ItemFilaEntrega,
  ItemFilaCertificado,
  EntregaStatus,
  BrandConfig,
  NotificacaoItem,
  CompetenciaAluno,
  PadraoErroTurma,
  CompetenciaTurma,
  ChamadoSuporte,
  ChamadoTipo,
  ChamadoStatus,
  AnotacaoPessoal,
  ConteudoAdminItem,
  BlocoConteudoItem,
  PerguntaQuiz
} from '../types';
import { buildDdlSeedFromTabelas, validateStudentQuery } from '../core/sql/sqlSandboxEngine';
import { podeVisualizarTrilha } from '../core/auth/permissions';
import { GrupoUsuario } from '../core/auth/types';
import { tokenStorage } from '../core/http/apiClient';
import { backendServices } from '../core/http/backendServices';
import {
  TRILHA_DESENVOLVEDOR_SEMOB,
  TRILHA_SECRETARIA_FASE2,
  TRILHAS_AVULSAS_FASE2,
  BIBLIOTECA_CONTEUDOS,
  CERTIFICADO_EXEMPLO,
  CERTIFICADO_AVULSA_EXEMPLO,
  ALUNOS_SUPERVISOR_MOCK,
  FILA_ENTREGAS_MOCK,
  FILA_CERTIFICADOS_MOCK,
  BRANDS,
  NOTIFICACOES_MOCK,
  COMPETENCIAS_ALUNO_MOCK,
  PADROES_ERRO_TURMA_MOCK,
  COMPETENCIAS_TURMA_MOCK,
  CHAMADOS_SUPORTE_MOCK,
  CONTEUDOS_ADMIN_MOCK,
  BANCO_PERGUNTAS_MOCK
} from './mockData';

const STORAGE_PREFIX = 'azimute_f2_';

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage error', e);
  }
}

function getAllTrilhasStored(): Trilha[] {
  return getStored<Trilha[]>('trilhas_todas', [
    TRILHA_DESENVOLVEDOR_SEMOB,
    TRILHA_SECRETARIA_FASE2,
    ...TRILHAS_AVULSAS_FASE2
  ]);
}

function saveAllTrilhasStored(trilhas: Trilha[]): void {
  setStored('trilhas_todas', trilhas);
}

export const api = {
  trilhas: {
    async listar(gruposUsuario?: GrupoUsuario[]): Promise<Trilha[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.trilhas.listar();
          if (Array.isArray(rows) && rows.length > 0) {
            return rows.map((r) => ({
              id: String(r.id_trilha),
              titulo: String(r.titulo),
              sigla: String(r.slug || 'TRL').slice(0, 6).toUpperCase(),
              descricao: String(r.descricao || ''),
              publicoAlvo: String(r.audiencia || 'INTERNO'),
              cargaHorariaHoras: Number(r.carga_horaria_h || 0),
              area: 'desenvolvimento',
              tipoTrilha: 'obrigatoria',
              obrigatoria: true,
              inscrito: true,
              status: 'em_andamento',
              fase: 'MVP',
              etapas: [],
            }));
          }
        } catch {
          // Fallback local se offline
        }
      }
      const todas = getAllTrilhasStored();
      if (!gruposUsuario || gruposUsuario.length === 0) {
        return todas;
      }
      return todas.filter(t => podeVisualizarTrilha(gruposUsuario, t.regrasAcesso));
    },

    async obterPorId(id: string): Promise<Trilha | null> {
      if (tokenStorage.getToken()) {
        try {
          const r = await backendServices.trilhas.detalhe(id);
          if (r && r.id_trilha) {
            const modulos = (r.modulos as Array<{
              titulo: string;
              etapas: Array<{
                id_etapa: string;
                ordem: number;
                titulo: string;
                tipo_etapa: string;
                obrigatoria: boolean;
                blocos?: Array<{ id_bloco: string; tipo_bloco: string; conteudo_json: Record<string, unknown> }>;
              }>;
            }>) || [];

            const etapas: Etapa[] = modulos.flatMap((m) =>
              (m.etapas || []).map((e) => ({
                id: e.id_etapa,
                trilhaId: String(r.id_trilha),
                ordem: e.ordem,
                titulo: `${m.titulo} — ${e.titulo}`,
                descricaoCurta: m.titulo,
                tipo:
                  e.tipo_etapa === 'QUIZ' ? 'quiz'
                  : e.tipo_etapa === 'DESAFIO_SQL' ? 'desafio_sql'
                  : e.tipo_etapa === 'DESAFIO_REPO' ? 'entrega_codigo'
                  : 'manual',
                tempoEstimadoMinutos: 30,
                status: 'disponivel',
                obrigatoria: e.obrigatoria,
                versao: '1.0.0',
                dataUltimaRevisao: new Date().toLocaleDateString('pt-BR'),
                blocos: (e.blocos || []).map((b) => ({
                  id: b.id_bloco,
                  tipo: 'texto',
                  titulo: String(b.conteudo_json?.titulo || ''),
                  conteudo: String(b.conteudo_json?.conteudo || ''),
                })),
              })),
            );

            return {
              id: String(r.id_trilha),
              titulo: String(r.titulo),
              sigla: String(r.slug || 'TRL').slice(0, 6).toUpperCase(),
              descricao: String(r.descricao || ''),
              publicoAlvo: String(r.audiencia || 'INTERNO'),
              cargaHorariaHoras: Number(r.carga_horaria_h || 0),
              area: 'desenvolvimento',
              tipoTrilha: 'obrigatoria',
              obrigatoria: true,
              inscrito: true,
              status: 'em_andamento',
              fase: 'MVP',
              etapas,
            };
          }
        } catch {
          // Fallback local se offline
        }
      }
      const todas = getAllTrilhasStored();
      return todas.find(t => t.id === id) || null;
    },

    async alternarInscricao(id: string): Promise<Trilha> {
      const todas = getAllTrilhasStored();
      const idx = todas.findIndex(t => t.id === id);
      if (idx === -1) throw new Error('Trilha não encontrada');
      const atual = todas[idx];
      atual.inscrito = !atual.inscrito;
      atual.status = atual.inscrito ? 'em_andamento' : 'disponivel';
      saveAllTrilhasStored(todas);
      return atual;
    }
  },

  etapas: {
    async obterPorId(trilhaId: string, etapaId: string): Promise<Etapa | null> {
      const trilha = await api.trilhas.obterPorId(trilhaId);
      if (!trilha) return null;
      return trilha.etapas.find(e => e.id === etapaId) || null;
    },

    async marcarComoLida(trilhaId: string, etapaId: string): Promise<Etapa> {
      const todas = getAllTrilhasStored();
      const tIdx = todas.findIndex(t => t.id === trilhaId);
      if (tIdx === -1) throw new Error('Trilha não encontrada');

      const trilha = todas[tIdx];
      const etapaIndex = trilha.etapas.findIndex(e => e.id === etapaId);
      if (etapaIndex !== -1) {
        trilha.etapas[etapaIndex].status = 'concluida';
        if (etapaIndex + 1 < trilha.etapas.length && trilha.etapas[etapaIndex + 1].status === 'bloqueada') {
          trilha.etapas[etapaIndex + 1].status = 'disponivel';
        }
        saveAllTrilhasStored(todas);
        return trilha.etapas[etapaIndex];
      }
      throw new Error('Etapa não encontrada');
    },

    async validarCompreensaoVideo(
      trilhaId: string,
      etapaId: string,
      blocoId: string,
      resposta: string
    ): Promise<{ aprovado: boolean; feedback: string }> {
      const todas = getAllTrilhasStored();
      const trilha = todas.find(t => t.id === trilhaId);
      const etapa = trilha?.etapas.find(e => e.id === etapaId);
      const bloco = etapa?.blocosManual?.find(b => b.id === blocoId);

      if (!bloco?.videoExterno) {
        throw new Error('Vídeo não encontrado');
      }

      const textoNormalizado = resposta
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      const tamanhoOk = resposta.trim().length >= 20;
      const temPalavraChave = bloco.videoExterno.palavrasChaveMinimas.some(kw =>
        textoNormalizado.includes(kw)
      );

      const aprovado = tamanhoOk && temPalavraChave;
      bloco.videoExterno.respostaAluno = resposta;
      bloco.videoExterno.compreensaoValidada = aprovado;

      if (aprovado && etapa && etapa.tipo === 'video') {
        etapa.status = 'concluida';
        const idx = trilha!.etapas.findIndex(e => e.id === etapaId);
        if (idx + 1 < trilha!.etapas.length && trilha!.etapas[idx + 1].status === 'bloqueada') {
          trilha!.etapas[idx + 1].status = 'disponivel';
        }
      }

      saveAllTrilhasStored(todas);

      return {
        aprovado,
        feedback: aprovado
          ? 'Resposta de compreensão validada! Seu entendimento do vídeo foi registrado no progresso da etapa.'
          : 'Sua resposta está muito curta ou não mencionou o conceito principal do vídeo. Revise o resumo da transcrição e tente explicar com suas próprias palavras.'
      };
    }
  },

  anotacoes: {
    async obter(etapaId: string): Promise<AnotacaoPessoal | null> {
      const mapa = getStored<Record<string, AnotacaoPessoal>>('anotacoes_mapa', {
        'etapa-01': {
          etapaId: 'etapa-01',
          texto: 'Lembrar: serviços críticos (sit-bilhetagem e sit-telemetria) exigem SLA 99.9% e testes antes do merge.',
          atualizadoEm: '08/12/2026 17:10'
        }
      });
      return mapa[etapaId] || null;
    },

    async salvar(etapaId: string, texto: string): Promise<AnotacaoPessoal> {
      const mapa = getStored<Record<string, AnotacaoPessoal>>('anotacoes_mapa', {});
      const nota: AnotacaoPessoal = {
        etapaId,
        texto,
        atualizadoEm: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      };
      mapa[etapaId] = nota;
      setStored('anotacoes_mapa', mapa);
      return nota;
    }
  },

  quiz: {
    async submeter(trilhaId: string, etapaId: string, respostas: Record<string, string>) {
      const etapa = await api.etapas.obterPorId(trilhaId, etapaId);
      if (!etapa || !etapa.quiz) throw new Error('Quiz não encontrado');

      const quiz = etapa.quiz;
      let acertos = 0;
      const gabarito = quiz.perguntas.map(p => {
        const escolhida = respostas[p.id];
        const acertou = escolhida === p.alternativaCorretaId;
        if (acertou) acertos++;
        const altObj = p.alternativas.find(a => a.id === escolhida);
        return {
          perguntaId: p.id,
          alternativaEscolhidaId: escolhida,
          corretaId: p.alternativaCorretaId,
          acertou,
          explicacao: altObj ? altObj.explicacao : 'Alternativa não selecionada.'
        };
      });

      const nota = Math.round((acertos / quiz.perguntas.length) * 100);
      const aprovado = nota >= quiz.notaMinima;

      if (aprovado) {
        await api.etapas.marcarComoLida(trilhaId, etapaId);
      }

      return { nota, totalPerguntas: quiz.perguntas.length, acertos, aprovado, gabarito };
    }
  },

  desafioSQL: {
    async executar(desafioId: string, sql: string) {
      const todas = getAllTrilhasStored();
      const desafio = todas
        .flatMap(t => t.etapas)
        .map(e => e.desafioSQL)
        .find(d => d && d.id === desafioId);

      const scriptDdlSeed =
        desafio?.tabelas && desafio.tabelas.length > 0
          ? buildDdlSeedFromTabelas(desafio.tabelas)
          : undefined;

      const report = validateStudentQuery(
        sql,
        desafio?.consultaEsperada || 'SELECT 1;',
        false,
        scriptDdlSeed ? { scriptDdlSeed, cenarioKey: desafioId } : undefined
      );

      const criteriosAtendidos = [
        { criterio: 'Sintaxe SQL válida executada no motor em memória (AlaSQL)', atendido: report.studentResult.success },
        { criterio: 'Utiliza cláusula de filtro (WHERE)', atendido: report.hasWhereClause },
        { criterio: 'Retorna a mesma quantidade de registros do gabarito', atendido: report.passed || (report.expectedRowCount !== undefined && report.studentResult.rowCount === report.expectedRowCount) },
        { criterio: 'Colunas e valores correspondem ao resultado esperado', atendido: report.passed },
      ];

      return {
        sucesso: report.studentResult.success,
        mensagem: report.feedback,
        linhasRetornadas: report.studentResult.rows,
        colunas: report.studentResult.columns,
        tempoExecucaoMs: report.studentResult.executionTimeMs,
        criteriosAtendidos,
        aprovado: report.passed,
      };
    }
  },

  entregas: {
    async submeter(trilhaId: string, etapaId: string, urlRepositorio: string, comentario: string): Promise<void> {
      const todas = getAllTrilhasStored();
      const trilha = todas.find(t => t.id === trilhaId);
      const etapa = trilha?.etapas.find(e => e.id === etapaId);
      if (etapa && etapa.entregaCodigo) {
        etapa.entregaCodigo.urlRepositorioEnviada = urlRepositorio;
        etapa.entregaCodigo.status = 'enviada';
        etapa.entregaCodigo.dataEnvio = new Date().toLocaleString('pt-BR');
        etapa.entregaCodigo.historicoComentarios.push({
          id: 'com-' + Date.now(),
          autorNome: 'Lucas Mendes',
          autorCargo: 'Estagiário de Desenvolvimento',
          dataHora: new Date().toLocaleString('pt-BR'),
          statusDecisao: 'enviada',
          comentario: comentario || 'Submissão de repositório para avaliação técnica do supervisor.'
        });
        saveAllTrilhasStored(todas);
      }
    }
  },

  biblioteca: {
    async listar(busca = '', categoria = 'todos', escopo = 'todos'): Promise<ConteudoBiblioteca[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.biblioteca.artigos(busca);
          if (Array.isArray(rows) && rows.length > 0) {
            return rows.map((r) => ({
              id: String(r.id_artigo),
              titulo: String(r.titulo),
              resumo: String(r.conteudo_md || '').slice(0, 140),
              categoria: 'manual',
              area: String(r.categoria || 'Geral'),
              tags: [String(r.categoria || 'Geral')],
              escopo: 'institucional',
              tempoLeituraMinutos: 10,
              versao: '1.0.0',
              dataRevisao: '2026',
              conteudoBlocos: [
                {
                  id: `blk-${String(r.id_artigo)}`,
                  tipo: 'texto',
                  titulo: String(r.titulo),
                  conteudo: String(r.conteudo_md || ''),
                },
              ],
            }));
          }
        } catch {
          // Fallback local se offline
        }
      }
      let lista = BIBLIOTECA_CONTEUDOS;
      if (categoria !== 'todos') {
        lista = lista.filter(item => item.categoria === categoria);
      }
      if (escopo !== 'todos') {
        lista = lista.filter(item => item.escopo === escopo);
      }
      if (busca.trim()) {
        const q = busca.toLowerCase();
        lista = lista.filter(item =>
          item.titulo.toLowerCase().includes(q) ||
          item.resumo.toLowerCase().includes(q) ||
          item.tags.some(t => t.toLowerCase().includes(q))
        );
      }
      return lista;
    },

    async obterPorId(id: string): Promise<ConteudoBiblioteca | null> {
      return BIBLIOTECA_CONTEUDOS.find(item => item.id === id) || null;
    },

    async obterRelacionados(item: ConteudoBiblioteca): Promise<ConteudoBiblioteca[]> {
      return BIBLIOTECA_CONTEUDOS.filter(
        outro =>
          outro.id !== item.id &&
          (outro.area === item.area || outro.tags.some(t => item.tags.includes(t)))
      ).slice(0, 2);
    },

    async listarFavoritosIds(): Promise<string[]> {
      return getStored<string[]>('biblioteca_favoritos', ['bib-01', 'bib-05']);
    },

    async alternarFavorito(id: string): Promise<string[]> {
      const atual = getStored<string[]>('biblioteca_favoritos', ['bib-01', 'bib-05']);
      const existe = atual.includes(id);
      const novo = existe ? atual.filter(x => x !== id) : [...atual, id];
      setStored('biblioteca_favoritos', novo);
      return novo;
    }
  },

  notificacoes: {
    async listar(): Promise<NotificacaoItem[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.suporte.notificacoes();
          return rows.map((r) => ({
            id: String(r.id_notificacao),
            titulo: String(r.titulo),
            mensagem: String(r.mensagem),
            dataHora: String(r.criado_em || ''),
            lida: Boolean(r.lida),
            tipo: 'conteudo',
          }));
        } catch {
          // Fallback local
        }
      }
      return getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
    },

    async marcarComoLida(id: string): Promise<NotificacaoItem[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.suporte.marcarLida(id);
          return rows.map((r) => ({
            id: String(r.id_notificacao),
            titulo: String(r.titulo),
            mensagem: String(r.mensagem),
            dataHora: String(r.criado_em || ''),
            lida: Boolean(r.lida),
            tipo: 'conteudo',
          }));
        } catch {
          // Fallback local
        }
      }
      const lista = getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
      const atualizada = lista.map(n => (n.id === id ? { ...n, lida: true } : n));
      setStored('notificacoes', atualizada);
      return atualizada;
    },

    async marcarTodasComoLidas(): Promise<NotificacaoItem[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.suporte.marcarTodasLidas();
          return rows.map((r) => ({
            id: String(r.id_notificacao),
            titulo: String(r.titulo),
            mensagem: String(r.mensagem),
            dataHora: String(r.criado_em || ''),
            lida: Boolean(r.lida),
            tipo: 'conteudo',
          }));
        } catch {
          // Fallback local
        }
      }
      const lista = getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
      const atualizada = lista.map(n => ({ ...n, lida: true }));
      setStored('notificacoes', atualizada);
      return atualizada;
    }
  },

  competencias: {
    async listarDoAluno(): Promise<CompetenciaAluno[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.progresso.competencias();
          if (Array.isArray(rows) && rows.length > 0) {
            return rows.map((r) => {
              const pct = Number(r.nivel_percentual || 0);
              return {
                id: String(r.id_competencia),
                nome: String(r.nome),
                area: String(r.categoria || 'Geral'),
                nivel: pct >= 85 ? 'consolidada' : pct >= 50 ? 'proficiente' : 'em_desenvolvimento',
                pontuacaoAtual: pct,
                pontuacaoAnterior: 0,
                etapasRelacionadas: 2,
                etapasConcluidas: pct >= 50 ? 1 : 0,
                recomendacao: 'Continue avançando nas etapas práticas desta trilha.',
                linkPratica: '/trilhas',
              };
            });
          }
        } catch {
          // Fallback local se offline
        }
      }
      return COMPETENCIAS_ALUNO_MOCK;
    },

    async listarPadroesErroTurma(): Promise<PadraoErroTurma[]> {
      return PADROES_ERRO_TURMA_MOCK;
    },

    async listarCompetenciasTurma(): Promise<CompetenciaTurma[]> {
      return COMPETENCIAS_TURMA_MOCK;
    }
  },

  chamados: {
    async listar(): Promise<ChamadoSuporte[]> {
      return getStored<ChamadoSuporte[]>('chamados', CHAMADOS_SUPORTE_MOCK);
    },

    async criar(dados: {
      tipo: ChamadoTipo;
      titulo: string;
      descricao: string;
      autorNome: string;
      autorEmail: string;
      origemConteudo?: { titulo: string; link: string; trecho?: string };
      anexoNome?: string;
    }): Promise<ChamadoSuporte> {
      const lista = getStored<ChamadoSuporte[]>('chamados', CHAMADOS_SUPORTE_MOCK);
      const novo: ChamadoSuporte = {
        id: 'ch-' + Date.now(),
        protocolo: `CH-2026-0${53 + lista.length}`,
        tipo: dados.tipo,
        titulo: dados.titulo,
        descricao: dados.descricao,
        autorNome: dados.autorNome,
        autorEmail: dados.autorEmail,
        status: 'aberto',
        dataAbertura: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
        origemConteudo: dados.origemConteudo,
        anexoNome: dados.anexoNome,
        respostas: []
      };
      const atualizada = [novo, ...lista];
      setStored('chamados', atualizada);
      return novo;
    },

    async responder(
      chamadoId: string,
      mensagem: string,
      novoStatus: ChamadoStatus,
      autorNome: string,
      autorCargo: string
    ): Promise<ChamadoSuporte[]> {
      const lista = getStored<ChamadoSuporte[]>('chamados', CHAMADOS_SUPORTE_MOCK);
      const atualizada = lista.map(c => {
        if (c.id !== chamadoId) return c;
        return {
          ...c,
          status: novoStatus,
          respostas: mensagem.trim()
            ? [
                ...c.respostas,
                {
                  id: 'resp-' + Date.now(),
                  autorNome,
                  autorCargo,
                  dataHora: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
                  mensagem
                }
              ]
            : c.respostas
        };
      });
      setStored('chamados', atualizada);
      return atualizada;
    }
  },

  certificados: {
    async listar(): Promise<Certificado[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.certificados.meus();
          return rows.map((r) => ({
            id: String(r.id_certificado),
            codigoValidacao: String(r.codigo_validacao),
            trilhaId: String(r.trilha_slug || ''),
            trilhaTitulo: String(r.trilha_titulo || ''),
            alunoId: '',
            alunoNome: 'Usuário Autenticado',
            alunoCpfMascarado: '***.***.***-**',
            cargaHoraria: Number(r.carga_horaria_h || 0),
            processoSei: r.processo_sei ? String(r.processo_sei) : 'Não exigido',
            dataEmissao: r.aprovado_em ? String(r.aprovado_em) : undefined,
            status:
              r.status === 'EMITIDO' ? 'emitido'
              : r.status === 'REVOGADO' ? 'anulado'
              : 'aguardando_aprovacao',
            ementa: Array.isArray(r.ementa_snapshot_json) ? (r.ementa_snapshot_json as string[]) : [],
            assinaturaSubsecretario: {
              nome: 'SUTINF / SEMOB-DF',
              cargo: 'Subsecretaria de Tecnologia da Informação',
              orgao: 'SEMOB-DF',
            },
            assinaturaSupervisor: {
              nome: 'Orientação Técnica',
              cargo: 'Supervisor Técnico',
              orgao: 'SUTINF',
            },
          }));
        } catch {
          // Fallback local
        }
      }
      return getStored<Certificado[]>('certificados', [CERTIFICADO_EXEMPLO, CERTIFICADO_AVULSA_EXEMPLO]);
    },

    async obterPorCodigo(codigo: string): Promise<Certificado | null> {
      try {
        const r = await backendServices.certificados.validarPublico(codigo.trim());
        if (r && r.codigo_validacao) {
          return {
            id: String(r.id_certificado),
            codigoValidacao: String(r.codigo_validacao),
            trilhaId: String(r.tenant_slug || ''),
            trilhaTitulo: String(r.trilha_titulo || ''),
            alunoId: '',
            alunoNome: String(r.aluno_nome || ''),
            alunoCpfMascarado: '***.***.***-**',
            cargaHoraria: Number(r.carga_horaria_h || 0),
            processoSei: r.processo_sei ? String(r.processo_sei) : 'Não exigido',
            dataEmissao: r.aprovado_em ? String(r.aprovado_em) : undefined,
            status:
              r.status === 'EMITIDO' ? 'emitido'
              : r.status === 'REVOGADO' ? 'anulado'
              : 'aguardando_aprovacao',
            ementa: Array.isArray(r.ementa_snapshot_json) ? (r.ementa_snapshot_json as string[]) : [],
            assinaturaSubsecretario: {
              nome: String(r.tenant_nome || 'Azimute Dev'),
              cargo: 'Homologação Oficial',
              orgao: String(r.tenant_nome || 'Azimute Dev'),
            },
            assinaturaSupervisor: {
              nome: 'Orientação Técnica',
              cargo: 'Supervisor Técnico',
              orgao: String(r.tenant_nome || 'Azimute Dev'),
            },
          };
        }
      } catch {
        // Fallback local se não encontrado na API ou offline
      }
      const normalizado = codigo.trim().toUpperCase();
      const lista = await api.certificados.listar();
      const encontrado = lista.find(c => c.codigoValidacao.toUpperCase() === normalizado);
      if (encontrado) return encontrado;
      if (normalizado === 'SEMOB-2026-X89J-4712') return CERTIFICADO_EXEMPLO;
      return null;
    }
  },

  supervisor: {
    async listarAlunos(): Promise<AlunoSupervisorView[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.supervisor.alunos();
          if (Array.isArray(rows) && rows.length > 0) {
            return rows.map((r) => {
              const dias = Number(r.dias_inativo || 0);
              const pct = Number(r.percentual_conclusao || 0);
              return {
                id: String(r.id_usuario),
                nome: String(r.nome),
                email: String(r.email),
                area: String(r.area_setor || r.perfil || 'SUTINF'),
                trilhaNome: 'Trilha Oficial SUTINF',
                etapasConcluidas: Math.round((pct / 100) * 8),
                totalEtapas: 8,
                ultimoAcesso: r.ultima_atividade_em ? String(r.ultima_atividade_em) : 'Recente',
                situacao: pct >= 100 ? 'concluido' : dias >= 7 ? 'atencao' : 'em_dia',
                mediaQuiz: 80,
                entregasPendentes: 0,
              };
            });
          }
        } catch {
          // Fallback local
        }
      }
      return getStored<AlunoSupervisorView[]>('alunos_supervisor', ALUNOS_SUPERVISOR_MOCK);
    },

    async obterFilaEntregas(): Promise<ItemFilaEntrega[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.entregas.fila();
          return rows.map((r) => ({
            id: String(r.id_entrega),
            alunoId: String(r.id_usuario),
            alunoNome: String(r.aluno_nome),
            alunoEmail: String(r.aluno_email),
            trilhaId: '',
            trilhaNome: 'Trilha SUTINF',
            etapaId: String(r.id_etapa),
            etapaTitulo: String(r.etapa_titulo || ''),
            tipo: 'entrega_codigo',
            urlRepositorio: String(r.url_repositorio || ''),
            dataSubmissao: String(r.enviado_em || ''),
            tempoEsperaHoras: 1,
            tentativaNumero: 1,
            criteriosAceite: [],
          }));
        } catch {
          // Fallback local
        }
      }
      return getStored<ItemFilaEntrega[]>('fila_entregas', FILA_ENTREGAS_MOCK);
    },

    async obterFilaCertificados(): Promise<ItemFilaCertificado[]> {
      if (tokenStorage.getToken()) {
        try {
          const rows = await backendServices.certificados.fila();
          return rows.map((r) => ({
            id: String(r.id_certificado),
            certificadoId: String(r.id_certificado),
            alunoId: '',
            alunoNome: String(r.aluno_nome || ''),
            alunoEmail: '',
            trilhaId: '',
            trilhaNome: String(r.trilha_titulo || ''),
            processoSei: String(r.processo_sei || ''),
            cargaHoraria: Number(r.carga_horaria_h || 40),
            dataSolicitacao: String(r.criado_em || ''),
            etapasConcluidas: 8,
            totalEtapas: 8,
            todasEtapasAprovadas: true,
          }));
        } catch {
          // Fallback local
        }
      }
      return getStored<ItemFilaCertificado[]>('fila_certificados', FILA_CERTIFICADOS_MOCK);
    },

    async revisarEntrega(itemId: string, decisao: EntregaStatus, comentario: string): Promise<void> {
      let fila = await api.supervisor.obterFilaEntregas();
      fila = fila.filter(item => item.id !== itemId);
      setStored('fila_entregas', fila);

      const todas = getAllTrilhasStored();
      const trilha = todas.find(t => t.id === 'trilha-dev-semob-2026');
      const etapa = trilha?.etapas.find(e => e.id === 'etapa-07');
      if (etapa && etapa.entregaCodigo) {
        etapa.entregaCodigo.status = decisao;
        etapa.entregaCodigo.historicoComentarios.push({
          id: 'com-rev-' + Date.now(),
          autorNome: 'Carlos Silveira',
          autorCargo: 'Supervisor Técnico',
          dataHora: new Date().toLocaleString('pt-BR'),
          statusDecisao: decisao,
          comentario
        });
        if (decisao === 'aprovada' || decisao === 'aprovada_com_ajustes') {
          etapa.status = 'concluida';
          const next = trilha?.etapas.find(e => e.id === 'etapa-08');
          if (next && next.status === 'bloqueada') next.status = 'disponivel';
        } else if (decisao === 'precisa_de_correcao') {
          etapa.status = 'em_andamento';
        }
        saveAllTrilhasStored(todas);
      }
    },

    async homologarCertificado(itemId: string): Promise<Certificado> {
      let fila = await api.supervisor.obterFilaCertificados();
      const item = fila.find(f => f.id === itemId);
      fila = fila.filter(f => f.id !== itemId);
      setStored('fila_certificados', fila);

      const novoCert: Certificado = {
        ...CERTIFICADO_EXEMPLO,
        id: 'cert-' + Date.now(),
        codigoValidacao: `AZM-2026-${Math.random().toString(36).substring(2, 6).toUpperCase()}-9941`,
        alunoNome: item ? item.alunoNome : 'Aluno Concluinte',
        alunoId: item ? item.alunoId : 'aluno-x',
        status: 'emitido',
        dataEmissao: new Date().toLocaleDateString('pt-BR')
      };

      const certs = await api.certificados.listar();
      certs.push(novoCert);
      setStored('certificados', certs);
      return novoCert;
    },

    async anularCertificado(codigo: string, motivo: string): Promise<void> {
      const lista = await api.certificados.listar();
      const cert = lista.find(c => c.codigoValidacao === codigo);
      if (cert) {
        cert.status = 'anulado';
        cert.motivoAnulacao = motivo;
        cert.dataAnulacao = new Date().toLocaleDateString('pt-BR');
        setStored('certificados', lista);
      }
    }
  },

  admin: {
    async listarConteudos(): Promise<ConteudoAdminItem[]> {
      return getStored<ConteudoAdminItem[]>('admin_conteudos', CONTEUDOS_ADMIN_MOCK);
    },

    async salvarBlocosConteudo(
      conteudoId: string,
      novosBlocos: BlocoConteudoItem[],
      resumoMudanca: string,
      publicar: boolean
    ): Promise<ConteudoAdminItem[]> {
      const lista = getStored<ConteudoAdminItem[]>('admin_conteudos', CONTEUDOS_ADMIN_MOCK);
      const atualizada = lista.map(item => {
        if (item.id !== conteudoId) return item;
        const partesVersao = item.versao.replace(/[^0-9.]/g, '').split('.');
        const major = parseInt(partesVersao[0] || '1', 10);
        const minor = parseInt(partesVersao[1] || '0', 10) + 1;
        const novaVersao = `v${major}.${minor}`;
        const hoje = new Date().toLocaleDateString('pt-BR');

        return {
          ...item,
          versao: novaVersao,
          dataRevisao: hoje,
          status: publicar ? ('publicado' as const) : ('rascunho' as const),
          blocos: novosBlocos,
          historicoVersoes: [
            {
              versao: novaVersao,
              data: hoje,
              autor: 'Renata Abreu',
              resumoMudanca: resumoMudanca || 'Edição no construtor visual por blocos.',
              ativa: true
            },
            ...item.historicoVersoes.map(v => ({ ...v, ativa: false }))
          ]
        };
      });
      setStored('admin_conteudos', atualizada);
      return atualizada;
    },

    async reverterVersao(conteudoId: string, versaoAlvo: string): Promise<ConteudoAdminItem[]> {
      const lista = getStored<ConteudoAdminItem[]>('admin_conteudos', CONTEUDOS_ADMIN_MOCK);
      const atualizada = lista.map(item => {
        if (item.id !== conteudoId) return item;
        return {
          ...item,
          versao: versaoAlvo,
          dataRevisao: new Date().toLocaleDateString('pt-BR'),
          historicoVersoes: item.historicoVersoes.map(v => ({
            ...v,
            ativa: v.versao === versaoAlvo
          }))
        };
      });
      setStored('admin_conteudos', atualizada);
      return atualizada;
    },

    async listarBancoPerguntas(): Promise<PerguntaQuiz[]> {
      return getStored<PerguntaQuiz[]>('banco_perguntas', BANCO_PERGUNTAS_MOCK);
    },

    async adicionarPergunta(pergunta: Omit<PerguntaQuiz, 'id'>): Promise<PerguntaQuiz[]> {
      const lista = getStored<PerguntaQuiz[]>('banco_perguntas', BANCO_PERGUNTAS_MOCK);
      const nova: PerguntaQuiz = { ...pergunta, id: 'q-custom-' + Date.now() };
      const atualizada = [nova, ...lista];
      setStored('banco_perguntas', atualizada);
      return atualizada;
    },

    async removerPergunta(id: string): Promise<PerguntaQuiz[]> {
      const lista = getStored<PerguntaQuiz[]>('banco_perguntas', BANCO_PERGUNTAS_MOCK);
      const atualizada = lista.filter(p => p.id !== id);
      setStored('banco_perguntas', atualizada);
      return atualizada;
    },

    async obterConfiguracoes(): Promise<Record<string, BrandConfig>> {
      return BRANDS;
    }
  }
};
