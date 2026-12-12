import {
  Trilha,
  ConteudoBiblioteca,
  AlunoSupervisorView,
  ItemFilaEntrega,
  ItemFilaCertificado,
  Certificado,
  GlossarioItem,
  BrandConfig,
  NotificacaoItem,
  CompetenciaAluno,
  PadraoErroTurma,
  CompetenciaTurma,
  ChamadoSuporte,
  ConteudoAdminItem,
  PerguntaQuiz
} from '../types';

export const BRANDS: Record<string, BrandConfig> = {
  azimute: {
    id: 'azimute',
    nomeCompleto: 'Azimute Dev — Plataforma de Trilhas e Conteúdos',
    sigla: 'Azimute',
    subtitulo: 'Guia de conteúdos, ambiente prático de engenharia e biblioteca técnica permanente',
    corPrimariaHex: '#047857',
    corAcentoHex: '#0369a1',
    suporteEmail: 'suporte@azimute.dev.br',
    termoUsoResumo: 'Ambiente oficial Azimute Dev para formação técnica acelerada, trilhas práticas e biblioteca corporativa.',
    ssoLabel: 'Entrar com Conta Institucional Azimute / SEMOB'
  },
  semob: {
    id: 'semob',
    nomeCompleto: 'Secretaria Municipal de Mobilidade Urbana',
    sigla: 'SEMOB',
    subtitulo: 'Plataforma Institucional de Formação e Biblioteca Técnica',
    corPrimariaHex: '#1d4ed8',
    corAcentoHex: '#b45309',
    suporteEmail: 'ti.suporte@semob.gov.br',
    termoUsoResumo: 'Ambiente oficial para formação de estagiários e documentação operacional da SEMOB.',
    ssoLabel: 'Entrar com Login Único SEMOB (SSO)'
  },
  novagov: {
    id: 'novagov',
    nomeCompleto: 'NovaGov Instituto Tecnológico Público',
    sigla: 'NovaGov',
    subtitulo: 'Ambiente Integrado de Ensino Técnico e Inovação Governamental',
    corPrimariaHex: '#4338ca',
    corAcentoHex: '#c2410c',
    suporteEmail: 'suporte@novagov.org.br',
    termoUsoResumo: 'Capacitação e trilhas padronizadas para órgãos públicos federais e estaduais.',
    ssoLabel: 'Entrar com Credencial Gov.br / NovaGov'
  }
};

export const GLOSSARIO_TERMOS: GlossarioItem[] = [
  {
    termo: 'SEI',
    significado: 'Sistema Eletrônico de Informações. Plataforma padrão do governo para tramitação oficial de processos administrativos e certificações.',
    categoria: 'Institucional'
  },
  {
    termo: 'SIT',
    significado: 'Sistema Integrado de Transporte. Ecossistema central que orquestra bilhetagem, telemetria de frotas e escalas operacionais.',
    categoria: 'Institucional'
  },
  {
    termo: 'POP',
    significado: 'Procedimento Operacional Padrão. Manual com o passo a passo exato para executar tarefas técnicas ou administrativas com segurança.',
    categoria: 'Processos'
  },
  {
    termo: 'NestJS',
    significado: 'Framework progressivo Node.js com TypeScript e arquitetura modular padrão MVC/Clean Architecture, utilizado nas APIs internas.',
    categoria: 'Desenvolvimento'
  },
  {
    termo: 'PostgreSQL',
    significado: 'Sistema gerenciador de banco de dados relacional robusto e de código aberto, adotado como fonte primária de verdade dos dados.',
    categoria: 'Desenvolvimento'
  },
  {
    termo: 'GitLab CI',
    significado: 'Ferramenta de Integração Contínua que executa testes automáticos e validações de segurança a cada push de código nos repositórios.',
    categoria: 'Desenvolvimento'
  },
  {
    termo: 'White-Label',
    significado: 'Software construído para que diferentes órgãos ou empresas usem sua própria marca, cores e logotipo sem alterar o código-fonte.',
    categoria: 'Desenvolvimento'
  },
  {
    termo: 'LGPD',
    significado: 'Lei Geral de Proteção de Dados (Lei nº 13.709/2018), que garante transparência, portabilidade e direito de exclusão dos dados pessoais.',
    categoria: 'Institucional'
  }
];

