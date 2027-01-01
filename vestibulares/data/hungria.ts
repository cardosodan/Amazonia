import type { DadosFicha } from "./fichas";
import type { Instituicao } from "./instituicoes";
import type { Exame, OndeResultado } from "@/lib/types";

/**
 * Bolsa do governo da Hungria (Stipendium Hungaricum 2027/28), para a graduação inteira.
 * Regras do edital e do guia oficiais, conferidas em 31/12/2026 por trechos: o site
 * oficial não abriu daqui. Por isso o botão leva à página do Estudar Fora, que abriu.
 */
export const EDITAL_HUNGRIA = "https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf";
const ARTIGO = "https://www.estudarfora.org.br/stipendium-hungaricum-bolsas-hungria/";
const CURSOS = "https://stipendiumhungaricum.hu/study-finder/";
export const PORTAL_HUNGRIA = "https://apply.stipendiumhungaricum.hu/";
export const CICLO_HUNGRIA = "Ingresso em setembro de 2027";
const SEM_AUXILIO = "A ajuda em dinheiro é baixa: cerca de € 120 por mês, mais a vaga no alojamento ou cerca de € 110 para o aluguel. Não achamos passagem aérea no edital.";

export const EXAME_HUNGRIA: Exame = {
  id: "hungria",
  nome: "Bolsa da Hungria (Stipendium Hungaricum)",
  instituicao: "Governo da Hungria",
  categoria: "internacional",
  cidades: ["Hungria"],
  prova: "online",
  resumo: "Graduação inteira na Hungria sem mensalidade, com alojamento ou ajuda para o aluguel, seguro de saúde e um valor por mês.",
  formato: "Não usa o Enem. A inscrição é online, com carta de motivação, histórico e prova de inglês. Depois, cada universidade faz a própria seleção, de março a maio.",
  ingresso: ["Bolsa", "Histórico escolar", "Inglês"],
  cursos: ["Computer Science", "Computer Engineering", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering"],
  taxa: 0,
  quemPode: "Brasileiros que terminaram o ensino médio e nasceram até 31/08/2009. A graduação inteira é pela parceria com a SEGIB: escolha SEGIB na inscrição.",
  passoAPasso: [
    { texto: "Leia o edital oficial, em inglês.", link: { nome: "Abrir o edital", url: EDITAL_HUNGRIA } },
    { texto: "Escolha até 2 cursos, em ordem de preferência. No portal, marque “Only show programmes I can apply to” para ver só os que aceitam você.", link: { nome: "Buscar cursos", url: CURSOS } },
    { texto: "Veja na página de cada curso qual prova de inglês é aceita e a nota mínima. Cada universidade decide. Pergunte por e-mail se aceita o MET." },
    { texto: "Escreva a carta de motivação em inglês, com 1.500 a 4.000 caracteres. Ela é escrita direto no portal." },
    { texto: "Separe o certificado e o histórico do ensino médio. O guia oficial pede tradução oficial e autenticada para o inglês, que pode ter custo. O histórico não pode ser enviado depois do prazo." },
    { texto: "Separe o passaporte. Sem ele, vale o RG. Cada arquivo pode ter até 4 MB." },
    { texto: "Falta algum outro documento? Envie até o prazo uma declaração assinada dizendo que entrega até 01/08/2027." },
    { texto: "Crie a conta e escolha SEGIB como parceiro: depois não dá para trocar. Clique em enviar até 9h de Manaus de 01/02, porque inscrição só salva não vale.", link: { nome: "Portal de inscrição", url: PORTAL_HUNGRIA } },
  ],
  periodo: [{ etapa: "Inscrições", quando: "até 1º de fevereiro" }, { etapa: "Provas das universidades", quando: "março a maio" }, { etapa: "Resultado", quando: "a partir do fim de junho" }, { etapa: "Aulas", quando: "setembro" }],
  dicas: [
    SEM_AUXILIO,
    "O prazo era 15/01 e foi adiado para 01/02. Alguns sites ainda mostram a data antiga.",
    "Cada curso tem a sua lista de provas de inglês. Confira a do seu antes de pagar tradução ou outra prova.",
    "Não precisa de carta de recomendação. O exame médico é só para quem for selecionado.",
  ],
  site: ARTIGO,
  janelas: [{ ciclo: CICLO_HUNGRIA, fim: "2027-02-01", fechaEm: "2027-02-01T14:00:00+01:00", confirmada: true, obs: "Fecha às 14h da Hungria, 9h de Manaus. O botão abre uma explicação em português. O portal de inscrição está no último passo." }],
  eventos: [],
  checklist: ["Escolher os 2 cursos", "Conferir a prova de inglês aceita", "Escrever a carta de motivação", "Traduzir o certificado e o histórico", "Enviar a inscrição"],
};

export const INSTITUICAO_HUNGRIA: Instituicao = {
  id: "hungria", nome: "Universidades da Hungria (bolsa do governo)", sigla: "Hungria", tipo: "internacional", cidade: "Hungria", uf: "HU", regiao: "Exterior",
  ingresso: ["Bolsa", "Histórico escolar", "Inglês"], custo: 1, cursos: EXAME_HUNGRIA.cursos,
  destaque: "São 31 universidades e cerca de mil cursos, a maioria em inglês.",
  bolsas: `Sem mensalidade. ${SEM_AUXILIO}`, site: "https://stipendiumhungaricum.hu/", exames: ["hungria"],
};

export const ONDE_HUNGRIA: OndeResultado = { url: PORTAL_HUNGRIA, como: "Por e-mail e na sua conta do portal de inscrição" };
export const RESULTADO_HUNGRIA = { nome: "Bolsa da Hungria 2027", onde: ONDE_HUNGRIA, lista: [{ data: "2027-06-30", titulo: "Resultado", dica: "Sai a partir do fim de junho, sem dia certo. Olhe o e-mail e o spam.", estimada: true }] };
export const FICHA_HUNGRIA: DadosFicha = {
  enem: "sem-enem", vale: "Histórico escolar, carta de motivação e prova de inglês", isencao: { tem: "gratis", quem: "A inscrição e as provas das universidades são grátis." },
  como: "Cada universidade avalia os documentos e pode fazer prova ou entrevista, de março a maio.",
};

/** Antes do prazo, só para quem ainda não marcou a inscrição. */
export const LEMBRETES_HUNGRIA = [
  { id: "cursos", data: "2027-01-05", titulo: "Escolha os 2 cursos e veja qual prova de inglês eles aceitam", dica: "Só servem os cursos abertos para a SEGIB. Toque para ver o passo a passo." },
  { id: "carta", data: "2027-01-12", titulo: "Comece a carta de motivação e as traduções", dica: "A tradução do histórico pode demorar, e ele não pode ser enviado depois do prazo. Toque para marcar o que já tem.", url: "/documentos/" },
  { id: "confere", data: "2027-01-25", titulo: "Falta uma semana: confira os documentos", dica: "Fecha em 01/02, às 9h de Manaus. Envie antes, porque o portal pode ficar lento. Toque para ver o que falta.", url: "/documentos/" },
] as const;

/** Pedir os documentos à escola: repete nos primeiros dias de janeiro, até marcar que já tem o histórico em inglês. */
export const PEDIR_ESCOLA_HUNGRIA = ["2027-01-04", "2027-01-06", "2027-01-08"].map((data) => ({
  id: `escola-${data.slice(-2)}`, data, titulo: "Peça à escola o histórico e o certificado em inglês",
  dica: "Pergunte se ela emite em inglês, com assinatura e carimbo. O histórico não pode ser enviado depois do prazo.", url: "/documentos/",
}));

/** Behring Scholars da PUC-Rio, para quem deixar para entrar em 2028. Datas pelo calendário de 2026. */
export const LEMBRETES_BEHRING_PUC = [
  { id: "vestibular", data: "2027-07-12", titulo: "Veja se abriu o vestibular da PUC-Rio para 2028", dica: "Sem ele, não dá para pedir a bolsa Behring da PUC-Rio. Em 2026 fechou em 07/09 e aceitou o Enem." },
  { id: "formulario", data: "2027-08-27", titulo: "Veja se abriu o formulário da bolsa Behring", dica: "Em 2026 abriu neste dia. São até 13 bolsas de 100%, para Ciência ou Engenharia da Computação." },
  { id: "fecha", data: "2027-09-02", titulo: "O vestibular da PUC-Rio deve fechar em 07/09", dica: "Quer a bolsa Behring de lá? Inscreva-se antes." },
] as const;
