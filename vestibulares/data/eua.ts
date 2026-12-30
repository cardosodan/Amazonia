import type { DadosFicha } from "./fichas";
import type { Instituicao } from "./instituicoes";
import type { Exame, OndeResultado } from "@/lib/types";

/**
 * Universidades dos EUA que aceitam o Michigan English Test (MET) na graduação.
 * Conferido em 30/12/2026. Lidas direto no site: Central, Western, Wayne State, Georgia State e a
 * taxa da Ann Arbor. Flint, Dearborn e Eastern bloqueiam acesso automático: os dados vieram do
 * resumo das páginas oficiais na busca.
 */
interface Eua {
  id: string;
  nome: string;
  sigla: string;
  cidade: string;
  /** Nota mínima do MET para entrar direto. */
  met: number;
  /** Em dólar. */
  taxa: number;
  taxaObs: string;
  isencao: NonNullable<DadosFicha["isencao"]>;
  /** Último dia da inscrição para quem precisa de visto. */
  fim: string;
  prazoObs: string;
  /** Já está no ciclo seguinte: dia em que a inscrição deve abrir. As datas são estimadas. */
  abre2028?: string;
  /** Custo de um ano, com moradia e comida. */
  custoAno?: string;
  bolsa: string;
  cursos: string[];
  /** O que pode tirar a pessoa da seleção. */
  atencao?: string;
  site: string;
}

export const CICLO_EUA = "Ingresso em agosto de 2027 (EUA)";
const CICLO_EUA_2028 = "Ingresso em agosto de 2028 (EUA)";
export const cicloEua = (u: Eua) => (u.abre2028 ? CICLO_EUA_2028 : CICLO_EUA);
const SEM_ISENCAO = { tem: "sem-dado" as const, quem: "Não achamos regra de isenção. Dá para pedir por e-mail à universidade." };

export const EUA_MET: Eua[] = [
  {
    id: "umflint", nome: "University of Michigan-Flint", sigla: "UM-Flint", cidade: "Flint, Michigan", met: 53,
    taxa: 0, taxaObs: "Grátis no site da própria universidade", isencao: { tem: "gratis", quem: "Ninguém paga para se inscrever." },
    fim: "2028-07-01", abre2028: "2027-08-02", prazoObs: "Estimativa pelo calendário deste ano. Para as maiores bolsas, é preciso ser admitido até 01/03. Para entrar em 2027, a inscrição ainda aceita estrangeiros até 01/07/2027.",
    atencao: "A confirmação de identidade só aceitou passaporte: tire o seu antes de se inscrever.",
    custoAno: "cerca de US$ 45 mil", bolsa: "Até US$ 10 mil por ano, segundo a página de bolsas (a de estrangeiros fala em até US$ 5 mil). Há poucas bolsas cheias, e falta confirmar se valem para estrangeiros.",
    cursos: ["Computer Science", "Mechanical Engineering"], site: "https://www.umflint.edu/admissions/international-students/first-year-international-students/",
  },
  {
    id: "umdearborn", nome: "University of Michigan-Dearborn", sigla: "UM-Dearborn", cidade: "Dearborn, Michigan", met: 57,
    taxa: 0, taxaObs: "Grátis", isencao: { tem: "gratis", quem: "Ninguém paga para se inscrever." },
    fim: "2027-07-01", prazoObs: "Prazo de quem precisa de visto. A universidade recomenda se inscrever até 01/04.",
    bolsa: "De US$ 5 mil a US$ 12,5 mil por ano, pela média escolar. Não inclui moradia.",
    cursos: ["Computer and Information Science", "Software Engineering", "Computer Engineering", "Electrical Engineering", "Mechanical Engineering"],
    site: "https://umdearborn.edu/admissions-aid/international-applicants/international-first-year-admissions",
  },
  {
    id: "wayne", nome: "Wayne State University", sigla: "Wayne State", cidade: "Detroit, Michigan", met: 64,
    taxa: 0, taxaObs: "Grátis com o código WSU2027. Sem ele, são US$ 25", isencao: { tem: "gratis", quem: "Use o código WSU2027 na hora de pagar." },
    fim: "2027-08-01", prazoObs: "Prazo para entrar no outono americano. O das bolsas por mérito era 01/12.",
    bolsa: "Tem bolsas por mérito abertas a estrangeiros, mas o prazo para entrar em 2027 passou em 01/12.",
    cursos: ["Computer Science", "Civil Engineering", "Electrical Engineering", "Mechanical Engineering"], site: "https://wayne.edu/apply",
  },
  {
    id: "eastern-michigan", nome: "Eastern Michigan University", sigla: "Eastern Michigan", cidade: "Ypsilanti, Michigan", met: 53,
    taxa: 35, taxaObs: "Valor de um documento antigo. Confirme antes de pagar", isencao: SEM_ISENCAO,
    fim: "2027-06-24", prazoObs: "Os documentos financeiros vão até 08/07.",
    bolsa: "Até US$ 7 mil por ano, sendo US$ 2 mil para moradia. Pede SAT ou ACT.",
    cursos: ["Computer Science", "Electrical and Computer Engineering"], site: "https://www.emich.edu/admissions/international/undergraduates/index.php",
  },
  {
    id: "central-michigan", nome: "Central Michigan University", sigla: "Central Michigan", cidade: "Mount Pleasant, Michigan", met: 52,
    taxa: 55, taxaObs: "Não devolvem", isencao: SEM_ISENCAO,
    fim: "2027-05-15", prazoObs: "Prazo de preferência para começar em agosto.",
    custoAno: "US$ 41.246", bolsa: "Média 3,3 ou mais: paga a mensalidade de quem mora lá (cerca de US$ 9 mil a menos por ano). A Centralis, com moradia, fechou em 02/11 e é só para quem ainda está no ensino médio.",
    cursos: ["Computer Science", "Computer Engineering", "Electrical Engineering", "Mechanical Engineering"], site: "https://www.cmich.edu/international-admissions/undergraduate/apply-international-freshman",
  },
  {
    id: "georgia-state", nome: "Georgia State University", sigla: "Georgia State", cidade: "Atlanta, Geórgia", met: 55,
    taxa: 60, taxaObs: "Não devolvem", isencao: SEM_ISENCAO,
    fim: "2027-05-01", prazoObs: "Os documentos vão até 01/06.",
    atencao: "Exige SAT ou ACT para entrar no campus de Atlanta. Sem essa nota, não pague a taxa.",
    bolsa: "O prazo das bolsas principais passou em 15/11.",
    cursos: ["Computer Science"], site: "https://admissions.gsu.edu/bachelors-degree/apply/int-first-years/",
  },
  {
    id: "western-michigan", nome: "Western Michigan University", sigla: "Western Michigan", cidade: "Kalamazoo, Michigan", met: 48,
    taxa: 100, taxaObs: "Não devolvem", isencao: SEM_ISENCAO,
    fim: "2027-06-01", prazoObs: "Prazo para começar em agosto.",
    custoAno: "US$ 37.250 (engenharia: US$ 38.860)", bolsa: "Até US$ 10 mil por ano para estrangeiros, só na mensalidade.",
    cursos: ["Computer Science", "Civil Engineering", "Computer Engineering", "Electrical Engineering", "Mechanical Engineering"], site: "https://wmich.edu/international/apply",
  },
  {
    id: "umich", nome: "University of Michigan (Ann Arbor)", sigla: "Michigan (Ann Arbor)", cidade: "Ann Arbor, Michigan", met: 64,
    taxa: 75, taxaObs: "Não paga quem já se inscreveu na Flint ou na Dearborn", isencao: { tem: "sim", quem: "Quem já se inscreveu na UM-Flint ou na UM-Dearborn. Fora isso, estrangeiros normalmente não conseguem." },
    fim: "2027-02-01", prazoObs: "Regular Decision, pelo Common App. É a mais concorrida da lista.",
    bolsa: "Quase nenhuma para estrangeiros.",
    cursos: ["Computer Science", "Civil Engineering", "Computer Engineering", "Electrical Engineering", "Mechanical Engineering"], site: "https://admissions.umich.edu/apply/international-applicants/requirements-deadlines",
  },
];

