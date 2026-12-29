/**
 * Concursos públicos que pedem só ensino médio ou aceitam técnico em
 * mecatrônica. Nada de nível superior, polícia, forças armadas ou guarda
 * municipal. Datas e valores tirados dos editais, lidos em 28/12/2026; quando
 * alguma coisa não foi confirmada, `falta` diz o quê. Horários de Manaus.
 */
export interface Concurso {
  /** Começa com "conc-": é a chave da marca "Já fiz" e dos lembretes. */
  id: string;
  nome: string;
  cargo: string;
  pede: "medio" | "tecnico";
  /** Estados onde se trabalha. "BR" aparece em qualquer estado do filtro. */
  ufs: string[];
  onde: string;
  /** Salário inicial em reais. */
  salario?: number;
  extras?: string;
  vagas: string;
  /** Abertura das inscrições, para os que ainda não abriram quando entraram no site. */
  abre?: string;
  abreEm?: string;
  fecha: string;
  fechaEm?: string;
  taxa?: number;
  pagaAte?: string;
  isencao: string;
  prova?: { data: string; onde: string };
  questoes?: string;
  resultado: { data?: string; texto: string; url: string };
  /** O que pode fazer a pessoa desistir: aparece antes de tudo. */
  alerta?: string;
  /** Prova em Manaus, vaga na capital de SP…: o motivo de olhar este primeiro. */
  bom?: string;
  /** Datas que mudaram depois do PDF do edital. */
  nota?: string;
  /** O que o edital não diz ou não foi possível conferir. */
  falta?: string;
  inscricao: string;
  edital?: string;
  /** Lembrete próprio para todo mundo. Os outros entram num aviso só por dia. */
  destaque?: boolean;
}

export const CICLO_CONCURSO = "Concurso 2027";

const ACHE = "https://www.acheconcursos.com.br/imagens/anexo";
const FCC = "https://www.concursosfcc.com.br/concursos";
const ISENCAO_FECHADA = "O prazo do pedido já acabou.";

