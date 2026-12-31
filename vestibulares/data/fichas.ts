import { FICHAS_EUA } from "./eua";
import { FICHA_HUNGRIA } from "./hungria";
import { FICHA_PBMAX } from "./pbmax";

/**
 * O que a ficha de cada inscrição diz e que não está em outro lugar do site: se
 * aceita o Enem 2026, isenção, devolução e prazos de taxa. As chaves são as de
 * JANEIRO_PARA_EXAME. Das particulares, a isenção vem de data/bolsas.ts.
 * Conferido em 25/12/2026.
 */
export type AceitaEnem = "sim" | "nao" | "deve" | "sem-enem";

export interface IsencaoFicha {
  tem: "sim" | "gratis" | "nao" | "desconto" | "sem-dado";
  quem: string;
  prazo?: string;
  /** Último dia para pedir. Depois dele, a ficha diz que o prazo encerrou. */
  fim?: string;
}

export interface DadosFicha {
  enem: AceitaEnem;
  /** Quais edições do Enem valem, ou o que conta no lugar dele. */
  vale: string;
  taxa?: string;
  /** Último dia para pagar. */
  pagar?: string;
  devolve?: string;
  /** Como sai a nota, quando o texto do catálogo fala de outras formas de entrar. */
  como?: string;
  /** O que saber antes de se inscrever, quando o processo não está no catálogo. */
  aviso?: string;
  isencao?: IsencaoFicha;
  /** Só quando a janela não está em data/exames.ts. */
  ini?: string;
  fim?: string;
  /** Outras datas do processo. */
  datas?: { data: string; titulo: string; estimada?: boolean }[];
}

const GRATIS: IsencaoFicha = { tem: "gratis", quem: "Ninguém paga para se inscrever." };
const SEM_EDITAL = "O edital de 2027 ainda não saiu.";