const RESPOSTA = "Cada um recebe a resposta por e-mail, sem dia certo";
const DINHEIRO = "Ser aceito não paga a faculdade. Para o visto, é preciso provar que tem o dinheiro do 1º ano, somando bolsa e família.";

export const EXAMES_EUA: Exame[] = EUA_MET.map((u) => ({
  id: u.id,
  nome: u.nome,
  instituicao: u.cidade,
  categoria: "internacional",
  cidades: [u.cidade],
  prova: "online",
  resumo: `Seleção pelo histórico escolar, sem prova. Aceita o MET com nota ${u.met} ou mais.`,
  formato: `Histórico escolar e prova de inglês. No MET, o mínimo é ${u.met}, em teste feito há menos de 2 anos.`,
  ingresso: ["Histórico escolar", "Inglês (MET)"],
  cursos: u.cursos,
  taxa: u.taxa,
  moeda: "USD",
  taxaObs: u.taxaObs,
  quemPode: `Quem terminou o ensino médio e tem ${u.met} ou mais no MET.${u.atencao ? ` ${u.atencao}` : ""}`,
  antesDePagar: [...(u.atencao ? [u.atencao] : []), DINHEIRO, `Bolsa: ${u.bolsa}`, ...(u.custoAno ? [`Um ano lá custa ${u.custoAno}, com moradia e comida.`] : [])],
  passoAPasso: [
    { texto: "Abra a página da universidade, clique em Apply e crie a conta.", link: { nome: "Página para estrangeiros", url: u.site } },
    { texto: `Escolha calouro (First-Year, Freshman ou First Time in College), estrangeiro (International) e entrada em Fall ${u.abre2028 ? 2028 : 2027}.` },
    { texto: "Envie o histórico escolar com tradução para o inglês, o resultado do MET e a cópia do passaporte." },
    { texto: "Assine com o nome igual ao do passaporte e envie. Depois, olhe o e-mail: podem pedir mais documentos." },
  ],
  periodo: [{ etapa: "Inscrições", quando: "até o meio do ano" }, { etapa: "Aulas", quando: "fim de agosto" }],
  dicas: [DINHEIRO, `Bolsa: ${u.bolsa}`, ...(u.custoAno ? [`Custo de um ano, com moradia e comida: ${u.custoAno}.`] : []), "Confira no site se o curso que você quer está aberto a estrangeiros."],
  site: u.site,
  eventos: [],
  janelas: [{ ciclo: cicloEua(u), ini: u.abre2028, fim: u.fim, confirmada: !u.abre2028, obs: u.prazoObs }],
}));