/** Na ordem em que as inscrições fecham. */
export const CONCURSOS: Concurso[] = [
  {
    id: "conc-dpe-am", nome: "Defensoria Pública do Amazonas", cargo: "Assistente Técnico Administrativo", pede: "medio", ufs: ["AM"], onde: "Interior do Amazonas",
    salario: 4713.02, vagas: "1 em Manacapuru; nas outras cidades, só cadastro de reserva",
    fecha: "2027-01-04", fechaEm: "2027-01-04T22:59:59-04:00", taxa: 100, pagaAte: "2027-01-05", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-07", onde: "Na cidade do interior que você escolher" }, questoes: "60 questões em 3 horas",
    resultado: { data: "2027-04-13", texto: "Resultado das provas. O final sai em 23/07.", url: `${FCC}/dpeam124/index.html` },
    alerta: "Este cargo não tem vaga em Manaus. As cidades são Manacapuru, Iranduba, Itacoatiara, Parintins, Tefé, Coari, Maués, Tabatinga, Benjamin Constant, Eirunepé, Lábrea e São Gabriel da Cachoeira.",
    inscricao: `${FCC}/dpeam124/index.html`, edital: `${ACHE}/65047/edital.pdf`,
  },
  {
    id: "conc-ifsp", nome: "IFSP", cargo: "Técnico de Laboratório: Mecatrônica", pede: "tecnico", ufs: ["SP"], onde: "Boituva",
    salario: 3181.39, extras: "R$ 1.192 de alimentação", vagas: "1, reservada para pessoas pretas e pardas",
    fecha: "2027-01-04", taxa: 120, pagaAte: "2027-01-05", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-01-31", onde: "São Paulo, à tarde" }, questoes: "25 básicas e 25 de mecatrônica (peso 2), em 4 horas",
    resultado: { data: "2027-02-17", texto: "Resultado da prova. O final sai em 30/03.", url: "https://concursopublico.ifsp.edu.br/editais/edital-2142026-t%C3%A9cnico-administrativos" },
    alerta: "A única vaga é da cota racial. Quem não usa a cota só entra na lista de espera, que tem até 5 nomes e pode ser chamada por outros institutos federais.",
    falta: "O edital não diz a hora em que a inscrição fecha em 04/01.",
    inscricao: "https://concursopublico.ifsp.edu.br/editais/edital-2142026-t%C3%A9cnico-administrativos", edital: "https://concursopublico.ifsp.edu.br/sites/default/files/arquivos/edital-214-2026-tecnico-administrativos-suap.pdf",
  },
  {
    id: "conc-dpe-pb", nome: "Defensoria Pública da Paraíba", cargo: "Técnico da Defensoria", pede: "medio", ufs: ["PB"], onde: "Paraíba",
    salario: 4042.5, vagas: "9 no total",
    fecha: "2027-01-04", fechaEm: "2027-01-04T22:59:59-04:00", taxa: 103, pagaAte: "2027-01-05", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-02-28", onde: "João Pessoa" }, questoes: "20 gerais e 40 específicas (peso 2), em 3 horas",
    resultado: { data: "2027-04-28", texto: "Resultado das provas. O final sai em 18/08.", url: `${FCC}/dpepb126/index.html` },
    nota: "O PDF do edital traz datas antigas. Aqui estão as da retificação, que fica na página da FCC.",
    inscricao: `${FCC}/dpepb126/index.html`, edital: `${ACHE}/64438/edital-de-abertura-dpepb-16-09-2026.pdf`,
  },
  {
    id: "conc-furg", nome: "FURG", cargo: "Técnico de Laboratório: Automação Industrial", pede: "tecnico", ufs: ["RS"], onde: "Rio Grande",
    salario: 3181.39, extras: "R$ 1.192 de alimentação", vagas: "1",
    fecha: "2027-01-04", fechaEm: "2027-01-04T22:59:59-04:00", taxa: 90, pagaAte: "2027-01-05", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-21", onde: "Rio Grande" },
    resultado: { texto: "O edital não traz a data.", url: "http://progep.furg.br/bin/edital/index.php" },
    alerta: "Pede técnico “na área” de automação industrial e não cita mecatrônica. Pergunte à universidade antes de pagar.",
    inscricao: "http://progep.furg.br/bin/edital/index.php", edital: `${ACHE}/65586/edital-furg-07-2026.pdf`,
  },
  {
    id: "conc-cetesb", nome: "CETESB", cargo: "Técnico Administrativo", pede: "medio", ufs: ["SP"], onde: "São Paulo e interior",
    salario: 5614.38, vagas: "17: 7 na Grande São Paulo e 10 no interior",
    fecha: "2027-01-11", fechaEm: "2027-01-11T22:59:59-04:00", taxa: 60, pagaAte: "2027-01-12", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-07", onde: "Só em cidades de SP, de manhã" }, questoes: "60 questões em 3 horas: 30 gerais e 30 específicas (peso 2)",
    resultado: { data: "2027-03-29", texto: "1º resultado. O definitivo sai em 15/04 e o final, em 18/05.", url: `${FCC}/cetes126/index.html` },
    bom: "7 vagas na Grande São Paulo. A prova é no mesmo dia da do Coren-SP, em outro turno", destaque: true,
    nota: "O PDF do edital traz datas antigas. Aqui estão as da retificação, que fica na página da FCC.",
    inscricao: `${FCC}/cetes126/index.html`, edital: `${ACHE}/65164/edital-concurso-cetesb-01-2026.pdf`,
  },
  {
    id: "conc-coren", nome: "Coren-SP", cargo: "Assistente Administrativo", pede: "medio", ufs: ["SP"], onde: "São Paulo",
    salario: 5389, extras: "R$ 756,38 de alimentação e R$ 69,27 por dia de refeição", vagas: "29 (18 na ampla concorrência) e 60 de reserva",
    fecha: "2027-01-11", fechaEm: "2027-01-11T22:00:00-04:00", taxa: 93.83, pagaAte: "2027-01-12", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-07", onde: "Só em cidades de SP, à tarde" }, questoes: "Certo ou errado e uma discursiva, em 4 horas",
    resultado: { data: "2027-03-31", texto: "1º resultado da objetiva. O da discursiva sai em 20/04 e 29/04.", url: "https://quadrix.org.br/informacoes/3075/" },
    bom: "29 vagas na capital de São Paulo. Dá para fazer a prova da CETESB de manhã", destaque: true,
    inscricao: "https://quadrix.org.br/informacoes/3075/", edital: `${ACHE}/65390/edital-coren-sp-2026.pdf`,
  },
  {
    id: "conc-confef", nome: "Conselho Federal de Educação Física", cargo: "Assistente Administrativo", pede: "medio", ufs: ["DF"], onde: "Brasília",
    salario: 4240, extras: "R$ 78,30 por dia de refeição", vagas: "10 (6 na ampla concorrência) e 90 de reserva",
    fecha: "2027-01-11", fechaEm: "2027-01-11T22:00:00-04:00", taxa: 60, pagaAte: "2027-01-12", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-07", onde: "Distrito Federal" },
    resultado: { data: "2027-03-31", texto: "1º resultado da objetiva. O da discursiva sai em 20/04 e 29/04.", url: "https://quadrix.org.br/informacoes/3077/" },
    inscricao: "https://quadrix.org.br/informacoes/3077/", edital: `${ACHE}/65482/edital-confef-2026.pdf`,
  },
  {
    id: "conc-taboao", nome: "Câmara de Taboão da Serra", cargo: "Auxiliar de Administração e outros", pede: "medio", ufs: ["SP"], onde: "Taboão da Serra, na Grande São Paulo",
    salario: 2674.27, vagas: "6 de Auxiliar de Administração, 5 de Recepcionista, 2 de Vigia e 1 de Almoxarife",
    extras: "Recepcionista e Vigia ganham R$ 2.111,27. Almoxarife ganha R$ 4.926,29",
    fecha: "2027-01-11", taxa: 68, pagaAte: "2027-01-12", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-02-28", onde: "Taboão da Serra" }, questoes: "50 questões em 3 horas",
    resultado: { data: "2027-03-22", texto: "1º resultado. O definitivo sai em 29/03.", url: "https://www.avancasp.org.br" },
    falta: "Há 1 vaga de Técnico de Manutenção (R$ 4.926,29) que pede técnico “na área”. O edital não diz se mecatrônica serve: pergunte à banca antes de pagar.",
    inscricao: "https://www.avancasp.org.br", edital: `${ACHE}/65651/edital.pdf`,
  },
  {
    id: "conc-scgas", nome: "SCGÁS", cargo: "Assistente Administrativo", pede: "medio", ufs: ["SC"], onde: "Florianópolis",
    salario: 4188.65, extras: "R$ 1.809,30 de alimentação, plano de saúde e participação nos resultados", vagas: "1 e cadastro de reserva",
    fecha: "2027-01-15", taxa: 95, pagaAte: "2027-01-15", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-02-14", onde: "Florianópolis" }, questoes: "50 questões em 4 horas",
    resultado: { data: "2027-03-10", texto: "1º resultado. O final sai em 17/03.", url: "https://www.scgas2027.ieses.org" },
    alerta: "Precisa ter carteira de motorista B para assumir. O boleto também vence em 15/01.",
    inscricao: "https://www.scgas2027.ieses.org", edital: `${ACHE}/65650/edital.pdf`,
  },
  {
    id: "conc-iff", nome: "IFFluminense", cargo: "Técnico em Educação: Física", pede: "tecnico", ufs: ["RJ"], onde: "Interior do Rio",
    salario: 3181.39, extras: "R$ 1.192 de alimentação", vagas: "3 (2 na ampla concorrência)",
    fecha: "2027-01-18", taxa: 95, pagaAte: "2027-01-19", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-04-04", onde: "Campos, Itaperuna, Macaé ou Cabo Frio" }, questoes: "Precisa de 60 dos 120 pontos",
    resultado: { data: "2027-04-19", texto: "1º resultado. O definitivo sai em 30/04 e o final, em 18/06.", url: "https://www.institutoaocp.org.br" },
    bom: "O edital aceita técnico em mecatrônica",
    inscricao: "https://www.institutoaocp.org.br", edital: `${ACHE}/65656/edital-ifflu-53-2026.pdf`,
  },
  {
    id: "conc-iff-adm", nome: "IFFluminense", cargo: "Técnico em Educação: Administrativa", pede: "medio", ufs: ["RJ"], onde: "Interior do Rio",
    salario: 3181.39, extras: "R$ 1.192 de alimentação", vagas: "26 (14 na ampla concorrência)",
    fecha: "2027-01-18", taxa: 95, pagaAte: "2027-01-19", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-04-04", onde: "Campos, Itaperuna, Macaé ou Cabo Frio" }, questoes: "Precisa de 60 dos 120 pontos",
    resultado: { data: "2027-04-19", texto: "1º resultado. O definitivo sai em 30/04 e o final, em 18/06.", url: "https://www.institutoaocp.org.br" },
    inscricao: "https://www.institutoaocp.org.br", edital: `${ACHE}/65656/edital-ifflu-53-2026.pdf`,
  },
  {
    id: "conc-crc-pe", nome: "CRC-PE", cargo: "Assistente Administrativo", pede: "medio", ufs: ["PE"], onde: "Recife",
    salario: 2673.1, extras: "R$ 42 por dia de refeição e plano de saúde", vagas: "1 e 49 de reserva",
    fecha: "2027-01-19", fechaEm: "2027-01-19T22:00:00-04:00", taxa: 70, pagaAte: "2027-01-20", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-04-04", onde: "Recife" },
    resultado: { data: "2027-04-28", texto: "1º resultado da objetiva. O da discursiva sai em 17/05 e 24/05.", url: "https://quadrix.org.br/informacoes/3074/" },
    alerta: "Só 1 vaga garantida. As outras 49 são cadastro de reserva.",
    inscricao: "https://quadrix.org.br/informacoes/3074/", edital: `${ACHE}/65597/edital-crc-pe-2026.pdf`,
  },
  {
    id: "conc-seduc", nome: "Seduc-AM", cargo: "Assistente Técnico e Merendeiro", pede: "medio", ufs: ["AM"], onde: "Manaus e interior",
    vagas: "482 de Assistente Técnico (135 em Manaus) e 295 de Merendeiro (122 em Manaus)",
    abre: "2026-12-29", abreEm: "2026-12-29T09:00:00-04:00", fecha: "2027-01-25", isencao: "Ainda não confirmada. Veja no edital assim que a inscrição abrir: esse prazo costuma ser de poucos dias.",
    resultado: { texto: "Data ainda não confirmada.", url: "https://www.cesgranrio.org.br" },
    bom: "Vagas em Manaus", destaque: true,
    falta: "O edital ainda não foi lido: estes dados são da notícia. Faltam taxa, salário atual, data da prova e do resultado. No concurso de 2018, o Assistente Técnico ganhava R$ 1.799,24.",
    inscricao: "https://www.cesgranrio.org.br",
  },
  {
    id: "conc-unesp", nome: "Unesp", cargo: "Assistente Administrativo II", pede: "medio", ufs: ["SP"], onde: "Bauru ou Dracena",
    salario: 6537.74, extras: "Vale alimentação e plano de saúde", vagas: "1 em cada cidade, em editais separados",
    fecha: "2027-01-26", fechaEm: "2027-01-26T22:59:59-04:00", taxa: 141, pagaAte: "2027-01-27", isencao: "Só havia desconto, e o prazo do pedido já acabou.",
    prova: { data: "2027-03-21", onde: "Bauru ou Dracena, à tarde" }, questoes: "60 questões e uma redação",
    resultado: { texto: "O edital deixa a data “a definir”. O gabarito sai em 24/03.", url: "https://www.vunesp.com.br" },
    alerta: "Só 1 vaga por cidade.",
    inscricao: "https://www.vunesp.com.br", edital: `${ACHE}/65630/edital-concurso-unesp-543-2026.pdf`,
  },
  {
    id: "conc-bcb", nome: "Banco Central", cargo: "Técnico", pede: "medio", ufs: ["BR"], onde: "10 capitais, entre elas São Paulo",
    salario: 8300, vagas: "50 (31 na ampla concorrência)",
    abre: "2027-01-04", abreEm: "2027-01-04T15:00:00-04:00", fecha: "2027-02-04", fechaEm: "2027-02-04T17:00:00-04:00", taxa: 70, pagaAte: "2027-02-05",
    isencao: "De 04/01 a 06/01 às 17h, só para quem está no CadÚnico ou é doador de medula óssea.",
    prova: { data: "2027-04-11", onde: "Todas as capitais, com Manaus" }, questoes: "80 questões e uma redação de 20 a 30 linhas, em 5h30",
    resultado: { texto: "O edital não traz a data. Sai na página da FGV.", url: "https://conhecimento.fgv.br/concursos/bcb26/tecnico" },
    bom: "Maior salário da lista, com prova em Manaus", destaque: true,
    alerta: "É o Banco Central que decide a cidade: Belém, Belo Horizonte, Brasília, Curitiba, Fortaleza, Porto Alegre, Recife, Rio, Salvador ou São Paulo.",
    inscricao: "https://conhecimento.fgv.br/concursos/bcb26", edital: "https://conhecimento.fgv.br/sites/default/files/concursos/edital-tecnico_bcn-2026.pdf",
  },
  {
    id: "conc-ifsudeste", nome: "IF Sudeste MG", cargo: "Assistente em Administração", pede: "medio", ufs: ["MG"], onde: "Rio Pomba, Barbacena, São João del-Rei ou Santos Dumont",
    salario: 3181.39, extras: "R$ 1.192 de alimentação", vagas: "5 (2 na ampla concorrência)",
    fecha: "2027-02-04", fechaEm: "2027-02-04T22:59:59-04:00", taxa: 130, pagaAte: "2027-02-05", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-21", onde: "Juiz de Fora, de manhã" },
    resultado: { data: "2027-04-13", texto: "1º resultado. O definitivo sai em 27/04 e o final, em 14/05.", url: "https://www.access.org.br" },
    inscricao: "https://www.access.org.br", edital: `${ACHE}/65602/edital-if-sudeste-mg-10-2026.pdf`,
  },
  {
    id: "conc-pinhais", nome: "Prefeitura de São José dos Pinhais", cargo: "Agente Administrativo", pede: "medio", ufs: ["PR"], onde: "São José dos Pinhais, ao lado de Curitiba",
    salario: 3563.92, extras: "Vale-alimentação e auxílio-transporte", vagas: "15 (12 na ampla concorrência)",
    fecha: "2027-02-11", taxa: 100, pagaAte: "2027-02-12", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-04-04", onde: "Curitiba, de manhã" }, questoes: "Objetiva e redação",
    resultado: { texto: "Data no cronograma da banca, que não foi conferido.", url: "https://www.institutoaocp.org.br" },
    inscricao: "https://www.institutoaocp.org.br", edital: `${ACHE}/65652/edital.pdf`,
  },
];

