export interface SemobSqlQuestion {
  id: string;
  part: 'parte1' | 'parte2' | 'parte3';
  partLabel: string;
  points: number;
  title: string;
  badge: string;
  hint: string;
  explanation: string;
  answerSql: string;
}

export const SEMOB_SCHEMA_TABLES = [
  {
    name: 'dados_mobilidade.tab_linha (tl)',
    pk: 'id_linha',
    columns: 'id_linha, cd_linha, tx_linha, vl_tarifa, fx_tarifaria, sentido',
  },
  {
    name: 'dados_mobilidade.tab_itinerario (ti)',
    pk: 'id_itinerario',
    columns: 'id_itinerario, id_linha (FK), lin_sentido, lin_extensao, geo_linhas_lin (PostGIS)',
  },
  {
    name: 'dados_mobilidade.tab_itinerario_descritivo (tid)',
    pk: 'id_itinerario_descritivo',
    columns: 'id_itinerario (FK), nm_sequencia, nm_via, localidade',
  },
  {
    name: 'dados_mobilidade.tab_operadora_linha (tol)',
    pk: 'id_operadora_linha',
    columns: 'id_operadora_linha, id_linha (FK), id_operadora (FK) — Tabela Associativa N:N',
  },
  {
    name: 'dados_mobilidade.tab_operadora (too)',
    pk: 'id_operadora',
    columns: 'id_operadora, nm_operadora, nm_cpf_cnpj',
  },
  {
    name: 'dados_mobilidade.tab_horario (th)',
    pk: 'id_horario',
    columns: 'id_horario, id_operadora_linha (FK), sentido, hr_prevista (HHMM), domingo..sabado',
  },
];

