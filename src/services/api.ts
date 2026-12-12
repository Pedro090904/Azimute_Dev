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
    async listar(): Promise<Trilha[]> {
      return getAllTrilhasStored();
    },

    async obterPorId(id: string): Promise<Trilha | null> {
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
    async executar(_desafioId: string, sql: string) {
      const limpo = sql.toLowerCase().replace(/\s+/g, ' ').trim();
      const temJoin = limpo.includes('join viagens_diarias') || limpo.includes('join linhas_onibus');
      const temWhereNorte = limpo.includes('corredor norte');
      const temWhereMinutos = limpo.includes('minutos_atraso >= 12') || limpo.includes('minutos_atraso > 11') || limpo.includes('12');
      const temGroup = limpo.includes('group by');
      const temOrder = limpo.includes('order by') && limpo.includes('desc');

      const criteriosAtendidos = [
        { criterio: 'Faz a junção (JOIN) correta entre linhas_onibus e viagens_diarias', atendido: temJoin },
        { criterio: 'Filtra viagens do "Corredor Norte"', atendido: temWhereNorte },
        { criterio: 'Filtra apenas minutos_atraso >= 12 e status = \'atrasada\'', atendido: temWhereMinutos },
        { criterio: 'Agrupa por codigo_linha e nome_linha', atendido: temGroup },
        { criterio: 'Ordena por maior_atraso em ordem decrescente (DESC)', atendido: temOrder }
      ];

      const todasValidadas = criteriosAtendidos.every(c => c.atendido);

      let linhasRetornadas: Record<string, unknown>[] = [];
      if (todasValidadas) {
        linhasRetornadas = [
          { codigo_linha: '108', nome_linha: 'Terminal Norte / Hospital Geral', viagens_atrasadas: 1, maior_atraso: 22 },
          { codigo_linha: '104', nome_linha: 'Terminal Norte / Praça Cívica', viagens_atrasadas: 2, maior_atraso: 18 },
          { codigo_linha: '305', nome_linha: 'Circular Universitário Expresso', viagens_atrasadas: 1, maior_atraso: 16 }
        ];
      } else if (temJoin && temGroup) {
        linhasRetornadas = [
          { codigo_linha: '104', nome_linha: 'Terminal Norte / Praça Cívica', viagens_atrasadas: 2, maior_atraso: 18 },
          { codigo_linha: '108', nome_linha: 'Terminal Norte / Hospital Geral', viagens_atrasadas: 2, maior_atraso: 22 },
          { codigo_linha: '201', nome_linha: 'Terminal Sul / Centro Histórico', viagens_atrasadas: 1, maior_atraso: 15 },
          { codigo_linha: '305', nome_linha: 'Circular Universitário Expresso', viagens_atrasadas: 1, maior_atraso: 16 }
        ];
      } else {
        linhasRetornadas = [
          { codigo_linha: '104', nome_linha: 'Terminal Norte / Praça Cívica', total: 2 },
          { codigo_linha: '108', nome_linha: 'Terminal Norte / Hospital Geral', total: 2 }
        ];
      }

      const colunas = linhasRetornadas.length > 0 ? Object.keys(linhasRetornadas[0]) : ['codigo_linha', 'nome_linha'];

      return {
        sucesso: true,
        mensagem: todasValidadas
          ? 'Consulta executada com êxito! Todos os critérios operacionais foram atendidos.'
          : 'Consulta executada, porém faltam condições para atingir o resultado esperado pelo CCO.',
        linhasRetornadas,
        colunas,
        tempoExecucaoMs: 14,
        criteriosAtendidos,
        aprovado: todasValidadas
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
      return getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
    },

    async marcarComoLida(id: string): Promise<NotificacaoItem[]> {
      const lista = getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
      const atualizada = lista.map(n => (n.id === id ? { ...n, lida: true } : n));
      setStored('notificacoes', atualizada);
      return atualizada;
    },

    async marcarTodasComoLidas(): Promise<NotificacaoItem[]> {
      const lista = getStored<NotificacaoItem[]>('notificacoes', NOTIFICACOES_MOCK);
      const atualizada = lista.map(n => ({ ...n, lida: true }));
      setStored('notificacoes', atualizada);
      return atualizada;
    }
  },

  competencias: {
    async listarDoAluno(): Promise<CompetenciaAluno[]> {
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
      return getStored<Certificado[]>('certificados', [CERTIFICADO_EXEMPLO, CERTIFICADO_AVULSA_EXEMPLO]);
    },

    async obterPorCodigo(codigo: string): Promise<Certificado | null> {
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
      return getStored<AlunoSupervisorView[]>('alunos_supervisor', ALUNOS_SUPERVISOR_MOCK);
    },

    async obterFilaEntregas(): Promise<ItemFilaEntrega[]> {
      return getStored<ItemFilaEntrega[]>('fila_entregas', FILA_ENTREGAS_MOCK);
    },

    async obterFilaCertificados(): Promise<ItemFilaCertificado[]> {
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
