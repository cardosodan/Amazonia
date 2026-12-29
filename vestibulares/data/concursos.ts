/**
 * Concursos públicos que pedem só ensino médio ou aceitam técnico em
 * mecatrônica. Nada de nível superior, e só entra quem aplica a prova em
 * Manaus. Datas e valores tirados dos editais, lidos em 28 e 29/12/2026; quando
 * alguma coisa não foi confirmada, `falta` diz o quê. Horários de Manaus.
 */
export interface Concurso {
  /** Começa com "conc-": é a chave da marca "Já fiz" e dos lembretes. */
  id: string;
  nome: string;
  cargo: string;
  pede: "medio" | "tecnico";
  /** Tem vaga para trabalhar em Manaus? Separa as duas partes da página. */
  manaus: boolean;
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
  /** Último dia do pedido de isenção, quando ele acaba antes da inscrição. */
  isencaoAte?: string;
  /** Dia em que sai a resposta do pedido de isenção, para quem se inscreveu. */
  isencaoSai?: string;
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
const ISENCAO_FECHADA = "O prazo do pedido já acabou.";

/** A página ordena pelo dia em que as inscrições fecham. */
export const CONCURSOS: Concurso[] = [
  {
    id: "conc-seduc", nome: "Seduc-AM", cargo: "Assistente Técnico", pede: "medio", manaus: true, onde: "Manaus e interior, 30 horas por semana",
    salario: 2512.38, extras: "Auxílio-alimentação de R$ 500 e, em Manaus, auxílio-transporte de R$ 220", vagas: "482. Na cidade de Manaus são 133 (106 na ampla concorrência)",
    abre: "2026-12-29", abreEm: "2026-12-29T09:00:00-04:00", fecha: "2027-01-25", taxa: 50.5, pagaAte: "2027-01-27",
    isencao: "Até 08/01, no próprio site da inscrição. Vale sem CadÚnico para quem está sem emprego: quem não tem carteira de trabalho manda só a declaração assinada (Modelo 2, última página do edital). Também vale para CadÚnico, doador de sangue e mesário, entre outros.",
    isencaoAte: "2027-01-08", isencaoSai: "2027-01-15",
    prova: { data: "2027-03-21", onde: "Manaus e os outros 61 municípios do Amazonas. Das 13h às 16h30" }, questoes: "40 questões, sem redação: 20 são de conhecimentos específicos e valem o dobro. É preciso fazer pelo menos metade dos pontos",
    resultado: { data: "2027-04-23", texto: "Saem as notas da prova. O resultado final sai em 16/08.", url: "https://www.cesgranrio.org.br" },
    bom: "133 vagas em Manaus. Quem está sem emprego pode pedir isenção até 08/01", destaque: true,
    alerta: "Na inscrição, escolha Manaus sem comunidade: é a opção das 133 vagas. As de Manaus com “Comunidade Três Unidos” e com “Unidades prisionais e socioeducativas” têm só 1 vaga cada.",
    nota: "Também há vaga de Merendeiro: 120 na cidade de Manaus, R$ 2.153,45 e taxa de R$ 38,89. As provas são no mesmo horário, então só dá para fazer uma.",
    falta: "A hora em que a inscrição fecha no dia 25/01 e se a isenção por desemprego vale para quem nunca trabalhou. Pergunte à Cesgranrio: 0800 701 2028.",
    inscricao: "https://www.cesgranrio.org.br", edital: "https://dhg1h5j42swfq.cloudfront.net/2026/12/29011043/concurso-seduc-am-edital-1.pdf",
  },
  {
    id: "conc-bcb", nome: "Banco Central", cargo: "Técnico", pede: "medio", manaus: false, onde: "10 capitais, entre elas São Paulo",
    salario: 8300, vagas: "50 (31 na ampla concorrência)",
    abre: "2027-01-04", abreEm: "2027-01-04T15:00:00-04:00", fecha: "2027-02-04", fechaEm: "2027-02-04T17:00:00-04:00", taxa: 70, pagaAte: "2027-02-05",
    isencao: "De 04/01 a 06/01 às 17h, só para quem está no CadÚnico ou é doador de medula óssea.",
    prova: { data: "2027-04-11", onde: "Todas as capitais, com Manaus" }, questoes: "80 questões e uma redação de 20 a 30 linhas, em 5h30",
    nota: "A prova é no mesmo dia da do sargento da Aeronáutica (EAGS): só dá para fazer uma.",
    resultado: { texto: "O edital não traz a data. Sai na página da FGV.", url: "https://conhecimento.fgv.br/concursos/bcb26/tecnico" },
    bom: "Maior salário da lista, com prova em Manaus", destaque: true,
    alerta: "É o Banco Central que decide a cidade: Belém, Belo Horizonte, Brasília, Curitiba, Fortaleza, Porto Alegre, Recife, Rio, Salvador ou São Paulo.",
    inscricao: "https://conhecimento.fgv.br/concursos/bcb26", edital: "https://conhecimento.fgv.br/sites/default/files/concursos/edital-tecnico_bcn-2026.pdf",
  },
  {
    id: "conc-eags", nome: "Aeronáutica", cargo: "Sargento especialista (EAGS): Eletricidade", pede: "tecnico", manaus: false, onde: "Curso de 1 ano em Guaratinguetá (SP), em regime de internato, e depois em qualquer estado",
    salario: 4177, extras: "Alojamento, alimentação, fardamento e assistência médica durante o curso", vagas: "20 de Eletricidade (14 na ampla concorrência)",
    fecha: "2027-01-05", fechaEm: "2027-01-05T14:00:00-04:00", taxa: 100, pagaAte: "2027-01-19",
    isencao: "Aberta até 05/01 às 14h. Vale também sem CadÚnico, para quem não tem trabalho remunerado: preencha a declaração na inscrição e mande os comprovantes para isencao.eear@fab.mil.br.",
    isencaoSai: "2027-01-08",
    prova: { data: "2027-04-11", onde: "16 cidades, com Manaus" }, questoes: "Prova escrita e depois saúde, teste físico, psicológico e prova prática",
    resultado: { data: "2027-05-14", texto: "1º resultado. O final das provas escritas sai em 21/05.", url: "https://www.fab.mil.br/eear" },
    bom: "Aceita técnico em mecatrônica, tem prova em Manaus e a isenção ainda está aberta", destaque: true,
    alerta: "Escolha a especialidade Eletricidade: a de Eletrônica não aceita mecatrônica. O curso técnico precisa ter 1.200 horas. Idade: de 17 a 24 anos até o fim de 2028. A prova é no mesmo dia da do Banco Central.",
    nota: "O salário é o de quem já se formou. Durante o curso, é menor.",
    inscricao: "https://ingresso.eear.fab.mil.br", edital: `${ACHE}/65673/edital.pdf`,
  },
  {
    id: "conc-pmsp", nome: "Polícia Militar de São Paulo", cargo: "Soldado", pede: "medio", manaus: false, onde: "Estado de São Paulo",
    salario: 5482.51, vagas: "2.000",
    fecha: "2027-01-07", taxa: 110, isencao: ISENCAO_FECHADA,
    prova: { data: "2027-02-28", onde: "37 cidades de SP e 14 em outros estados, com Manaus. À tarde" }, questoes: "60 questões e uma redação. Depois, teste físico, saúde e psicológico",
    resultado: { texto: "O edital não traz a data.", url: "https://www.vunesp.com.br" },
    bom: "2.000 vagas, com prova em Manaus", destaque: true,
    alerta: "Precisa ter carteira de motorista (B a E) na entrega dos documentos, altura mínima de 1,60 m (homem) ou 1,55 m (mulher) e de 17 a 30 anos.",
    nota: "O PDF do edital traz o prazo antigo, de 22/12. Uma retificação prorrogou até 07/01.",
    falta: "O último dia para pagar a taxa. Confira no boleto.",
    inscricao: "https://www.vunesp.com.br", edital: `${ACHE}/65091/edital-concurso-pm-sp-4-321-2026-soldado.pdf`,
  },
  {
    id: "conc-smv", nome: "Marinha (SMV)", cargo: "Cabo temporário: Mecânica ou Motores", pede: "tecnico", manaus: true, onde: "Manaus",
    salario: 3835.42, vagas: "Em Manaus: 2 de Mecânica (1 na ampla concorrência) e 7 de Motores (4 na ampla concorrência)",
    fecha: "2027-02-03", fechaEm: "2027-02-03T22:59:59-04:00", taxa: 75, pagaAte: "2027-02-04", isencao: ISENCAO_FECHADA,
    prova: { data: "2027-03-14", onde: "Na região do 9º Distrito Naval, com sede em Manaus. O endereço sai em 26/02" }, questoes: "40 questões de Português, em 3 horas. Depois, títulos, saúde e teste físico",
    resultado: { data: "2027-05-05", texto: "Notas da prova.", url: "https://www.marinha.mil.br/com9dn" },
    bom: "Vaga em Manaus para nível técnico",
    alerta: "O edital não diz se aceita técnico em mecatrônica nessas vagas: pergunte ao 9º Distrito Naval antes de pagar. O trabalho é temporário, por até 8 anos.",
    nota: "De 18 a 40 anos. O salário é o da notícia (o edital não traz o valor) e começa depois da formação inicial. Antes disso, é menor.",
    inscricao: "https://www.marinha.mil.br/com9dn", edital: "https://blog-preparatorio-static.infra.grancursosonline.com.br/wp-content/uploads/2026/12/22130205/edital-smvpraca-dn9-2026.pdf",
  },
  {
    id: "conc-eam", nome: "Marinha (Aprendizes)", cargo: "Aprendiz-Marinheiro", pede: "medio", manaus: false, onde: "Curso de 1 ano no CE, ES, PE ou SC, em regime de internato",
    salario: 1424.26, extras: "Alimentação, uniforme e assistência médica", vagas: "1.000: 840 para homens e 160 para mulheres",
    abre: "2027-01-25", abreEm: "2027-01-25T07:00:00-04:00", fecha: "2027-02-24", fechaEm: "2027-02-24T22:59:59-04:00", taxa: 56, pagaAte: "2027-02-25",
    isencao: "De 25/01 a 29/01, só para quem está no CadÚnico ou é doador de medula óssea.",
    prova: { data: "2027-04-25", onde: "Várias cidades, com Manaus" }, questoes: "50 questões. Depois, saúde, teste físico e psicológico",
    resultado: { texto: "Data não conferida. O gabarito sai em 27/04.", url: "https://www.marinha.mil.br/sspm/" },
    bom: "1.000 vagas, com prova em Manaus",
    alerta: "Precisa ter de 18 a 21 anos em 30/06/2028 e altura entre 1,54 m e 2 m.",
    nota: "O valor é a ajuda paga durante o curso. O salário sobe depois da formatura.",
    inscricao: "https://www.marinha.mil.br/sspm/", edital: `${ACHE}/65724/edital-cpaeam-2027.pdf`,
  },
];

/** Ainda sem edital. Nada de lembrete: não há data. */
export const PREVISTOS: { nome: string; cargo: string; manaus: boolean; situacao: string; url: string }[] = [
  { nome: "Prefeitura de Manaus (Implurb)", cargo: "nível médio e superior", manaus: true, situacao: "64 vagas, autorizado em 04/12/2026. Ainda sem banca e sem data.", url: "https://blog.grancursosonline.com.br/concurso-implurb-manaus-am/" },
  { nome: "Tribunal de Justiça do Amazonas", cargo: "Assistente Judiciário", manaus: true, situacao: "A banca deve ser contratada em setembro de 2027. O último edital, de 2019, pagava a partir de R$ 4.558,34.", url: "https://concursos.estrategia.com/portal/concurso-tj-am/" },
  { nome: "Ministério Público de São Paulo", cargo: "Oficial de Promotoria I", manaus: false, situacao: "Autorizado em novembro de 2026, para cadastro de reserva. Salário de R$ 5.429,56. Ainda sem banca.", url: "https://www.acheconcursos.com.br/noticias/concurso-mp-sp-2027-autorizado-para-oficial-de-promotoria-94510" },
  { nome: "Banco do Brasil", cargo: "Escriturário", manaus: false, situacao: "O banco descartou edital em 2026. É esperado para 2027, sem data nem cidades definidas.", url: "https://www.acheconcursos.com.br/noticias/banco-do-brasil-descarta-concurso-esse-ano-e-edital-so-deve-sair-em-2027-92596" },
];

const DE = new Map(CONCURSOS.map((c) => [c.id, c]));
export const ehConcurso = (id: string) => DE.has(id);