export const SEMOB_SQL_QUESTIONS: SemobSqlQuestion[] = [
  {
    id: 'a',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'a. Liste as linhas de ônibus disponíveis, trazendo apenas o nome e o número da linha.',
    badge: 'tab_linha',
    hint: 'Selecione cd_linha e tx_linha diretamente da tabela tab_linha tl.',
    explanation: 'Consulta de catálogo simples trazendo o código (cd_linha) e a denominação (tx_linha) da tabela tab_linha.',
    answerSql: `select cd_linha, tx_linha from tab_linha tl;`,
  },
  {
    id: 'b',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'b. Apresente o nome, código e extensão especificamente da linha 0.111.',
    badge: 'tab_linha + tab_itinerario',
    hint: "Relacione tab_linha tl e tab_itinerario ti no WHERE (tl.id_linha = ti.id_linha) filtrando tl.cd_linha in ('0.111').",
    explanation: 'Juntamos tab_linha e tab_itinerario pela chave id_linha na cláusula WHERE e filtramos o código 0.111.',
    answerSql: `select cd_linha, tx_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.111');`,
  },
  {
    id: 'c',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'c. Qual é a extensão total da linha 0.111?',
    badge: 'tab_itinerario + tab_linha',
    hint: 'Projete cd_linha e lin_extensao unindo tab_itinerario ti e tab_linha tl no WHERE para a linha 0.111.',
    explanation: 'Apresenta o código e a extensão cadastrada em tab_itinerario para a linha 0.111.',
    answerSql: `select cd_linha, lin_extensao from tab_itinerario ti, tab_linha tl where ti.id_linha = tl.id_linha and tl.cd_linha in ('0.111');`,
  },
  {
    id: 'd',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'd. Qual o traçado espacial (geometria) da linha 0.111?',
    badge: 'geo_linhas_lin',
    hint: 'Selecione cd_linha e ti.geo_linhas_lin relacionando tab_itinerario ti e tab_linha tl no WHERE.',
    explanation: 'Recupera a coluna espacial geo_linhas_lin diretamente da tabela tab_itinerario vinculada à linha 0.111.',
    answerSql: `select cd_linha, ti.geo_linhas_lin from tab_itinerario ti, tab_linha tl where ti.id_linha = tl.id_linha and tl.cd_linha in ('0.111');`,
  },
  {
    id: 'e',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'e. Qual é o itinerário em formato de texto descritivo da linha 0.111?',
    badge: '3 Tabelas via WHERE',
    hint: 'Una tab_itinerario_descritivo tid, tab_linha tl e tab_itinerario ti no WHERE (tl.id_linha = ti.id_linha e ti.id_itinerario = tid.id_itinerario).',
    explanation: 'Liga as 3 tabelas no WHERE para listar o código da linha, a sequência (nm_sequencia) e o nome da via (nm_via).',
    answerSql: `select tl.cd_linha, tid.nm_sequencia, tid.nm_via from tab_itinerario_descritivo tid, tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.id_itinerario = tid.id_itinerario and tl.cd_linha in ('0.111');`,
  },
  {
    id: 'f',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'f. Qual o valor atual da tarifa da linha 0.111?',
    badge: 'vl_tarifa',
    hint: "Consulte cd_linha e vl_tarifa diretamente em tab_linha filtrando cd_linha in ('0.111').",
    explanation: 'No PostgreSQL, o valor da tarifa reside diretamente na coluna vl_tarifa da tabela tab_linha.',
    answerSql: `select cd_linha, vl_tarifa from tab_linha where cd_linha in ('0.111');`,
  },
  {
    id: 'g',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'g. Quais são os horários de operação da linha 0.111, detalhados por dia da semana e ordem de partida?',
    badge: '4 Tabelas + CASE WHEN',
    hint: 'Relacione tab_linha tl, tab_operadora_linha tol, tab_horario th e tab_itinerario ti no WHERE, formatando hr_prevista com LPAD e os dias com CASE WHEN.',
    explanation: 'Formata o horário de 4 dígitos (HH:MM) e traduz as flags S/N dos dias da semana usando CASE WHEN.',
    answerSql: `select
    tl.cd_linha AS "Linha",
    ti.lin_sentido AS "Sentido",
    SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 1, 2)
    || ':' ||
    SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 3, 2)
    AS "Horário",
    CASE
        WHEN th.domingo = 'S' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'S'
            THEN 'Todos os dias'
        WHEN th.domingo = 'N' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'N'
            THEN 'Segunda a Sexta'
        WHEN th.domingo = 'S' AND th.segunda = 'N' AND th.terca = 'N' AND th.quarta = 'N' AND th.quinta = 'N' AND th.sexta = 'N' AND th.sabado = 'S'
            THEN 'Sábado e Domingo'
        ELSE CONCAT_WS(', ',
            CASE WHEN th.domingo = 'S' THEN 'Domingo' END,
            CASE WHEN th.segunda = 'S' THEN 'Segunda' END,
            CASE WHEN th.terca = 'S' THEN 'Terça' END,
            CASE WHEN th.quarta = 'S' THEN 'Quarta' END,
            CASE WHEN th.quinta = 'S' THEN 'Quinta' END,
            CASE WHEN th.sexta = 'S' THEN 'Sexta' END,
            CASE WHEN th.sabado = 'S' THEN 'Sábado' END
        )
    END AS "Dias de operação"
FROM tab_linha tl, tab_operadora_linha tol, tab_horario th, tab_itinerario ti
WHERE tl.id_linha = tol.id_linha
  AND tol.id_operadora_linha = th.id_operadora_linha
  AND tl.id_linha = ti.id_linha
  AND tl.cd_linha = '0.111'
ORDER BY ti.lin_sentido, th.hr_prevista;`,
  },
  {
    id: 'h',
    part: 'parte1',
    partLabel: 'Parte I • Linha 0.111',
    points: 4,
    title: 'h. Qual empresa permissionária opera a linha 0.111?',
    badge: 'tab_operadora',
    hint: 'Vincule tab_operadora too, tab_operadora_linha tol e tab_linha tl no WHERE.',
    explanation: 'Conecta a linha à operadora através da tabela associativa tab_operadora_linha.',
    answerSql: `select cd_linha, nm_operadora from tab_operadora too, tab_operadora_linha tol, tab_linha tl where too.id_operadora = tol.id_operadora and tol.id_linha = tl.id_linha and tl.cd_linha in ('0.111');`,
  },
  {
    id: 'i',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'i. Apresente o nome, código e extensão da linha 0.170.',
    badge: 'tab_linha + tab_itinerario',
    hint: 'Selecione cd_linha, tx_linha e lin_extensao unindo tab_linha tl e tab_itinerario ti para 0.170.',
    explanation: "Relaciona tab_linha e tab_itinerario no WHERE filtrando cd_linha in ('0.170').",
    answerSql: `select cd_linha, tx_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');`,
  },
  {
    id: 'j',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'j. Qual a extensão da linha 0.170, separada por sentido (ida/volta)?',
    badge: 'lin_sentido',
    hint: 'Projete cd_linha, lin_extensao e lin_sentido para a linha 0.170.',
    explanation: 'Exibe a extensão individual de cada sentido (IDA e VOLTA) cadastrado em tab_itinerario.',
    answerSql: `select cd_linha, lin_extensao, lin_sentido from tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');`,
  },
  {
    id: 'k',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'k. Qual o traçado espacial da linha 0.170, segmentado por sentido?',
    badge: 'geo_linhas_lin por Sentido',
    hint: 'Projete cd_linha, lin_sentido e geo_linhas_lin unindo tab_itinerario e tab_linha para 0.170.',
    explanation: 'Retorna a geometria espacial correspondente a cada sentido de deslocamento da linha 0.170.',
    answerSql: `select cd_linha, lin_sentido, geo_linhas_lin from tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and tl.cd_linha in ('0.170');`,
  },
  {
    id: 'l',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'l. Qual o itinerário em formato de texto da linha 0.170, por sentido?',
    badge: 'ORDER BY lin_sentido, nm_sequencia',
    hint: 'Una tab_itinerario_descritivo tid, tab_itinerario ti e tab_linha tl e ordene por ti.lin_sentido, tid.nm_sequencia.',
    explanation: 'Lista todas as vias percorridas pela linha 0.170 agrupadas e ordenadas por sentido e sequência.',
    answerSql: `select tl.cd_linha, ti.lin_sentido, tid.nm_sequencia, tid.nm_via from tab_itinerario_descritivo tid, tab_itinerario ti, tab_linha tl where tl.id_linha = ti.id_linha and ti.id_itinerario = tid.id_itinerario and tl.cd_linha in ('0.170') order by ti.lin_sentido, tid.nm_sequencia;`,
  },
  {
    id: 'm',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'm. Qual o valor da tarifa da linha 0.170?',
    badge: 'Tarifa 0.170',
    hint: "Selecione cd_linha e vl_tarifa em tab_linha onde cd_linha in ('0.170').",
    explanation: 'Consulta direta na tabela tab_linha para obter a tarifa da linha 0.170.',
    answerSql: `select cd_linha, vl_tarifa from tab_linha where cd_linha in ('0.170');`,
  },
  {
    id: 'n',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'n. Quais são os horários (por dia da semana e ordem de partida) da linha 0.170, agrupados por sentido?',
    badge: 'Quadro Horário 0.170',
    hint: "Mesma estrutura da questão g, filtrando por tl.cd_linha = '0.170' e ordenando por ti.lin_sentido, th.hr_prevista.",
    explanation: 'Cruza as 4 tabelas no WHERE e formata horários e dias de operação para cada sentido da linha 0.170.',
    answerSql: `select
    tl.cd_linha AS "Linha",
    ti.lin_sentido AS "Sentido",
    SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 1, 2)
    || ':' ||
    SUBSTRING(LPAD(th.hr_prevista::text, 4, '0'), 3, 2)
    AS "Horário",
    CASE
        WHEN th.domingo = 'S' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'S'
            THEN 'Todos os dias'
        WHEN th.domingo = 'N' AND th.segunda = 'S' AND th.terca = 'S' AND th.quarta = 'S' AND th.quinta = 'S' AND th.sexta = 'S' AND th.sabado = 'N'
            THEN 'Segunda a Sexta'
        WHEN th.domingo = 'S' AND th.segunda = 'N' AND th.terca = 'N' AND th.quarta = 'N' AND th.quinta = 'N' AND th.sexta = 'N' AND th.sabado = 'S'
            THEN 'Sábado e Domingo'
        ELSE CONCAT_WS(', ',
            CASE WHEN th.domingo = 'S' THEN 'Domingo' END,
            CASE WHEN th.segunda = 'S' THEN 'Segunda' END,
            CASE WHEN th.terca = 'S' THEN 'Terça' END,
            CASE WHEN th.quarta = 'S' THEN 'Quarta' END,
            CASE WHEN th.quinta = 'S' THEN 'Quinta' END,
            CASE WHEN th.sexta = 'S' THEN 'Sexta' END,
            CASE WHEN th.sabado = 'S' THEN 'Sábado' END
        )
    END AS "Dias de operação"
FROM tab_linha tl, tab_operadora_linha tol, tab_horario th, tab_itinerario ti
WHERE tl.id_linha = tol.id_linha
  AND tol.id_operadora_linha = th.id_operadora_linha
  AND tl.id_linha = ti.id_linha
  AND tl.cd_linha = '0.170'
ORDER BY ti.lin_sentido, th.hr_prevista;`,
  },
  {
    id: 'o',
    part: 'parte2',
    partLabel: 'Parte II • Linha 0.170',
    points: 4,
    title: 'o. Qual empresa opera a linha 0.170?',
    badge: 'Operadora 0.170',
    hint: 'Relacione tab_linha tl, tab_operadora_linha tol e tab_operadora too no WHERE para 0.170.',
    explanation: 'Identifica a permissionária responsável pela linha 0.170.',
    answerSql: `select cd_linha, nm_operadora from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora and tl.cd_linha in ('0.170');`,
  },
  {
    id: 'p',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'p. Quais linhas do sistema possuem uma extensão superior a 70 km?',
    badge: 'lin_extensao > 70',
    hint: 'Selecione tl.cd_linha e ti.lin_extensao onde tl.id_linha = ti.id_linha e lin_extensao > 70 ordenando por ti.lin_extensao.',
    explanation: 'Filtra os itinerários cuja extensão ultrapassa 70 km em ordem crescente.',
    answerSql: `select tl.cd_linha, ti.lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and lin_extensao > 70 order by ti.lin_extensao;`,
  },
  {
    id: 'q',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'q. Qual é a linha de ônibus mais curta de todo o sistema?',
    badge: 'ORDER BY lin_extensao LIMIT 1',
    hint: 'Una tab_linha tl e tab_itinerario ti no WHERE e ordene por lin_extensao limit 1.',
    explanation: 'Ordena pela extensão de forma crescente (ASC) e pega apenas o 1º registro com LIMIT 1.',
    answerSql: `select cd_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha order by lin_extensao limit 1;`,
  },
  {
    id: 'r',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'r. Qual é a linha de ônibus mais longa do sistema?',
    badge: 'ORDER BY lin_extensao DESC LIMIT 1',
    hint: 'Una tab_linha tl e tab_itinerario ti no WHERE e ordene por lin_extensao desc limit 1.',
    explanation: 'Ordena pela extensão de forma decrescente (DESC) e retorna o primeiro registro.',
    answerSql: `select cd_linha, lin_extensao from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha order by lin_extensao desc limit 1;`,
  },
  {
    id: 's',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 's. Quantas linhas no total operam no formato "circular"?',
    badge: 'COUNT(*) + CIRCULAR',
    hint: "Use count(*) unindo tab_linha tl e tab_itinerario ti onde ti.lin_sentido in ('CIRCULAR').",
    explanation: 'Contabiliza os itinerários que operam com sentido CIRCULAR.',
    answerSql: `select count(*) from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.lin_sentido in ('CIRCULAR');`,
  },
  {
    id: 't',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 't. Dentre as linhas de sentido circular, qual possui a maior extensão?',
    badge: 'CIRCULAR + DESC LIMIT 1',
    hint: "Selecione cd_linha, lin_extensao, lin_sentido filtrando ti.lin_sentido in ('CIRCULAR') e ordenando por ti.lin_extensao desc limit 1.",
    explanation: 'Filtra apenas linhas circulares e obtém a de maior percurso com ORDER BY ... DESC LIMIT 1.',
    answerSql: `select cd_linha, lin_extensao, lin_sentido from tab_linha tl, tab_itinerario ti where tl.id_linha = ti.id_linha and ti.lin_sentido in ('CIRCULAR') order by ti.lin_extensao desc limit 1;`,
  },
  {
    id: 'u',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'u. Quais linhas possuem a tarifa exata de R$ 5,50?',
    badge: 'vl_tarifa = 5.50',
    hint: 'Selecione cd_linha e vl_tarifa de tab_linha onde vl_tarifa = 5.50.',
    explanation: 'Filtra na tabela tab_linha todas as linhas com tarifa de R$ 5,50.',
    answerSql: `select cd_linha, vl_tarifa from tab_linha where vl_tarifa = '5.50';`,
  },
  {
    id: 'v',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'v. Quais linhas são operadas especificamente pela empresa "Piracicabana"?',
    badge: "LIKE '%PIRACICABANA%'",
    hint: "Una tab_linha tl, tab_operadora_linha tol e tab_operadora too filtrando too.nm_operadora like '%PIRACICABANA%'.",
    explanation: 'Cruza linhas e operadoras filtrando pelo padrão textual PIRACICABANA.',
    answerSql: `select cd_linha, nm_operadora from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora and too.nm_operadora like '%PIRACICABANA%';`,
  },
  {
    id: 'w',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'w. Quais linhas contêm a palavra "Gama" em sua nomenclatura?',
    badge: "LIKE '%GAMA%'",
    hint: "Selecione cd_linha e tx_linha de tab_linha onde tx_linha like '%GAMA%'.",
    explanation: 'Busca textual com curingas sobre a coluna tx_linha.',
    answerSql: `select cd_linha, tx_linha from tab_linha where tx_linha like '%GAMA%';`,
  },
  {
    id: 'x',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'x. Quais linhas do sistema possuem operação compartilhada (mais de uma empresa operando)?',
    badge: 'GROUP BY + HAVING COUNT > 1',
    hint: 'Una tab_linha tl, tab_operadora_linha tol e tab_operadora too, agrupe por tl.cd_linha e filtre com having count(distinct too.nm_operadora) > 1.',
    explanation: 'Agrupa por código da linha e filtra apenas aquelas associadas a mais de uma operadora distinta.',
    answerSql: `select cd_linha from tab_linha tl, tab_operadora_linha tol, tab_operadora too where tl.id_linha = tol.id_linha and tol.id_operadora = too.id_operadora group by tl.cd_linha having count(distinct too.nm_operadora) > 1;`,
  },
  {
    id: 'y',
    part: 'parte3',
    partLabel: 'Parte III • Cruzamentos & BI',
    points: 4,
    title: 'y. Quais linhas compõem o sistema noturno e operam de madrugada (com partidas entre 00h00 e 04h00)?',
    badge: 'BETWEEN 0 AND 400',
    hint: 'Una tab_linha tl, tab_operadora_linha tol e tab_horario th onde th.hr_prevista between 0 and 400.',
    explanation: 'Filtra a coluna numérica hr_prevista (formato HHMM) no intervalo fechado entre 0 e 400 (00h00 às 04h00).',
    answerSql: `select cd_linha, hr_prevista from tab_linha tl, tab_operadora_linha tol, tab_horario th where tl.id_linha = tol.id_linha and tol.id_operadora_linha = th.id_operadora_linha and th.hr_prevista between 0 and 400;`,
  },
];