export const INSTITUICOES_EUA: Instituicao[] = EUA_MET.map((u) => ({
  id: u.id, nome: u.nome, sigla: u.sigla, tipo: "internacional", cidade: u.cidade, uf: "US", regiao: "Exterior",
  ingresso: ["Histórico escolar", `MET ${u.met}+`], custo: 4, cursos: u.cursos,
  destaque: `Aceita o Michigan English Test, com nota ${u.met} ou mais.`,
  bolsas: u.bolsa, site: u.site, exames: [u.id],
}));

export const chaveEua = (id: string) => `j27-eua-${id}`;
const por = <T,>(f: (u: Eua) => T): Record<string, T> => Object.fromEntries(EUA_MET.map((u) => [chaveEua(u.id), f(u)]));

export const PARA_EXAME_EUA = por((u): [string, string] => [u.id, cicloEua(u)]);
const onde = (u: Eua): OndeResultado => ({ url: u.site, como: "Por e-mail e na conta que você criou no site da universidade" });
export const RESULTADOS_EUA = por((u) => ({ nome: u.sigla, onde: onde(u), lista: [], semDia: RESPOSTA }));
export const ONDE_EUA = Object.fromEntries(EUA_MET.map((u) => [u.id, { ...onde(u), semDia: RESPOSTA }]));
export const FICHAS_EUA: Record<string, DadosFicha> = por((u) => ({
  enem: "sem-enem", vale: `Histórico escolar e inglês (MET ${u.met} ou mais)`,
  taxa: u.taxa ? `US$ ${u.taxa}` : "Grátis", como: "A universidade avalia o histórico escolar. Não tem prova.",
  isencao: u.isencao,
}));

/** Datas que valem antes do fim da inscrição. */
export const LEMBRETES_EUA = [
  { id: "umdearborn", data: "2027-04-01", titulo: "Último dia recomendado para se inscrever", dica: "É grátis. Quem precisa de visto ainda pode até 01/07." },
] as const;

/** Para quem deixar para entrar em agosto de 2028: começar cedo é o que abre as bolsas. Datas pelo calendário de 2026. */
export const LEMBRETES_EUA_2028 = [
  { id: "abre", data: "2027-08-02", titulo: "Veja se abriram as inscrições para 2028", dica: "Quem se inscreve cedo concorre a mais bolsas. O MET vale 2 anos: confira se o seu ainda serve." },
  { id: "annarbor", data: "2027-10-18", titulo: "Ann Arbor: a primeira rodada deve fechar em 01/11", dica: "Pede 64 no MET e custa US$ 75." },
  { id: "wayne", data: "2027-11-16", titulo: "Wayne State: o prazo da bolsa por mérito deve fechar em 01/12", dica: "Pede 64 no MET. Veja se há código para não pagar a taxa." },
  { id: "outras", data: "2027-12-01", titulo: "Dearborn, Central, Western e Eastern: inscreva-se até janeiro", dica: "Assim dá tempo de ser aceito antes de as bolsas acabarem." },
] as const;

/** A Flint, que ficou para agosto de 2028. */
export const LEMBRETES_FLINT = [
  { id: "passaporte", data: "2027-07-05", titulo: "Hora de tirar o passaporte", dica: "A inscrição só aceita passaporte para confirmar a identidade. Em dezembro de 2026, ele custava R$ 257,25 e saía em 6 a 10 dias úteis depois do atendimento." },
  { id: "abre", data: "2027-08-02", titulo: "Veja se abriu a inscrição para agosto de 2028", dica: "É grátis. Pergunte por e-mail (international.flint@umich.edu) se uma inscrição feita para 2027 pode passar para 2028 e se há bolsa cheia para estrangeiros." },
  { id: "inscrever", data: "2027-10-04", titulo: "Boa hora para se inscrever", dica: "Quem se inscreve cedo concorre a mais bolsas. Tenha em mãos o passaporte, o histórico em inglês e um MET com menos de 2 anos." },
  { id: "docs", data: "2028-01-10", titulo: "Confira se não falta nenhum documento", dica: "Sem o histórico em inglês, a universidade não avalia você." },
  { id: "admitido", data: "2028-03-01", titulo: "Último dia para ser admitido e concorrer às maiores bolsas", dica: "Não respondeu ainda? Escreva para international.flint@umich.edu." },
] as const;