/** Ainda sem edital. Nada de lembrete: não há data. */
export const PREVISTOS: { nome: string; cargo: string; ufs: string[]; situacao: string; url: string }[] = [
  { nome: "Tribunal de Justiça do Amazonas", cargo: "Assistente Judiciário", ufs: ["AM"], situacao: "A banca deve ser contratada em setembro de 2027. O último edital, de 2019, pagava a partir de R$ 4.558,34.", url: "https://concursos.estrategia.com/portal/concurso-tj-am/" },
  { nome: "Ministério Público de São Paulo", cargo: "Oficial de Promotoria I", ufs: ["SP"], situacao: "Autorizado em novembro de 2026, para cadastro de reserva. Salário de R$ 5.429,56. Ainda sem banca.", url: "https://www.acheconcursos.com.br/noticias/concurso-mp-sp-2027-autorizado-para-oficial-de-promotoria-94510" },
  { nome: "Banco do Brasil", cargo: "Escriturário", ufs: ["BR"], situacao: "O banco descartou edital em 2026. É esperado para 2027, sem data.", url: "https://www.acheconcursos.com.br/noticias/banco-do-brasil-descarta-concurso-esse-ano-e-edital-so-deve-sair-em-2027-92596" },
];

export const UFS: [sigla: string, nome: string][] = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"], ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"], ["GO", "Goiás"],
  ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"], ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"], ["PE", "Pernambuco"], ["PI", "Piauí"],
  ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"], ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"], ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"],
];

const DE = new Map(CONCURSOS.map((c) => [c.id, c]));
export const ehConcurso = (id: string) => DE.has(id);
