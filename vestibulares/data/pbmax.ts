import type { DadosFicha } from "./fichas";
import type { Exame, OndeResultado } from "@/lib/types";

/**
 * PBMax, bolsa do Instituto Max Fabiani para quem começa a faculdade em 2027.
 * Página de pré-inscrição e edital de 2026 lidos em 31/12/2026. O edital de 2027 ainda não saiu.
 */
const PRE = "https://www.institutomaxfabiani.org.br/pre-inscricao-pbmax/";
const PAGINA = "https://www.institutomaxfabiani.org.br/pbmax/";
const EDITAL_2026 = "https://www.institutomaxfabiani.org.br/wp-content/uploads/2026/01/edital_pbmax.pdf";
export const CICLO_PBMAX = "Ingresso 2027";

export const EXAME_PBMAX: Exame = {
  id: "pbmax",
  nome: "PBMax (bolsa)",
  instituicao: "Instituto Max Fabiani",
  categoria: "nacional",
  cidades: ["Online"],
  prova: "online",
  resumo: "Bolsa de R$ 1.200 por mês até o fim do curso, com mentoria e apoio psicológico, para quem começa a faculdade no 1º semestre de 2027. São 30 bolsas no país.",
  formato: "Em 2026 contaram a nota do Enem, a renda da família e a carta de motivação. A faculdade precisava estar na lista do edital.",
  ingresso: ["Bolsa", "Enem"],
  cursos: ["Qualquer curso presencial"],
  taxa: 0,
  quemPode: "Baixa renda, primeira graduação, Enem feito nos últimos 3 anos e matrícula em curso presencial de uma faculdade da lista. O edital de 2026 não exigia escola pública nem dizia um limite de renda.",
  passoAPasso: [
    { texto: "Faça agora a pré-inscrição. Ela é grátis e só serve para avisarem quando a inscrição abrir.", link: { nome: "Fazer a pré-inscrição", url: PRE } },
    { texto: "Leia o edital de 2026 para já ir se preparando.", link: { nome: "Abrir o edital de 2026", url: EDITAL_2026 } },
    { texto: "Escreva a carta de motivação, de até 2 páginas: sua história, por que escolheu o curso, seus planos e como a bolsa ajuda." },
    { texto: "Separe RG, CPF, boletim do Enem, comprovante de residência e a renda de todos da família com mais de 18 anos." },
    { texto: "Faça a matrícula na faculdade e guarde o comprovante. Sem ele, não dá para se inscrever." },
    { texto: "Quando abrir, faça a inscrição oficial. A pré-inscrição não vale como inscrição.", link: { nome: "Página do PBMax", url: PAGINA } },
  ],
  periodo: [{ etapa: "Pré-inscrição", quando: "aberta" }, { etapa: "Inscrições", quando: "fevereiro – março (estimado)" }, { etapa: "Resultado", quando: "fim de março (estimado)" }],
  dicas: [
    "Em 2026 a lista tinha USP, Unesp, Unicamp, Unifesp, UFABC, UFSCar, FGV, PUC-SP e Mackenzie em São Paulo, e também UFAM, UFPR, UNIR, Unifap, UDESC, UFRJ, UFF, UnB, PUC-Rio e PUCPR, entre outras.",
    "Em 2026 a UEA, o IMPA Tech, o Inteli, a FIAP e a FEI não estavam na lista. A de 2027 pode mudar.",
    "Dá para juntar com outra bolsa, mas é preciso avisar na inscrição.",
    "Também serve para quem entrou na faculdade no 2º semestre de 2026.",
  ],
  site: PAGINA,
  preInscricao: PRE,
  janelas: [{ ciclo: CICLO_PBMAX, ini: "2027-02-01", fim: "2027-03-12", confirmada: false, obs: "Estimativa pelo calendário de 2026, que foi de 02/02 a 13/03. A pré-inscrição já está aberta. Marque como feita só depois da inscrição oficial." }],
  eventos: [],
  checklist: ["Fazer a pré-inscrição", "Escrever a carta de motivação", "Juntar os comprovantes de renda", "Fazer a matrícula na faculdade", "Fazer a inscrição oficial"],
};

export const ONDE_PBMAX: OndeResultado = { url: PAGINA, como: "Por e-mail e na página do PBMax" };
export const RESULTADO_PBMAX = { nome: "PBMax 2027 (bolsa)", onde: ONDE_PBMAX, lista: [{ data: "2027-03-30", titulo: "Resultado", dica: "Em 2026 saiu neste dia. Olhe também o spam.", estimada: true }] };
export const FICHA_PBMAX: DadosFicha = {
  enem: "sim", vale: "Os dos últimos 3 anos, segundo a página da pré-inscrição", como: "Contam a nota do Enem, a renda e a carta de motivação.",
  isencao: { tem: "gratis", quem: "A pré-inscrição e a inscrição são grátis." },
};

/** Antes da inscrição, só para quem ainda não marcou como feita. */
export const LEMBRETES_PBMAX = [
  { id: "pre", data: "2027-01-02", titulo: "Faça a pré-inscrição, se ainda não fez", dica: "É grátis, e avisam quando a inscrição oficial abrir." },
  { id: "carta", data: "2027-01-26", titulo: "Escreva a carta e junte os comprovantes de renda", dica: "A inscrição deve abrir no começo de fevereiro. A carta tem até 2 páginas." },
  { id: "abriu", data: "2027-02-10", titulo: "Veja se a inscrição oficial já abriu", dica: "Em 2026 abriu em 02/02. É preciso já estar matriculado na faculdade." },
  { id: "abriu2", data: "2027-02-24", titulo: "Já fez a inscrição oficial?", dica: "Em 2026 fechou em 13/03, ao meio-dia de Brasília. Confira a data deste ano." },
] as const;