export const TRILHA_DESENVOLVEDOR_SEMOB: Trilha = {
  id: 'trilha-dev-semob-2026',
  titulo: 'Formação Desenvolvedor Júnior Azimute / SEMOB',
  sigla: 'DEV-AZM',
  descricao: 'Trilha obrigatória de integração e nivelamento técnico para novos estagiários e desenvolvedores júniores. Do zero à produção nos sistemas institucionais.',
  publicoAlvo: 'Estagiários de Engenharia/TI e Desenvolvedores Júniores',
  cargaHorariaHoras: 120,
  area: 'desenvolvimento',
  tipoTrilha: 'obrigatoria',
  obrigatoria: true,
  inscrito: true,
  status: 'em_andamento',
  fase: 'MVP',
  dataInicio: '01/10/2026',
  dataConclusaoEstimada: '15/12/2026',
  etapas: [
    {
      id: 'etapa-01',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 1,
      titulo: 'Cultura, Diretrizes e Arquitetura dos Sistemas',
      descricaoCurta: 'Visão geral da infraestrutura tecnológica, microsserviços do SIT e boas práticas de engenharia.',
      tipo: 'manual',
      obrigatoria: true,
      tempoEstimadoMinutos: 35,
      status: 'concluida',
      versao: 'v2.2',
      dataUltimaRevisao: '05/12/2026',
      atualizadaRecentemente: true,
      notaAtualizacao: 'Atualizamos a tabela de serviços críticos com o novo módulo de telemetria em tempo real. Seu progresso foi preservado, mas vale revisar a seção 3.',
      blocosManual: [
        {
          id: 'b-1',
          tipo: 'texto',
          titulo: 'Bem-vindo à Engenharia de Software',
          conteudo: 'Nossa plataforma atende operações críticas que impactam mais de 1,2 milhão de pessoas diariamente. Como desenvolvedor, seu código tem impacto direto na pontualidade dos serviços, na estabilidade das integrações e na transparência pública dos dados.'
        },
        {
          id: 'b-2',
          tipo: 'destaque',
          tipoDestaque: 'info',
          titulo: 'A Regra de Ouro da Confiabilidade',
          conteudo: 'Todos os microsserviços operam em regime 24/7. Erros em APIs de bilhetagem ou rastreamento causam filas nos terminais. Nunca suba código para a branch principal sem cobertura de testes e homologação prévia.'
        },
        {
          id: 'b-3',
          tipo: 'cenario',
          titulo: 'Cenário Real: O Ponto de Integração do Corredor Central',
          conteudo: 'Às 07:30 da manhã, o terminal Central recebe 3.400 requisições por segundo consultando a previsão de chegada de veículos. As APIs usam cache em memória com invalidação orientada a eventos para manter a latência abaixo de 45 milissegundos.'
        },
        {
          id: 'b-4',
          tipo: 'tabela',
          titulo: 'Mapeamento dos Principais Serviços do SIT',
          dadosTabela: {
            cabecalhos: ['Serviço', 'Tecnologia Principal', 'Função Central', 'Nível Crítico'],
            linhas: [
              ['sit-bilhetagem', 'NestJS / PostgreSQL', 'Processa validação de cartões e gratuidades', 'Crítico (SLA 99.9%)'],
              ['sit-telemetria', 'Go / TimescaleDB', 'Ingere coordenadas GPS de 1.800 veículos a cada 15s', 'Crítico (SLA 99.5%)'],
              ['sit-portal-cidadao', 'React / Tailwind', 'Página pública de itinerários e linhas municipais', 'Normal (SLA 99.0%)'],
              ['sit-relatorios-sei', 'Node.js / Worker', 'Gera demonstrativos oficiais de subsídio e processos', 'Normal (SLA 99.0%)']
            ]
          }
        },
        {
          id: 'b-5',
          tipo: 'cartao_comando',
          titulo: 'Acesso ao Repositório Interno',
          comando: 'ssh -T git@gitlab.semob.gov.br',
          explicacao: 'Use sua chave SSH institucional cadastrada no primeiro dia para autenticar sem digitar senha repetidamente.'
        },
        {
          id: 'b-video-1',
          tipo: 'video_externo',
          titulo: 'Vídeo Complementar: Arquitetura em Camadas na Prática [FASE 2]',
          videoExterno: {
            url: 'https://www.youtube.com/watch?v=arquitetura-azimute-sit',
            provedor: 'YouTube',
            duracaoMinutos: 8,
            perguntaCompreensao: 'Por que utilizamos cache em memória antes de consultar o banco principal nos horários de pico?',
            palavrasChaveMinimas: ['latencia', 'pico', 'desempenho', 'carga', 'requisicoes', 'banco', 'rapido', 'cache'],
            transcricaoResumo: 'Neste vídeo de 8 minutos, apresentamos como o fluxo entre validador de catraca, API NestJS, cache Redis e PostgreSQL protege o banco principal contra picos de 3.400 req/s às 07h30.'
          }
        }
      ]
    },
    {
      id: 'etapa-02',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 2,
      titulo: 'Git e Fluxo de Ramificação no GitLab Institucional',
      descricaoCurta: 'Padrão de commits, criação de merge requests e fluxo de aprovação de código com revisores.',
      tipo: 'manual',
      obrigatoria: true,
      tempoEstimadoMinutos: 40,
      status: 'concluida',
      versao: 'v3.0',
      dataUltimaRevisao: '14/10/2026',
      blocosManual: [
        {
          id: 'b-6',
          tipo: 'texto',
          titulo: 'O Padrão Git',
          conteudo: 'Trabalhamos com o modelo Trunk-Based simplificado. Ninguém faz commit direto na branch main. Cada melhoria ou correção parte de um issue oficial do GitLab ou chamado interno.'
        },
        {
          id: 'b-7',
          tipo: 'cartao_comando',
          titulo: 'Criando sua ramificação de trabalho',
          comando: 'git checkout -b feature/SIT-482-consulta-itinerario-terminal',
          explicacao: 'Sempre prefixe sua ramificação com o tipo (feature/, bugfix/, hotfix/) seguido pelo identificador do chamado.'
        },
        {
          id: 'b-8',
          tipo: 'destaque',
          tipoDestaque: 'dica',
          titulo: 'Convenção de Mensagens de Commit',
          conteudo: 'Escreva commits no padrão Conventional Commits em português: feat(api): adiciona rota de contagem de passageiros por linha ou fix(sql): corrige indice de busca por placa.'
        }
      ]
    },
    {
      id: 'etapa-03',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 3,
      titulo: 'PostgreSQL & Modelagem de Dados de Transporte',
      descricaoCurta: 'Entenda os esquemas das tabelas de linhas de ônibus, viagens diárias, paradas e indicadores operacionais.',
      tipo: 'manual',
      obrigatoria: true,
      tempoEstimadoMinutos: 45,
      status: 'concluida',
      versao: 'v1.4',
      dataUltimaRevisao: '15/10/2026',
      blocosManual: [
        {
          id: 'b-9',
          tipo: 'texto',
          titulo: 'Estrutura Relacional da Frota e Viagens',
          conteudo: 'Os dados operacionais de transporte estão organizados em esquemas bem definidos. A tabela linhas_onibus armazena os itinerários e tarifas; a tabela viagens_diarias registra cada percurso realizado pelos ônibus com horários planejados e reais.'
        },
        {
          id: 'b-10',
          tipo: 'codigo',
          titulo: 'Consulta de Exemplo: Atraso Médio por Linha',
          linguagem: 'sql',
          codigo: `-- Média de atraso em minutos por linha de ônibus no horário de pico
SELECT 
  l.codigo_linha,
  l.nome_linha,
  ROUND(AVG(v.minutos_atraso), 1) AS media_atraso_minutos,
  COUNT(v.id) AS total_viagens
FROM linhas_onibus l
JOIN viagens_diarias v ON v.linha_id = l.id
WHERE v.data_viagem = CURRENT_DATE
GROUP BY l.codigo_linha, l.nome_linha
HAVING AVG(v.minutos_atraso) > 5.0
ORDER BY media_atraso_minutos DESC;`
        }
      ]
    },
    {
      id: 'etapa-04',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 4,
      titulo: 'Desafio Prático SQL: Atrasos Críticos no Corredor Norte',
      descricaoCurta: 'Escreva uma consulta SQL para extrair linhas com atraso superior a 12 minutos para o painel de operações.',
      tipo: 'desafio_sql',
      obrigatoria: true,
      tempoEstimadoMinutos: 50,
      status: 'em_andamento',
      versao: 'v2.0',
      dataUltimaRevisao: '16/10/2026',
      desafioSQL: {
        id: 'desafio-sql-01',
        titulo: 'Relatório de Viagens com Atraso Crítico',
        contextoOrganizacional: 'O Centro de Controle Operacional (CCO) precisa identificar quais linhas do "Corredor Norte" tiveram viagens com atraso maior ou igual a 12 minutos na data de hoje, para acionar a empresa concessionária.',
        enunciado: 'Escreva uma consulta SQL que retorne o código da linha (codigo_linha), o nome da linha (nome_linha), a quantidade de viagens em atraso (viagens_atrasadas) e o maior atraso registrado em minutos (maior_atraso). Filtre apenas viagens do Corredor Norte com status "atrasada" e atraso >= 12 minutos. Ordene pelo maior_atraso decrescente.',
        tabelas: [
          {
            nome: 'linhas_onibus',
            descricao: 'Catálogo oficial de linhas do transporte coletivo municipal.',
            colunas: [
              { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador único da linha', chavePrimaria: true },
              { nome: 'codigo_linha', tipo: 'VARCHAR(10)', descricao: 'Código exibido no letreiro (ex: 104, 302, 510)' },
              { nome: 'nome_linha', tipo: 'VARCHAR(100)', descricao: 'Nome e destino da linha' },
              { nome: 'corredor', tipo: 'VARCHAR(50)', descricao: 'Corredor viário (ex: Corredor Norte, Sul, Leste)' },
              { nome: 'tarifa_vigente', tipo: 'NUMERIC(4,2)', descricao: 'Valor atual da tarifa' }
            ],
            linhasExemplo: [
              { id: 1, codigo_linha: '104', nome_linha: 'Terminal Norte / Praça Cívica', corredor: 'Corredor Norte', tarifa_vigente: 4.80 },
              { id: 2, codigo_linha: '108', nome_linha: 'Terminal Norte / Hospital Geral', corredor: 'Corredor Norte', tarifa_vigente: 4.80 },
              { id: 3, codigo_linha: '201', nome_linha: 'Terminal Sul / Centro Histórico', corredor: 'Corredor Sul', tarifa_vigente: 4.80 },
              { id: 4, codigo_linha: '305', nome_linha: 'Circular Universitário Expresso', corredor: 'Corredor Norte', tarifa_vigente: 4.80 }
            ]
          },
          {
            nome: 'viagens_diarias',
            descricao: 'Registro das viagens monitoradas pelo CCO via GPS embarcado.',
            colunas: [
              { nome: 'id', tipo: 'INTEGER', descricao: 'Identificador da viagem', chavePrimaria: true },
              { nome: 'linha_id', tipo: 'INTEGER', descricao: 'Chave estrangeira apontando para linhas_onibus', chaveEstrangeira: 'linhas_onibus.id' },
              { nome: 'prefixo_veiculo', tipo: 'VARCHAR(10)', descricao: 'Prefixo do ônibus (ex: 20412)' },
              { nome: 'horario_previsto', tipo: 'TIME', descricao: 'Horário agendado para início' },
              { nome: 'minutos_atraso', tipo: 'INTEGER', descricao: 'Atraso apurado em minutos' },
              { nome: 'status', tipo: 'VARCHAR(20)', descricao: 'no_horario, toleravel ou atrasada' }
            ],
            linhasExemplo: [
              { id: 101, linha_id: 1, prefixo_veiculo: '20412', horario_previsto: '07:15', minutos_atraso: 18, status: 'atrasada' },
              { id: 102, linha_id: 1, prefixo_veiculo: '20414', horario_previsto: '07:45', minutos_atraso: 14, status: 'atrasada' },
              { id: 103, linha_id: 2, prefixo_veiculo: '10805', horario_previsto: '08:00', minutos_atraso: 22, status: 'atrasada' },
              { id: 104, linha_id: 2, prefixo_veiculo: '10806', horario_previsto: '08:30', minutos_atraso: 6, status: 'toleravel' },
              { id: 105, linha_id: 3, prefixo_veiculo: '30201', horario_previsto: '07:30', minutos_atraso: 15, status: 'atrasada' },
              { id: 106, linha_id: 4, prefixo_veiculo: '40510', horario_previsto: '07:50', minutos_atraso: 16, status: 'atrasada' }
            ]
          }
        ],
        consultaInicial: `SELECT 
  l.codigo_linha,
  l.nome_linha,
  COUNT(v.id) AS viagens_atrasadas,
  MAX(v.minutos_atraso) AS maior_atraso
FROM linhas_onibus l
JOIN viagens_diarias v ON v.linha_id = l.id
-- Complete os filtros pedidos no enunciado
GROUP BY l.codigo_linha, l.nome_linha;`,
        consultaEsperada: `SELECT 
  l.codigo_linha,
  l.nome_linha,
  COUNT(v.id) AS viagens_atrasadas,
  MAX(v.minutos_atraso) AS maior_atraso
FROM linhas_onibus l
JOIN viagens_diarias v ON v.linha_id = l.id
WHERE v.minutos_atraso >= 12
  AND v.status = 'atrasada'
  AND l.corredor = 'Corredor Norte'
GROUP BY l.codigo_linha, l.nome_linha
ORDER BY maior_atraso DESC;`,
        criteriosSucesso: [
          'Faz a junção (JOIN) correta entre linhas_onibus e viagens_diarias',
          'Filtra viagens do "Corredor Norte"',
          'Filtra apenas minutos_atraso >= 12 e status = \'atrasada\'',
          'Agrupa por codigo_linha e nome_linha',
          'Ordena por maior_atraso em ordem decrescente (DESC)'
        ],
        dicas: [
          'Dica 1: Utilize JOIN viagens_diarias v ON v.linha_id = l.id para conectar as tabelas pelo identificador da linha.',
          'Dica 2: Na cláusula WHERE, adicione as três condições com AND: l.corredor = \'Corredor Norte\' AND v.minutos_atraso >= 12 AND v.status = \'atrasada\'.',
          'Dica 3: Ao final, utilize ORDER BY maior_atraso DESC para que a linha com o maior atraso apareça primeiro.'
        ],
        resultadoEsperado: [
          { codigo_linha: '108', nome_linha: 'Terminal Norte / Hospital Geral', viagens_atrasadas: 1, maior_atraso: 22 },
          { codigo_linha: '104', nome_linha: 'Terminal Norte / Praça Cívica', viagens_atrasadas: 2, maior_atraso: 18 },
          { codigo_linha: '305', nome_linha: 'Circular Universitário Expresso', viagens_atrasadas: 1, maior_atraso: 16 }
        ]
      }
    },
    {
      id: 'etapa-05',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 5,
      titulo: 'Quiz de Avaliação: Banco de Dados e Modelagem',
      descricaoCurta: 'Teste seus conhecimentos sobre integridade referencial, consultas com agregação e índices.',
      tipo: 'quiz',
      obrigatoria: true,
      tempoEstimadoMinutos: 25,
      status: 'disponivel',
      versao: 'v1.2',
      dataUltimaRevisao: '17/10/2026',
      quiz: {
        id: 'quiz-01',
        titulo: 'Avaliação de Banco de Dados Relacional',
        instrucoes: 'Responda com atenção. Cada alternativa possui explicação técnica detalhada após a confirmação. Nota mínima para aprovação: 70%. Tentativas ilimitadas.',
        notaMinima: 70,
        perguntas: [
          {
            id: 'q-1',
            enunciado: 'Por que a tabela de telemetria de GPS utiliza chave estrangeira referenciando o identificador do veículo (veiculo_id) com restrição referencial?',
            conceitoChave: 'Integridade Referencial',
            trilhaRelacionada: 'DEV-AZM',
            alternativas: [
              {
                id: 'alt-1a',
                texto: 'Apenas para permitir que o banco execute consultas sem necessidade de cláusulas WHERE.',
                explicacao: 'Incorreto. A cláusula WHERE continua necessária para filtrar registros; a chave estrangeira trata de integridade e relacionamento.'
              },
              {
                id: 'alt-1b',
                texto: 'Para garantir que nenhuma coordenada geográfica seja atribuída a um ônibus inexistente ou excluído no cadastro do SIT.',
                explicacao: 'Correto! A chave estrangeira com integridade referencial impede coordenadas órfãs e inconsistência cadastral.'
              },
              {
                id: 'alt-1c',
                texto: 'Para criptografar as coordenadas geográficas contra vazamento externo de dados conforme a LGPD.',
                explicacao: 'Incorreto. Criptografia é implementada por funções criptográficas ou na camada de repouso (TDE), não por chaves estrangeiras.'
              },
              {
                id: 'alt-1d',
                texto: 'Para duplicar os dados automaticamente em caso de falha do servidor da nuvem.',
                explicacao: 'Incorreto. A redundância é gerenciada pela infraestrutura de cluster (WAL replication), não pela definição de chaves.'
              }
            ],
            alternativaCorretaId: 'alt-1b'
          },
          {
            id: 'q-2',
            enunciado: 'Qual a diferença fundamental entre as cláusulas WHERE e HAVING em uma consulta SQL com agregações (como SUM, COUNT ou AVG)?',
            conceitoChave: 'Filtragem vs Agregação',
            trilhaRelacionada: 'DEV-AZM',
            alternativas: [
              {
                id: 'alt-2a',
                texto: 'WHERE filtra linhas individuais antes do agrupamento; HAVING filtra grupos após o cálculo das funções agregadas.',
                explicacao: 'Correto! Condições sobre campos pontuais ficam no WHERE, enquanto condições sobre o resultado de agregados ficam no HAVING.'
              },
              {
                id: 'alt-2b',
                texto: 'Não há diferença técnica, HAVING é apenas uma sintaxe alternativa criada para bancos de dados antigos.',
                explicacao: 'Incorreto. Ambas existem no padrão ANSI SQL e cumprem etapas diferentes no plano de execução.'
              },
              {
                id: 'alt-2c',
                texto: 'WHERE só pode ser utilizado com números, enquanto HAVING só pode ser utilizado com textos e datas.',
                explicacao: 'Incorreto. Ambos os filtros operam com qualquer tipo primitivo compatível do PostgreSQL.'
              },
              {
                id: 'alt-2d',
                texto: 'HAVING ordena o resultado final, enquanto WHERE apenas seleciona colunas.',
                explicacao: 'Incorreto. Quem ordena o resultado é a cláusula ORDER BY.'
              }
            ],
            alternativaCorretaId: 'alt-2a'
          },
          {
            id: 'q-3',
            enunciado: 'Em um sistema com alto volume de leituras nos horários de pico, qual a função de um índice B-Tree na coluna data_viagem da tabela viagens_diarias?',
            conceitoChave: 'Indexação e Performance',
            trilhaRelacionada: 'DEV-AZM',
            alternativas: [
              {
                id: 'alt-3a',
                texto: 'Acelerar drasticamente as buscas por intervalo de datas, reduzindo o tempo de varredura sequencial (Sequential Scan) da tabela inteira.',
                explicacao: 'Correto! Sem índice, o banco precisaria ler milhões de linhas disco a disco. Com o índice B-Tree, o custo cai para O(log N).'
              },
              {
                id: 'alt-3b',
                texto: 'Garantir que não possam existir duas viagens na mesma data em hipótese alguma.',
                explicacao: 'Incorreto. Isso seria atribuição de uma restrição de unicidade (UNIQUE CONSTRAINT).'
              },
              {
                id: 'alt-3c',
                texto: 'Compactar o tamanho do banco de dados eliminando backups antigos automaticamente.',
                explicacao: 'Incorreto. Índices consomem espaço adicional em disco para manter a estrutura ordenada de busca.'
              },
              {
                id: 'alt-3d',
                texto: 'Substituir a necessidade de utilizar o framework NestJS na camada de aplicação.',
                explicacao: 'Incorreto. O índice é um recurso interno do banco de dados e não substitui camadas de back-end.'
              }
            ],
            alternativaCorretaId: 'alt-3a'
          }
        ]
      }
    },
    {
      id: 'etapa-06',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 6,
      titulo: 'Desenvolvimento Back-end com NestJS e Clean Architecture',
      descricaoCurta: 'Padrão de controllers, services, injeção de dependência e DTOs com validação no NestJS.',
      tipo: 'manual',
      obrigatoria: true,
      tempoEstimadoMinutos: 45,
      status: 'disponivel',
      versao: 'v1.1',
      dataUltimaRevisao: '18/10/2026',
      blocosManual: [
        {
          id: 'b-11',
          tipo: 'texto',
          titulo: 'Arquitetura Modular das APIs',
          conteudo: 'Adotamos NestJS por sua estrutura opinativa que evita código acoplado. Todo módulo expõe Controller (camada HTTP), Service (regras de negócio) e Repository (acesso ao banco).'
        },
        {
          id: 'b-12',
          tipo: 'codigo',
          titulo: 'Exemplo de Controller com Decorators e DTO',
          linguagem: 'typescript',
          codigo: `@Controller('linhas')
export class LinhasController {
  constructor(private readonly linhasService: LinhasService) {}

  @Get(':codigo/itinerario')
  async obterItinerario(@Param('codigo') codigo: string): Promise<ItinerarioDTO> {
    return this.linhasService.buscarPorCodigo(codigo);
  }
}`
        }
      ]
    },
    {
      id: 'etapa-07',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 7,
      titulo: 'Entrega de Código GitLab: Microsserviço de Consulta de Linhas',
      descricaoCurta: 'Implementação de endpoint REST com NestJS e PostgreSQL. Envie o link do seu Merge Request para validação do supervisor.',
      tipo: 'entrega_codigo',
      obrigatoria: true,
      tempoEstimadoMinutos: 90,
      status: 'disponivel',
      versao: 'v2.0',
      dataUltimaRevisao: '18/10/2026',
      entregaCodigo: {
        id: 'entrega-01',
        titulo: 'Endpoint de Consulta de Linhas e Atrasos',
        descricao: 'Você deve implementar o endpoint GET /api/v1/linhas/atrasos-corredor no repositório fornecido no modelo. O endpoint deve retornar os dados filtrados com testes unitários em Jest cobrindo 80% do Service.',
        criteriosAceite: [
          'Repositório no GitLab institucional com ramificação feature/SIT-atrasos devidamente atualizada.',
          'Pipeline do GitLab CI executando com sucesso (testes unitários verdes).',
          'README.md com instruções claras de execução com Docker Compose.',
          'Código em TypeScript sem uso de any explícito e com tipagem estrita.',
          'Validação dos parâmetros com DTOs e class-validator.'
        ],
        repositorioExemploUrl: 'https://gitlab.semob.gov.br/dev-estagio/sit-linhas-api',
        urlRepositorioEnviada: 'https://gitlab.semob.gov.br/estagiarios/lucas-mendes/sit-linhas-api',
        status: 'em_revisao',
        dataEnvio: '09/12/2026 14:32',
        historicoComentarios: [
          {
            id: 'com-1',
            autorNome: 'Carlos Silveira',
            autorCargo: 'Supervisor Técnico',
            dataHora: '09/12/2026 16:15',
            statusDecisao: 'precisa_de_correcao',
            comentario: 'Lucas, bom trabalho na estrutura do Controller! Faltou incluir o teste unitário para o caso em que o corredor não é encontrado (lançando NotFoundException). Ajuste o teste e reenvie.'
          },
          {
            id: 'com-2',
            autorNome: 'Lucas Mendes',
            autorCargo: 'Estagiário de Desenvolvimento',
            dataHora: '10/12/2026 09:40',
            statusDecisao: 'enviada',
            comentario: 'Ajustado! Adicionei o teste de NotFoundException no arquivo linhas.service.spec.ts e a cobertura do Jest subiu para 86%. Pipeline já passou.'
          }
        ]
      }
    },
    {
      id: 'etapa-08',
      trilhaId: 'trilha-dev-semob-2026',
      ordem: 8,
      titulo: 'Projeto Integrador: Painel de Monitoramento de Frotas',
      descricaoCurta: 'Integração completa front-end React com a API NestJS e exibição no painel de controle operacional.',
      tipo: 'projeto',
      obrigatoria: true,
      tempoEstimadoMinutos: 120,
      status: 'bloqueada',
      versao: 'v1.0',
      dataUltimaRevisao: '19/10/2026',
      entregaCodigo: {
        id: 'entrega-02',
        titulo: 'Dashboard Operacional com Atualização em Tempo Real',
        descricao: 'Construa a tela de acompanhamento com lista de veículos por corredor, indicador visual de atraso e filtros acessíveis por teclado e mobile.',
        criteriosAceite: [
          'Design responsivo funcionando perfeitamente em telas de 360px até 1440px.',
          'Contraste conforme WCAG 2.1 AA em todos os estados de componentes.',
          'Integração com o backend via camada de serviço tipada.',
          'Tratamento completo de estados de carregamento (Skeleton), erro e vazio.'
        ],
        status: 'rascunho',
        historicoComentarios: []
      }
    }
  ]
};

// --- FASE 2: TRILHA DE SECRETARIA COMPLETA ---
export const TRILHA_SECRETARIA_FASE2: Trilha = {
  id: 'trilha-sec-2026',
  titulo: 'Rotinas Administrativas, Processos SEI e POPs de Secretaria',
  sigla: 'SEC-SEI',
  descricao: 'Trilha oficial da Fase 2 para servidores, assessores e equipes administrativas: autuação de processos no SEI, gestão de agendas de vistorias, normas institucionais e protocolos de ouvidoria.',
  publicoAlvo: 'Servidores públicos, assessores administrativos e estagiários de gestão',
  cargaHorariaHoras: 48,
  area: 'secretaria',
  tipoTrilha: 'obrigatoria',
  obrigatoria: true,
  inscrito: true,
  status: 'em_andamento',
  fase: 'FASE 2',
  dataInicio: '01/12/2026',
  dataConclusaoEstimada: '30/01/2027',
  etapas: [
    {
      id: 'sec-etapa-01',
      trilhaId: 'trilha-sec-2026',
      ordem: 1,
      titulo: 'Autuação e Tramitação de Processos no SEI',
      descricaoCurta: 'Como abrir processos oficiais, escolher níveis de acesso (público, restrito ou sigiloso) e montar blocos de assinatura.',
      tipo: 'manual',
      obrigatoria: true,
      tempoEstimadoMinutos: 30,
      status: 'concluida',
      versao: 'v1.0',
      dataUltimaRevisao: '02/12/2026',
      blocosManual: [
        {
          id: 'sec-b1',
          tipo: 'texto',
          titulo: 'Princípios da Tramitação Eletrônica',
          conteudo: 'Todo ato administrativo formal deve nascer no SEI com classificação documental adequada. A escolha correta do tipo de processo garante o cumprimento dos prazos legais e facilita auditorias.'
        },
        {
          id: 'sec-b2',
          tipo: 'tabela',
          titulo: 'Níveis de Acesso no SEI e Quando Usar',
          dadosTabela: {
            cabecalhos: ['Nível de Acesso', 'Base Legal', 'Exemplo Prático'],
            linhas: [
              ['Público', 'Lei de Acesso à Informação (LAI)', 'Editais, portarias e certificados homologados'],
              ['Restrito', 'LGPD — Dados Pessoais', 'Processos com CPF, endereço ou laudos de servidores'],
              ['Sigiloso', 'Decreto de Classificação', 'Sindicâncias em curso sob reserva legal']
            ]
          }
        },
        {
          id: 'sec-b3',
          tipo: 'destaque',
          tipoDestaque: 'atencao',
          titulo: 'Conferência Antes do Envio de Bloco',
          conteudo: 'Sempre verifique a numeração do processo e os destinatários antes de disponibilizar o bloco de assinaturas para o subsecretário.'
        }
      ]
    },
    {
      id: 'sec-etapa-02',
      trilhaId: 'trilha-sec-2026',
      ordem: 2,
      titulo: 'Vídeo Prático: Fluxo de Agendas e Vistorias Técnicas',
      descricaoCurta: 'Assista à demonstração do protocolo de agendamento e responda à verificação de compreensão.',
      tipo: 'video',
      obrigatoria: true,
      tempoEstimadoMinutos: 20,
      status: 'em_andamento',
      versao: 'v1.0',
      dataUltimaRevisao: '03/12/2026',
      blocosManual: [
        {
          id: 'sec-vid-1',
          tipo: 'video_externo',
          titulo: 'Protocolo de Agendamento de Vistorias e Emissão de Guias',
          videoExterno: {
            url: 'https://www.youtube.com/watch?v=sei-agendas-vistorias-pop',
            provedor: 'YouTube',
            duracaoMinutos: 11,
            perguntaCompreensao: 'Qual documento obrigatório deve ser anexado ao processo SEI antes de confirmar o agendamento da vistoria?',
            palavrasChaveMinimas: ['requerimento', 'guia', 'protocolo', 'comprovante', 'anexo', 'formulario', 'termo'],
            transcricaoResumo: 'O vídeo detalha o fluxo de atendimento ao permissionário: conferência do requerimento padrão assinado, anexação do comprovante no SEI e reserva de janela na agenda oficial da diretoria.'
          }
        }
      ]
    },
    {
      id: 'sec-etapa-03',
      trilhaId: 'trilha-sec-2026',
      ordem: 3,
      titulo: 'Quiz: Normas Administrativas e Ouvidoria',
      descricaoCurta: 'Avaliação sobre prazos de resposta ao cidadão, sigilo LGPD e tramitação de POPs.',
      tipo: 'quiz',
      obrigatoria: true,
      tempoEstimadoMinutos: 15,
      status: 'disponivel',
      versao: 'v1.0',
      dataUltimaRevisao: '04/12/2026',
      quiz: {
        id: 'quiz-sec-01',
        titulo: 'Avaliação de Processos SEI e Normativas',
        instrucoes: 'Nota mínima: 70%. Cada alternativa traz a justificativa normativa após confirmação.',
        notaMinima: 70,
        perguntas: [
          {
            id: 'qs-1',
            enunciado: 'Ao autuar um processo que contém CPF, telefone pessoal e comprovante de residência de um estagiário, qual nível de acesso deve ser aplicado no SEI?',
            conceitoChave: 'LGPD e Sigilo Documental',
            trilhaRelacionada: 'SEC-SEI',
            alternativas: [
              {
                id: 'qs-1a',
                texto: 'Público, pois todo documento de órgão público deve ficar irrestrito.',
                explicacao: 'Incorreto. A publicidade é a regra geral, mas dados pessoais sensíveis exigem restrição de acesso conforme a LGPD.'
              },
              {
                id: 'qs-1b',
                texto: 'Restrito com hipótese legal de proteção de dados pessoais (LGPD).',
                explicacao: 'Correto! O nível Restrito protege os dados pessoais mantendo a rastreabilidade interna do processo.'
              },
              {
                id: 'qs-1c',
                texto: 'Não deve ser autuado no SEI, apenas enviado por aplicativo de mensagem.',
                explicacao: 'Incorreto. Todo ato administrativo precisa de registro formal no SEI.'
              }
            ],
            alternativaCorretaId: 'qs-1b'
          },
          {
            id: 'qs-2',
            enunciado: 'O que define um POP (Procedimento Operacional Padrão) dentro da secretaria?',
            conceitoChave: 'Padronização de Rotinas',
            trilhaRelacionada: 'SEC-SEI',
            alternativas: [
              {
                id: 'qs-2a',
                texto: 'Um documento informal que cada equipe pode ignorar livremente.',
                explicacao: 'Incorreto. O POP é uma instrução oficial revisada e versionada para garantir uniformidade.'
              },
              {
                id: 'qs-2b',
                texto: 'Um roteiro passo a passo versionado que assegura execução padronizada e auditável de tarefas críticas.',
                explicacao: 'Correto! POPs reduzem erros operacionais e aceleram o treinamento de novos servidores.'
              }
            ],
            alternativaCorretaId: 'qs-2b'
          }
        ]
      }
    }
  ]
};

// --- FASE 2: TRILHAS AVULSAS (LIVRE ESCOLHA) ---
export const TRILHAS_AVULSAS_FASE2: Trilha[] = [
  {
    id: 'trilha-avulsa-docker',
    titulo: 'Docker & Containers na Prática do Dia a Dia',
    sigla: 'AVL-DKR',
    descricao: 'Trilha avulsa de livre escolha para desenvolvedores e estagiários que desejam dominar Docker Compose, volumes PostgreSQL e ambientes reproduzíveis.',
    publicoAlvo: 'Desenvolvedores e estagiários de TI (Opcional)',
    cargaHorariaHoras: 16,
    area: 'desenvolvimento',
    tipoTrilha: 'avulsa',
    obrigatoria: false,
    inscrito: false,
    status: 'disponivel',
    fase: 'FASE 2',
    etapas: [
      {
        id: 'dkr-01',
        trilhaId: 'trilha-avulsa-docker',
        ordem: 1,
        titulo: 'Fundamentos de Imagens, Containers e Docker Compose',
        descricaoCurta: 'Suba seu ambiente local com PostgreSQL e API NestJS em menos de 2 minutos.',
        tipo: 'manual',
        obrigatoria: true,
        tempoEstimadoMinutos: 25,
        status: 'disponivel',
        versao: 'v1.0',
        dataUltimaRevisao: '05/12/2026',
        blocosManual: [
          {
            id: 'dkr-b1',
            tipo: 'texto',
            titulo: 'Por que padronizar com Containers?',
            conteudo: 'Containers eliminam o clássico "na minha máquina funciona", garantindo que PostgreSQL, Redis e Node.js rodem com exatamente as mesmas versões em desenvolvimento e homologação.'
          },
          {
            id: 'dkr-b2',
            tipo: 'cartao_comando',
            titulo: 'Subindo a stack local completa',
            comando: 'docker compose up -d --build',
            explicacao: 'Inicia os containers em segundo plano reconstruindo as imagens caso haja mudança no Dockerfile.'
          }
        ]
      },
      {
        id: 'dkr-02',
        trilhaId: 'trilha-avulsa-docker',
        ordem: 2,
        titulo: 'Vídeo + Compreensão: Redes e Volumes Persistentes',
        descricaoCurta: 'Entenda como evitar perda de dados do banco ao reiniciar containers.',
        tipo: 'video',
        obrigatoria: true,
        tempoEstimadoMinutos: 20,
        status: 'disponivel',
        versao: 'v1.0',
        dataUltimaRevisao: '05/12/2026',
        blocosManual: [
          {
            id: 'dkr-vid-1',
            tipo: 'video_externo',
            titulo: 'Volumes Nomeados no Docker Compose',
            videoExterno: {
              url: 'https://www.youtube.com/watch?v=docker-volumes-azimute',
              provedor: 'YouTube',
              duracaoMinutos: 9,
              perguntaCompreensao: 'Qual o risco de rodar um banco PostgreSQL em container sem configurar um volume persistente?',
              palavrasChaveMinimas: ['perder', 'perda', 'dados', 'apagados', 'reiniciar', 'remover', 'destruir'],
              transcricaoResumo: 'Containers são efêmeros por padrão. Ao destruir ou recriar um container sem volume mapeado, todos os registros gravados internamente são descartados.'
            }
          }
        ]
      }
    ]
  },
  {
    id: 'trilha-avulsa-acessibilidade',
    titulo: 'Acessibilidade Web (WCAG 2.1 AA) no Front-end React',
    sigla: 'AVL-A11Y',
    descricao: 'Trilha livre sobre semântica HTML, navegação por teclado, leitores de tela e contraste para interfaces públicas inclusivas.',
    publicoAlvo: 'Desenvolvedores Front-end e Designers de Produto',
    cargaHorariaHoras: 12,
    area: 'geral',
    tipoTrilha: 'avulsa',
    obrigatoria: false,
    inscrito: true,
    status: 'em_andamento',
    fase: 'FASE 2',
    etapas: [
      {
        id: 'a11y-01',
        trilhaId: 'trilha-avulsa-acessibilidade',
        ordem: 1,
        titulo: 'Contraste, Foco Visível e Semântica de Formulários',
        descricaoCurta: 'Checklist prático para aprovar qualquer tela em auditoria WCAG 2.1 AA.',
        tipo: 'manual',
        obrigatoria: true,
        tempoEstimadoMinutos: 20,
        status: 'concluida',
        versao: 'v1.0',
        dataUltimaRevisao: '06/12/2026',
        blocosManual: [
          {
            id: 'a11y-b1',
            tipo: 'texto',
            titulo: 'Acessibilidade é Critério de Aceite',
            conteudo: 'Nunca dependa apenas da cor para indicar erro ou sucesso. Combine texto explícito, ícone semântico e atributos ARIA (aria-invalid, role="alert") associados ao campo.'
          }
        ]
      }
    ]
  }
];

export const BIBLIOTECA_CONTEUDOS: ConteudoBiblioteca[] = [
  {
    id: 'bib-01',
    titulo: 'Guia de Convenção Git e Versionamento Azimute',
    resumo: 'Regras oficiais de nomenclatura de branches, mensagens de commit semântico e processo de code review obrigatório.',
    categoria: 'manual',
    area: 'Engenharia de Software',
    tags: ['Git', 'GitLab', 'Boas Práticas', 'Code Review'],
    escopo: 'institucional',
    tempoLeituraMinutos: 15,
    versao: 'v2.3',
    dataRevisao: '10/11/2026',
    conteudoBlocos: [
      {
        id: 'bb-1',
        tipo: 'texto',
        titulo: 'Padronização Obrigatória de Ramificações',
        conteudo: 'Toda alteração deve ser rastreável a um número de processo ou tarefa no quadro Kanban institucional. Ramificações sem número do chamado serão rejeitadas pelo hook de pré-recebimento do GitLab.'
      },
      {
        id: 'bb-2',
        tipo: 'cartao_comando',
        titulo: 'Exemplo de Comando de Push com Rastreabilidade',
        comando: 'git push origin feature/SIT-910-correcao-layout-aluno',
        explicacao: 'Nunca utilize force push (--force) nas branches compartilhadas de staging ou homologação.'
      }
    ]
  },
  {
    id: 'bib-02',
    titulo: 'POP-TI-014: Procedimento de Deploy em Ambiente de Homologação',
    resumo: 'Passo a passo operacional para publicação e verificação de novas versões de APIs e front-ends nos servidores.',
    categoria: 'pop',
    area: 'Infraestrutura e DevOps',
    tags: ['POP', 'Deploy', 'Docker', 'Staging', 'Segurança'],
    escopo: 'institucional',
    tempoLeituraMinutos: 20,
    versao: 'v4.0',
    dataRevisao: '14/11/2026',
    conteudoBlocos: [
      {
        id: 'bb-3',
        tipo: 'destaque',
        tipoDestaque: 'atencao',
        titulo: 'Janela de Aplicação de Homologação',
        conteudo: 'Deploys em homologação devem ser agendados entre as 09:00 e 17:00, mediante notificação no canal corporativo #deploys-sit.'
      },
      {
        id: 'bb-4',
        tipo: 'cartao_comando',
        titulo: 'Disparo do Pipeline Automatizado',
        comando: 'gitlab-ci trigger --env=homolog --service=sit-backend',
        explicacao: 'Dispara a suíte de testes de regressão antes do reinício dos containers em ambiente de validação.'
      }
    ]
  },
  {
    id: 'bib-03',
    titulo: 'Dicionário de Dados do Sistema de Bilhetagem (SIT-Card)',
    resumo: 'Mapeamento detalhado de tabelas, tipos de dados, chaves estrangeiras e índices do validador de cartões de passagem.',
    categoria: 'modelo',
    area: 'Banco de Dados',
    tags: ['PostgreSQL', 'Modelagem', 'Bilhetagem', 'SIT'],
    escopo: 'institucional',
    tempoLeituraMinutos: 30,
    versao: 'v1.8',
    dataRevisao: '02/11/2026',
    conteudoBlocos: [
      {
        id: 'bb-5',
        tipo: 'tabela',
        titulo: 'Tabelas Centrais do Validador',
        dadosTabela: {
          cabecalhos: ['Tabela', 'Descrição Primária', 'Volumetria Mensal', 'Período de Retenção'],
          linhas: [
            ['cartao_passageiro', 'Cadastro de chips e identificador de benefícios', '850.000 registros', 'Permanente'],
            ['transacao_validador', 'Batidas de cartão registradas nas catracas', '35.000.000 registros', '5 anos (conforme lei municipal)'],
            ['recarregamento_saldo', 'Operações financeiras via Pix e postos autorizados', '1.200.000 registros', '10 anos (fiscal)']
          ]
        }
      }
    ]
  },
  {
    id: 'bib-04',
    titulo: 'A Evolução dos Sistemas de Ônibus: Da Ficha de Papel ao GPS',
    resumo: 'Curiosidades históricas e técnicas sobre como a gestão de mobilidade urbana se transformou nas últimas décadas.',
    categoria: 'curiosidade',
    area: 'História & Mobilidade',
    tags: ['Curiosidades', 'História', 'Mobilidade Urbana', 'Cultura'],
    escopo: 'geral',
    tempoLeituraMinutos: 10,
    versao: 'v1.0',
    dataRevisao: '01/09/2026',
    conteudoBlocos: [
      {
        id: 'bb-6',
        tipo: 'texto',
        titulo: 'Você sabia?',
        conteudo: 'Até o ano de 1998, as linhas de ônibus municipais eram controladas por fiscais com pranchetas de papel posicionados nas esquinas principais. Hoje, mais de 1.800 veículos transmitem coordenadas telemétricas criptografadas a cada 15 segundos.'
      }
    ]
  },
  {
    id: 'bib-05',
    titulo: 'Guia Rápido: Otimização de Consultas PostgreSQL com EXPLAIN ANALYZE',
    resumo: 'Como diagnosticar varreduras sequenciais lentas, escolher índices compostos e interpretar planos de execução.',
    categoria: 'manual',
    area: 'Banco de Dados',
    tags: ['PostgreSQL', 'SQL', 'Performance', 'Boas Práticas'],
    escopo: 'geral',
    tempoLeituraMinutos: 18,
    versao: 'v1.2',
    dataRevisao: '01/12/2026',
    conteudoBlocos: [
      {
        id: 'bb-7',
        tipo: 'texto',
        titulo: 'Entendendo o Plano de Execução',
        conteudo: 'Antes de criar novos índices em produção, execute EXPLAIN ANALYZE em homologação para confirmar se o planejador realmente optará por Index Scan em vez de Seq Scan.'
      },
      {
        id: 'bb-8',
        tipo: 'cartao_comando',
        titulo: 'Analisando uma query crítica',
        comando: 'EXPLAIN ANALYZE SELECT * FROM viagens_diarias WHERE data_viagem = CURRENT_DATE;',
        explicacao: 'Exibe o custo estimado e o tempo real em milissegundos de cada nó do plano de consulta.'
      }
    ]
  }
];

export const CERTIFICADO_EXEMPLO: Certificado = {
  id: 'cert-2026-0089',
  codigoValidacao: 'AZM-2026-X89J-4712',
  trilhaId: 'trilha-dev-semob-2026',
  trilhaTitulo: 'Formação Desenvolvedor Júnior Azimute / SEMOB',
  alunoId: 'aluno-01',
  alunoNome: 'Lucas Mendes Ferreira',
  alunoCpfMascarado: '***.482.918-**',
  cargaHoraria: 120,
  processoSei: '00084-00012345/2026-19',
  dataEmissao: '02/12/2026',
  dataConclusaoTrilha: '01/12/2026',
  status: 'emitido',
  ementa: [
    'Módulo 1: Arquitetura de Microsserviços e Governança Tecnológica',
    'Módulo 2: Git Avançado, Conventional Commits e Fluxo de Merge Requests no GitLab',
    'Módulo 3: Modelagem Relacional PostgreSQL, Otimização de Consultas e Índices B-Tree',
    'Módulo 4: Avaliação Prática em SQL com Execução Real em Dados Operacionais',
    'Módulo 5: Desenvolvimento de APIs REST com NestJS, Injeção de Dependências e DTOs',
    'Módulo 6: Validação de Código com Testes Unitários em Jest e Integração Contínua (CI)',
    'Módulo 7: Projeto Prático Aplicado: Painel de Monitoramento de Frotas e Atrasos'
  ],
  assinaturaSubsecretario: {
    nome: 'Dr. Roberto Magalhães Vieira',
    cargo: 'Diretor de Tecnologia da Informação e Inovação',
    orgao: 'Azimute Dev / SEMOB'
  },
  assinaturaSupervisor: {
    nome: 'Carlos Eduardo Silveira',
    cargo: 'Supervisor e Orientador de Estágio Técnico',
    orgao: 'Gerência de Engenharia de Software'
  }
};

export const CERTIFICADO_AVULSA_EXEMPLO: Certificado = {
  id: 'cert-2026-0112',
  codigoValidacao: 'AZM-2026-A11Y-8820',
  trilhaId: 'trilha-avulsa-acessibilidade',
  trilhaTitulo: 'Acessibilidade Web (WCAG 2.1 AA) no Front-end React',
  alunoId: 'aluno-01',
  alunoNome: 'Lucas Mendes Ferreira',
  alunoCpfMascarado: '***.482.918-**',
  cargaHoraria: 12,
  processoSei: '00084-00019901/2026-84',
  dataEmissao: '08/12/2026',
  dataConclusaoTrilha: '07/12/2026',
  status: 'emitido',
  ementa: [
    'Módulo 1: Contraste WCAG 2.1 AA, Foco Visível e Semântica de Formulários',
    'Módulo 2: Navegação por Teclado e Leitores de Tela em Componentes React'
  ],
  assinaturaSubsecretario: {
    nome: 'Dr. Roberto Magalhães Vieira',
    cargo: 'Diretor de Tecnologia da Informação e Inovação',
    orgao: 'Azimute Dev / SEMOB'
  },
  assinaturaSupervisor: {
    nome: 'Carlos Eduardo Silveira',
    cargo: 'Supervisor e Orientador de Estágio Técnico',
    orgao: 'Gerência de Engenharia de Software'
  }
};

export const ALUNOS_SUPERVISOR_MOCK: AlunoSupervisorView[] = [
  {
    id: 'aluno-01',
    nome: 'Lucas Mendes Ferreira',
    email: 'lucas.mendes@estagio.azimute.dev.br',
    area: 'Engenharia de Software (SIT)',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapasConcluidas: 7,
    totalEtapas: 8,
    ultimoAcesso: 'Hoje às 10:20',
    situacao: 'aguardando_revisao',
    mediaQuiz: 92,
    entregasPendentes: 1
  },
  {
    id: 'aluno-02',
    nome: 'Beatriz Vasconcelos Lima',
    email: 'beatriz.lima@estagio.azimute.dev.br',
    area: 'Ciência de Dados de Trânsito',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapasConcluidas: 8,
    totalEtapas: 8,
    ultimoAcesso: 'Ontem às 18:40',
    situacao: 'concluido',
    mediaQuiz: 96,
    entregasPendentes: 0
  },
  {
    id: 'aluno-03',
    nome: 'Gabriel Pires Albuquerque',
    email: 'gabriel.albuquerque@estagio.azimute.dev.br',
    area: 'Infraestrutura e Redes',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapasConcluidas: 3,
    totalEtapas: 8,
    ultimoAcesso: 'Há 3 dias',
    situacao: 'atencao',
    mediaQuiz: 72,
    entregasPendentes: 0
  },
  {
    id: 'aluno-04',
    nome: 'Mariana Duarte Souza',
    email: 'mariana.souza@estagio.azimute.dev.br',
    area: 'Engenharia de Software (SIT)',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapasConcluidas: 5,
    totalEtapas: 8,
    ultimoAcesso: 'Hoje às 09:15',
    situacao: 'em_dia',
    mediaQuiz: 88,
    entregasPendentes: 0
  }
];

export const FILA_ENTREGAS_MOCK: ItemFilaEntrega[] = [
  {
    id: 'fila-ent-01',
    alunoId: 'aluno-01',
    alunoNome: 'Lucas Mendes Ferreira',
    alunoEmail: 'lucas.mendes@estagio.azimute.dev.br',
    trilhaId: 'trilha-dev-semob-2026',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapaId: 'etapa-07',
    etapaTitulo: 'Microsserviço de Consulta de Linhas no GitLab',
    tipo: 'entrega_codigo',
    urlRepositorio: 'https://gitlab.semob.gov.br/estagiarios/lucas-mendes/sit-linhas-api',
    dataSubmissao: '10/12/2026 09:40',
    tempoEsperaHoras: 2,
    tentativaNumero: 2,
    criteriosAceite: [
      'Repositório no GitLab com branch feature devidamente atualizada',
      'Pipeline do GitLab CI com testes verdes (86% de cobertura em Jest)',
      'README.md com instruções claras de execução com Docker Compose',
      'Código em TypeScript estrito e tipado',
      'Tratamento de NotFoundException verificado'
    ]
  },
  {
    id: 'fila-ent-02',
    alunoId: 'aluno-04',
    alunoNome: 'Mariana Duarte Souza',
    alunoEmail: 'mariana.souza@estagio.azimute.dev.br',
    trilhaId: 'trilha-dev-semob-2026',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    etapaId: 'etapa-07',
    etapaTitulo: 'Microsserviço de Consulta de Linhas no GitLab',
    tipo: 'entrega_codigo',
    urlRepositorio: 'https://gitlab.semob.gov.br/estagiarios/mariana-souza/sit-linhas-api',
    dataSubmissao: '09/12/2026 16:30',
    tempoEsperaHoras: 18,
    tentativaNumero: 1,
    criteriosAceite: [
      'Repositório no GitLab com branch feature devidamente atualizada',
      'Pipeline do GitLab CI com testes verdes',
      'README.md com instruções de execução',
      'Validação de DTOs e class-validator'
    ]
  }
];

export const FILA_CERTIFICADOS_MOCK: ItemFilaCertificado[] = [
  {
    id: 'fila-cert-01',
    certificadoId: 'cert-solic-01',
    alunoId: 'aluno-02',
    alunoNome: 'Beatriz Vasconcelos Lima',
    alunoEmail: 'beatriz.lima@estagio.azimute.dev.br',
    trilhaId: 'trilha-dev-semob-2026',
    trilhaNome: 'Formação Desenvolvedor Júnior Azimute',
    processoSei: '00084-00014589/2026-33',
    cargaHoraria: 120,
    dataSolicitacao: '09/12/2026 18:45',
    etapasConcluidas: 8,
    totalEtapas: 8,
    todasEtapasAprovadas: true
  }
];

// --- FASE 2 MOCKS ---

export const NOTIFICACOES_MOCK: NotificacaoItem[] = [
  {
    id: 'not-01',
    tipo: 'conteudo',
    titulo: 'Conteúdo atualizado na Etapa 1',
    mensagem: 'O manual "Cultura, Diretrizes e Arquitetura dos Sistemas" recebeu a revisão v2.2 com um vídeo prático de 8 minutos. Seu progresso anterior permanece intacto.',
    dataHora: 'Hoje às 08:30',
    lida: false,
    linkDestino: '/trilhas/trilha-dev-semob-2026/etapas/etapa-01'
  },
  {
    id: 'not-02',
    tipo: 'avaliacao',
    titulo: 'Comentário do supervisor na Entrega GitLab',
    mensagem: 'Carlos Silveira registrou orientações sobre o teste unitário de NotFoundException na etapa 7.',
    dataHora: 'Ontem às 16:15',
    lida: false,
    linkDestino: '/trilhas/trilha-dev-semob-2026/etapas/etapa-07'
  },
  {
    id: 'not-03',
    tipo: 'certificado',
    titulo: 'Certificado disponível no histórico consolidado',
    mensagem: 'Seu certificado da trilha avulsa de Acessibilidade Web (12h) foi emitido e já possui código público de validação.',
    dataHora: '08/12/2026 às 14:10',
    lida: false,
    linkDestino: '/certificados'
  },
  {
    id: 'not-04',
    tipo: 'chamado',
    titulo: 'Resposta no chamado #CH-2026-041',
    mensagem: 'A equipe de engenharia respondeu sua dúvida sobre índices B-Tree no PostgreSQL.',
    dataHora: '07/12/2026 às 11:05',
    lida: true,
    linkDestino: '/suporte'
  },
  {
    id: 'not-05',
    tipo: 'lembrete',
    titulo: 'Mantenha sua constância de estudos',
    mensagem: 'Você está há 6 dias consecutivos estudando na plataforma Azimute. Falta apenas o Desafio SQL para avançar!',
    dataHora: '06/12/2026 às 19:00',
    lida: true,
    linkDestino: '/trilhas/trilha-dev-semob-2026/etapas/etapa-04'
  }
];

export const COMPETENCIAS_ALUNO_MOCK: CompetenciaAluno[] = [
  {
    id: 'comp-git',
    nome: 'Versionamento Git & GitLab CI',
    area: 'Engenharia de Software',
    nivel: 'consolidada',
    pontuacaoAtual: 94,
    pontuacaoAnterior: 78,
    etapasRelacionadas: 2,
    etapasConcluidas: 2,
    recomendacao: 'Competência consolidada. Você já segue convenções semânticas e pipelines com autonomia.',
    linkPratica: '/biblioteca/bib-01'
  },
  {
    id: 'comp-sql',
    nome: 'Consultas SQL & Modelagem PostgreSQL',
    area: 'Banco de Dados',
    nivel: 'proficiente',
    pontuacaoAtual: 82,
    pontuacaoAnterior: 64,
    etapasRelacionadas: 3,
    etapasConcluidas: 2,
    recomendacao: 'Bom domínio de JOIN e filtros. Pratique agrupamentos com HAVING no Desafio SQL da Etapa 4.',
    linkPratica: '/trilhas/trilha-dev-semob-2026/etapas/etapa-04'
  },
  {
    id: 'comp-nestjs',
    nome: 'APIs REST com NestJS & Testes Unitários',
    area: 'Back-end',
    nivel: 'em_desenvolvimento',
    pontuacaoAtual: 68,
    pontuacaoAnterior: 45,
    etapasRelacionadas: 2,
    etapasConcluidas: 1,
    recomendacao: 'Foque na escrita de testes unitários para exceções de domínio (NotFoundException) com Jest.',
    linkPratica: '/trilhas/trilha-dev-semob-2026/etapas/etapa-07'
  },
  {
    id: 'comp-arq',
    nome: 'Arquitetura Institucional & Confiabilidade',
    area: 'Fundamentos',
    nivel: 'consolidada',
    pontuacaoAtual: 91,
    pontuacaoAnterior: 85,
    etapasRelacionadas: 1,
    etapasConcluidas: 1,
    recomendacao: 'Excelente compreensão dos SLAs e do papel do cache em horários de pico.',
    linkPratica: '/trilhas/trilha-dev-semob-2026/etapas/etapa-01'
  },
  {
    id: 'comp-a11y',
    nome: 'Acessibilidade Web (WCAG 2.1 AA)',
    area: 'Front-end',
    nivel: 'proficiente',
    pontuacaoAtual: 86,
    pontuacaoAnterior: 70,
    etapasRelacionadas: 2,
    etapasConcluidas: 1,
    recomendacao: 'Aplique o checklist de foco visível e rótulos ARIA no Projeto Integrador da Etapa 8.',
    linkPratica: '/trilhas/trilha-avulsa-acessibilidade'
  }
];

export const PADROES_ERRO_TURMA_MOCK: PadraoErroTurma[] = [
  {
    id: 'err-01',
    conceito: 'Cláusula WHERE vs HAVING em agregações SQL',
    etapaOrigem: 'Etapa 4 e 5 (SQL / Quiz)',
    taxaErroPercentual: 44,
    alunosAfetados: 7,
    causaFrequente: 'Tentativa de usar AVG() ou COUNT() diretamente dentro do WHERE antes do GROUP BY.',
    acaoSugerida: 'Adicionar um bloco de exemplo comparativo no manual da Etapa 3 antes do desafio prático.'
  },
  {
    id: 'err-02',
    conceito: 'Cobertura de casos de erro em testes Jest',
    etapaOrigem: 'Etapa 7 (Entrega GitLab)',
    taxaErroPercentual: 38,
    alunosAfetados: 6,
    causaFrequente: 'Estagiários testam apenas o caminho feliz (200 OK) e esquecem cenários de 404 ou validação DTO.',
    acaoSugerida: 'Incluir modelo de spec.ts com mock de exceção na biblioteca de consulta rápida.'
  },
  {
    id: 'err-03',
    conceito: 'Nomenclatura de branch sem ID de chamado',
    etapaOrigem: 'Etapa 2 e 7 (GitLab)',
    taxaErroPercentual: 26,
    alunosAfetados: 4,
    causaFrequente: 'Criação de branches genéricas como "fix-api" que são bloqueadas pelo hook do GitLab.',
    acaoSugerida: 'Reforçar cartão de comando com exemplo explícito na primeira semana de onboarding.'
  }
];

export const COMPETENCIAS_TURMA_MOCK: CompetenciaTurma[] = [
  { competencia: 'Git & GitLab', mediaTurma: 90, metaEsperada: 80, alunosAbaixoMeta: 0 },
  { competencia: 'Arquitetura SIT', mediaTurma: 86, metaEsperada: 75, alunosAbaixoMeta: 1 },
  { competencia: 'PostgreSQL', mediaTurma: 74, metaEsperada: 80, alunosAbaixoMeta: 3 },
  { competencia: 'NestJS & Jest', mediaTurma: 69, metaEsperada: 75, alunosAbaixoMeta: 4 },
  { competencia: 'Acessibilidade', mediaTurma: 82, metaEsperada: 75, alunosAbaixoMeta: 1 }
];

export const CHAMADOS_SUPORTE_MOCK: ChamadoSuporte[] = [
  {
    id: 'ch-01',
    protocolo: 'CH-2026-041',
    tipo: 'duvida',
    titulo: 'Dúvida sobre uso de índice B-Tree em consultas com intervalo de data',
    descricao: 'Na etapa 3, quando filtramos por data_viagem >= CURRENT_DATE - INTERVAL \'7 days\', o índice B-Tree continua sendo aproveitado pelo PostgreSQL?',
    autorNome: 'Lucas Mendes Ferreira',
    autorEmail: 'lucas.mendes@estagio.azimute.dev.br',
    status: 'resolvido',
    dataAbertura: '06/12/2026 15:20',
    origemConteudo: {
      titulo: 'Etapa 3: PostgreSQL & Modelagem de Dados de Transporte',
      link: '/trilhas/trilha-dev-semob-2026/etapas/etapa-03',
      trecho: 'Consulta de Exemplo: Atraso Médio por Linha'
    },
    respostas: [
      {
        id: 'resp-01',
        autorNome: 'Carlos Eduardo Silveira',
        autorCargo: 'Supervisor Técnico',
        dataHora: '07/12/2026 11:05',
        mensagem: 'Sim, Lucas! Índices B-Tree são exatamente ideais para comparações de igualdade e intervalos (>=, <=, BETWEEN). Apenas evite aplicar funções na coluna (ex: DATE(data_viagem)) para não invalidar o índice.'
      }
    ]
  },
  {
    id: 'ch-02',
    protocolo: 'CH-2026-048',
    tipo: 'sugestao_conteudo',
    titulo: 'Adicionar exemplo de Docker Compose com variável de ambiente .env',
    descricao: 'Para quem está começando do zero, seria ótimo ter um exemplo pronto do arquivo .env.example no manual de homologação.',
    autorNome: 'Mariana Duarte Souza',
    autorEmail: 'mariana.souza@estagio.azimute.dev.br',
    status: 'em_analise',
    dataAbertura: '09/12/2026 10:12',
    origemConteudo: {
      titulo: 'POP-TI-014: Procedimento de Deploy em Homologação',
      link: '/biblioteca/bib-02'
    },
    anexoNome: 'sugestao-compose.yml',
    respostas: [
      {
        id: 'resp-02',
        autorNome: 'Renata Abreu Santos',
        autorCargo: 'Administradora de Conteúdo',
        dataHora: '09/12/2026 14:40',
        mensagem: 'Excelente sugestão, Mariana! Já abrimos um rascunho v4.1 no Editor por Blocos para incluir esse bloco de código.'
      }
    ]
  },
  {
    id: 'ch-03',
    protocolo: 'CH-2026-052',
    tipo: 'erro',
    titulo: 'Link de repositório modelo retornando 403 fora da VPN',
    descricao: 'Ao tentar acessar o repositório modelo de casa sem ativar a VPN institucional, o GitLab exibiu tela de acesso negado.',
    autorNome: 'Gabriel Pires Albuquerque',
    autorEmail: 'gabriel.albuquerque@estagio.azimute.dev.br',
    status: 'aberto',
    dataAbertura: '10/12/2026 08:50',
    origemConteudo: {
      titulo: 'Etapa 7: Entrega de Código GitLab',
      link: '/trilhas/trilha-dev-semob-2026/etapas/etapa-07'
    },
    respostas: []
  }
];

export const CONTEUDOS_ADMIN_MOCK: ConteudoAdminItem[] = [
  {
    id: 'etapa-01',
    titulo: 'Cultura, Diretrizes e Arquitetura dos Sistemas',
    tipo: 'Manual',
    versao: 'v2.2',
    dataRevisao: '05/12/2026',
    escopo: 'Institucional',
    audiencia: 'Estagiários e Desenvolvedores',
    status: 'publicado',
    blocos: TRILHA_DESENVOLVEDOR_SEMOB.etapas[0].blocosManual || [],
    historicoVersoes: [
      { versao: 'v2.2', data: '05/12/2026', autor: 'Renata Abreu', resumoMudanca: 'Inclusão do vídeo prático de arquitetura em camadas com pergunta de compreensão.', ativa: true },
      { versao: 'v2.1', data: '12/10/2026', autor: 'Carlos Silveira', resumoMudanca: 'Atualização dos SLAs dos microsserviços do SIT.', ativa: false },
      { versao: 'v2.0', data: '01/09/2026', autor: 'Renata Abreu', resumoMudanca: 'Migração do HTML legado para blocos estruturados JSON.', ativa: false }
    ]
  },
  {
    id: 'etapa-02',
    titulo: 'Git e Fluxo de Ramificação no GitLab Institucional',
    tipo: 'Manual',
    versao: 'v3.0',
    dataRevisao: '14/10/2026',
    escopo: 'Institucional',
    audiencia: 'Estagiários e Desenvolvedores',
    status: 'publicado',
    blocos: TRILHA_DESENVOLVEDOR_SEMOB.etapas[1].blocosManual || [],
    historicoVersoes: [
      { versao: 'v3.0', data: '14/10/2026', autor: 'Renata Abreu', resumoMudanca: 'Padronização Trunk-Based e Conventional Commits em português.', ativa: true },
      { versao: 'v2.4', data: '20/07/2026', autor: 'Carlos Silveira', resumoMudanca: 'Adição do cartão de comando para chaves SSH.', ativa: false }
    ]
  },
  {
    id: 'sec-etapa-01',
    titulo: 'Autuação e Tramitação de Processos no SEI',
    tipo: 'Manual',
    versao: 'v1.0',
    dataRevisao: '02/12/2026',
    escopo: 'Institucional',
    audiencia: 'Servidores e Secretaria',
    status: 'publicado',
    blocos: TRILHA_SECRETARIA_FASE2.etapas[0].blocosManual || [],
    historicoVersoes: [
      { versao: 'v1.0', data: '02/12/2026', autor: 'Renata Abreu', resumoMudanca: 'Publicação inicial da Trilha de Secretaria (Fase 2).', ativa: true }
    ]
  },
  {
    id: 'bib-02',
    titulo: 'POP-TI-014: Procedimento de Deploy em Homologação',
    tipo: 'POP',
    versao: 'v4.1-rc',
    dataRevisao: '09/12/2026',
    escopo: 'Institucional',
    audiencia: 'Desenvolvedores e DevOps',
    status: 'em_revisao',
    blocos: BIBLIOTECA_CONTEUDOS[1].conteudoBlocos,
    historicoVersoes: [
      { versao: 'v4.1-rc', data: '09/12/2026', autor: 'Renata Abreu', resumoMudanca: 'Rascunho adicionando exemplo de .env.example conforme chamado CH-2026-048.', ativa: true },
      { versao: 'v4.0', data: '14/11/2026', autor: 'Carlos Silveira', resumoMudanca: 'Revisão da janela de deploy entre 09h e 17h.', ativa: false }
    ]
  }
];

export const BANCO_PERGUNTAS_MOCK: PerguntaQuiz[] = [
  ...(TRILHA_DESENVOLVEDOR_SEMOB.etapas[4].quiz?.perguntas || []),
  ...(TRILHA_SECRETARIA_FASE2.etapas[2].quiz?.perguntas || [])
];