export const FICHAS: Record<string, DadosFicha> = {
  "j27-enem": {
    enem: "sem-enem", vale: "É o próprio Enem 2026", como: "Cada processo faz a própria conta com as cinco notas.", taxa: "R$ 85", pagar: "2026-06-10", ini: "2026-05-25", fim: "2026-06-05",
    isencao: { tem: "sim", quem: "Concluintes da rede pública e quem tem baixa renda.", fim: "2026-04-30" },
    datas: [{ data: "2026-11-08", titulo: "1º dia de prova" }, { data: "2026-11-15", titulo: "2º dia de prova" }],
  },
  // Resolução da USP, artigo 6º, § 3º
  "j27-usp": {
    enem: "sim", vale: "Só o de 2026", pagar: "2027-01-11", devolve: "A resolução não fala em devolver",
    isencao: { tem: "sim", quem: "Quem foi isento na Fuvest 2027, quem está no CadÚnico e informa o NIS, e quem concorre pela cota de escola pública com renda de até 1,5 salário mínimo por pessoa." },
  },
  "j27-unb": { enem: "deve", vale: `Em 2026 valeu o do ano anterior. ${SEM_EDITAL}`, isencao: GRATIS },
  "j27-unicamp": {
    enem: "sim", vale: "Só o de 2026",
    isencao: { tem: "sem-dado", quem: "A inscrição já fechou, e não conferimos a regra de isenção." },
  },
  "j27-unesp": {
    enem: "sim", vale: "2025 ou 2026 (vale a melhor nota)", pagar: "2027-01-15", devolve: "O manual não fala em devolver",
    isencao: { tem: "sim", quem: "Quem está no CadÚnico, e quem mora em São Paulo, tem renda de até 1,5 salário mínimo por pessoa e fez todo o médio em escola pública ou em particular com bolsa integral. Havia também desconto de 50% para estudantes de baixa renda.", fim: "2026-11-22" },
  },
  "j27-vounesp": { enem: "sem-enem", vale: "Conta a medalha, não o Enem", isencao: GRATIS },
  "j27-ufpr": { enem: "sim", vale: "2022 a 2026 (você escolhe um)", isencao: GRATIS },
  "j27-utfpr": {
    enem: "nao", vale: "Só 2012 a 2025", pagar: "2027-01-18", devolve: "Só se a seleção for cancelada ou o curso não abrir",
    isencao: { tem: "sim", quem: "Quem está no CadÚnico.", fim: "2026-12-30" },
  },
  "j27-unifap": { enem: "sim", vale: "2025 ou 2026", isencao: GRATIS },
  "j27-unir": { enem: "sim", vale: "2024, 2025 ou 2026 (vale a melhor nota)", isencao: GRATIS },
  "j27-impa": { enem: "sim", vale: "2024, 2025 ou 2026 (vale a melhor nota de Matemática)", isencao: GRATIS,
    datas: [{ data: "2027-01-22", titulo: "Último dia para marcar a entrevista, se você estiver na lista" }, { data: "2027-01-23", titulo: "Começam as entrevistas online (até 27/01)" }, { data: "2027-02-05", titulo: "Último dia da matrícula no Rio, até 16h" }],
  },
  "j27-ufpa": {
    enem: "sim", vale: "Só o de 2026",
    isencao: { tem: "sim", quem: "Pelo que saiu na imprensa, só paga quem fez escola particular sem bolsa integral. Não conseguimos abrir o edital." },
  },
  "j27-uems": { enem: "sim", vale: "2017 a 2026", taxa: "Grátis", ini: "2026-09-02", fim: "2027-01-18", isencao: GRATIS,
    como: "Média com pesos, que mudam conforme o curso. Zerar uma prova elimina.",
    aviso: "O edital de 2027 não tem Computação, Software, Sistemas, Mecânica, Elétrica nem Civil. As engenharias são só Ambiental e Física, e o resto é principalmente licenciatura." },
  "j27-udesc": { enem: "sim", vale: "Qualquer um desde 2009, e só a redação", isencao: GRATIS },
  "j27-psc": {
    como: "Soma do desempenho nas provas feitas ao fim de cada série do ensino médio.",
    enem: "sem-enem", vale: "Contam as provas do PSC", taxa: "R$ 105", pagar: "2026-10-06", ini: "2026-09-18", fim: "2026-10-06",
    isencao: { tem: "sim", quem: "Famílias inscritas no CadÚnico.", fim: "2026-09-04" },
    datas: [{ data: "2026-11-29", titulo: "Provas das três etapas" }],
  },
  "j27-uea": {
    como: "Vestibular com prova, ou SIS, com provas ao longo do ensino médio.",
    enem: "sem-enem", vale: "Conta a prova da UEA", taxa: "R$ 100 no vestibular e R$ 70 no SIS", pagar: "2026-08-14", ini: "2026-07-13", fim: "2026-08-13",
    isencao: { tem: "sim", quem: "Quem está no CadÚnico, desempregados e trabalhadores com renda de até 3 salários mínimos.", fim: "2026-07-24" },
    datas: [{ data: "2026-10-11", titulo: "Começam as provas" }],
  },
  "j27-ibmec": { enem: "sim", vale: "2026, para concorrer à bolsa", devolve: "Não, segundo o edital" },
  "j27-espm": { como: "Só a nota do Enem. A bolsa vai para a maior média simples de cada curso entre quem comprova a renda.", enem: "sim", vale: "O de 2026 vale. A bolsa pede média 580 e redação 600", taxa: "R$ 150, ou R$ 100 com renda de até 1,5 salário mínimo por pessoa", devolve: "Sim, se você cancelar até 18/01" },
  "j27-faap": { como: "Só a nota do Enem, sem prova.", enem: "sim", vale: "Os dos últimos 5 anos, com média de 550", devolve: "Não, segundo o edital" },
  "j27-mackenzie": { como: "Nota do Enem ou prova presencial em São Paulo.", enem: "nao", vale: "Só 2023, 2024 ou 2025", taxa: "R$ 200", devolve: "O edital não fala em devolver" },
  "j27-fei": { como: "Nota do Enem ou prova online.", enem: "sim", vale: "2021 a 2026", taxa: "R$ 50 pela nota do Enem", devolve: "O edital não fala em devolver" },
  "j27-maua": { como: "Nota do Enem ou prova online em 26/01.", enem: "sim", vale: "2024, 2025 ou 2026, com média de 500", devolve: "Não achamos a regra" },
  "j27-puccamp": {
    como: "Só a nota do Enem, sem prova.",
    enem: "sim", vale: "2013 a 2026, com média de 450", devolve: "Não, segundo o edital",
    isencao: { tem: "nao", quem: "A inscrição pela nota do Enem não prevê isenção. O Vestibular Social, que é grátis, já fechou nesta edição." },
  },
  "j27-pucsp": {
    como: "Só a nota do Enem, sem prova.",
    enem: "sim", vale: "2023 a 2026, com média de 450. O de 2026 só depois do resultado, em 18/01", devolve: "Não, segundo o edital, a não ser que o curso não abra",
    isencao: { tem: "nao", quem: "O edital e o manual não preveem isenção." },
  },
  "j27-pucpr": {
    // o edital diz "a partir de 2013", sem citar 2026; a inscrição segue aberta depois do resultado
    enem: "sim", vale: "De 2013 em diante, com média de 450. O de 2026 só dá para usar depois do resultado, em 18/01",
    como: "Conta a sua nota do Enem. No empate, vale a maior redação.",
    isencao: { tem: "gratis", quem: "Pela nota do Enem, a inscrição é grátis para todos." },
  },
  "j27-pucgoias": {
    como: "Só a nota do Enem: as quatro provas valem 70%, e a redação, 30%.",
    enem: "sim", vale: "2014 a 2026, com média de 400 e redação de 400. O de 2026 vale a partir de 18/01",
    isencao: { tem: "gratis", quem: "Pela nota do Enem, a inscrição é grátis para todos." },
  },
  "j27-uerj": {
    enem: "deve", vale: `Em 2026 valeram os de 2022 a 2025. ${SEM_EDITAL}`, pagar: "2027-06-15", devolve: "Não, pelo edital de 2026",
    isencao: { tem: "sim", quem: "Renda de até 1 salário mínimo por pessoa e ensino médio concluído.", prazo: "É pedida antes da inscrição. Data estimada pelo edital de 2026.", fim: "2027-04-14" },
  },
  "j27-uff": { enem: "deve", vale: `Em 2026 valeram os de 2021 a 2025. ${SEM_EDITAL}`, taxa: "Não vimos cobrança em 2026" },
  "j27-behring": { enem: "sim", vale: "Só o de 2026. Não precisa saber a nota para se inscrever", isencao: GRATIS, datas: [{ data: "2027-01-11", titulo: "Entrevistas em grupo, online (até 15/01)" }] },
  "j27-unifesp": { enem: "deve", vale: `Em 2025 valeram os de 2009 a 2024. ${SEM_EDITAL}`, taxa: "Não conseguimos confirmar" },
  "j27-ufrn": {
    enem: "deve", vale: `Em 2026 valeram os de 2021 a 2025, com média de 500. ${SEM_EDITAL}`, pagar: "2027-06-29",
    isencao: { tem: "sim", quem: "Quem está no CadÚnico há pelo menos 45 dias.", prazo: "Data estimada pelo edital de 2026.", fim: "2027-06-21" },
  },
  "j27-ufu": { enem: "deve", vale: `Em 2026 valeram os de 2021 a 2025. ${SEM_EDITAL}`, isencao: GRATIS },
  "j27-ufu2": { enem: "deve", vale: `Em 2026 valeram os de 2021 a 2025. ${SEM_EDITAL}`, isencao: GRATIS },
  "j27-ufsc": { enem: "deve", vale: `Em 2026 valeram os de 2023 a 2025. ${SEM_EDITAL}`, isencao: GRATIS },
  "j27-ufscar": { enem: "deve", vale: `Em 2026 valeram os dos últimos 5 anos. ${SEM_EDITAL}`, taxa: "Não vimos cobrança em 2026" },
  "j27-sisu": { enem: "sim", vale: "2024, 2025 e 2026 (vale a melhor para cada curso)", isencao: GRATIS, datas: [{ data: "2027-02-02", titulo: "Último dia para entrar na lista de espera" }] },
  "j27-prouni": { enem: "deve", vale: `Costuma aceitar os dois últimos. ${SEM_EDITAL}`, isencao: GRATIS },
  ...FICHAS_EUA,
  "j27-hungria": FICHA_HUNGRIA,
  "j27-pbmax": FICHA_PBMAX,
};
