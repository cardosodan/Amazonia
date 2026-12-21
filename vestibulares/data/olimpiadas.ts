/**
 * Olimpíadas que aceitam quem já terminou o ensino médio (categoria para adultos).
 *
 * As olimpíadas feitas pela escola (OBMEP, OBM, OBF, OBI, OBQ, OBA, OBR, ONHB…)
 * exigem matrícula no ensino fundamental ou médio, então saíram da lista.
 * Datas: calendário 2027 divulgado pela Seleta Educação e por veículos de
 * imprensa (pesquisa de 21/12/2026).
 *
 * As tabelas da Unicamp mais abaixo continuam aqui para quem já tem medalhas
 * do ensino médio (2025 e 2026).
 */
import { cursoDoSite } from "@/lib/cursos";
import type { Janela } from "@/lib/types";

export type AreaOlimpiada = "matematica" | "negocios" | "humanas";

export const AREAS_OLIMPIADA: Record<AreaOlimpiada, string> = {
  matematica: "Matemática",
  negocios: "Negócios",
  humanas: "Humanas e linguagens",
};

export type Olimpiada = {
  id: string;
  sigla: string;
  nome: string;
  area: AreaOlimpiada;
  /** Site oficial (quando não temos certeza do endereço, fica sem e a página mostra uma busca). */
  site?: string;
  quemInscreve: string;
  /** Como entra quem já terminou o ensino médio. */
  quemPode: string;
  /** Regra para quem não está no ensino médio ainda não confirmada no regulamento. */
  aConfirmar?: boolean;
  /** Janelas de inscrição. */
  janelas: Janela[];
  provas?: string;
  /** Provas e fases com data (geram avisos para quem segue a olimpíada). */
  fases?: Fase[];
  sobre: string;
  dica?: string;
};

export interface Fase {
  ciclo: string;
  /** Sem artigo: "1ª fase", "prova on-line". */
  titulo: string;
  ini: string;
  /** Último dia, quando a fase dura mais de um dia. */
  fim?: string;
  confirmada: boolean;
}

const ADULTO_SELETA = "Inscrição individual pelo Portal Seleta (paga). Quem já concluiu o ensino médio concorre na categoria para adultos (Livre ou Nível Professores), separada dos alunos.";
const MEDALHA_ADULTO = "Nas vagas olímpicas, as universidades pedem premiação conquistada durante o ensino médio. Uma medalha na categoria de adultos provavelmente não vale para entrar na faculdade: serve como treino e currículo.";

export const OLIMPIADAS: Olimpiada[] = [
  {
    id: "obmf", sigla: "OBMF", nome: "Olimpíada Brasileira de Matemática Financeira", area: "matematica",
    site: "https://www.seletaeducacao.com.br/obmf", quemInscreve: "Individual pela internet ou pela escola",
    quemPode: ADULTO_SELETA,
    janelas: [{ ciclo: "Edição 2027.1", ini: "2026-11-23", fim: "2027-03-31", confirmada: true, obs: "Individual: R$ 29 até 24/01, R$ 39 até 24/02 e R$ 45 até 31/03. Resultado em 14/04/2027." }],
    provas: "2027.1: prova on-line em 07/04/2027, com 30 questões.",
    fases: [{ ciclo: "Edição 2027.1", titulo: "prova on-line", ini: "2027-04-07", confirmada: true }],
    sobre: "Organizada pela Seleta Educação. Matemática aplicada a dinheiro: juros, porcentagem, orçamento e investimentos. Prova on-line com 30 questões.",
    dica: `A UFC aceitou a OBMF nas vagas olímpicas de 2027. ${MEDALHA_ADULTO}`,
  },
  {
    id: "obgp", sigla: "OBGP", nome: "Olimpíada Brasileira de Geopolítica", area: "humanas",
    site: "https://www.seletaeducacao.com.br/obgp", quemInscreve: "Individual pela internet ou pela escola",
    quemPode: ADULTO_SELETA,
    janelas: [{ ciclo: "Edição 2027.1", ini: "2026-11-23", fim: "2027-03-10", confirmada: true, obs: "Individual: R$ 29 até 24/01, R$ 39 até 24/02 e R$ 45 até 10/03. Resultado em 24/03/2027." }],
    provas: "2027.1: prova on-line em 17/03/2027, com 30 questões.",
    fases: [{ ciclo: "Edição 2027.1", titulo: "prova on-line", ini: "2027-03-17", confirmada: true }],
    sobre: "Organizada pela Seleta Educação, com prova on-line. Tem mais de uma edição por ano.",
    dica: `Já valeu nas vagas olímpicas da Unesp (2026, Geografia em Ourinhos) e da UFC (2027). Não vale na Unicamp, na UFMS nem na UFCG. ${MEDALHA_ADULTO}`,
  },
  {
    id: "obne", sigla: "OBNE", nome: "Olimpíada Brasileira de Negócios e Empreendedorismo", area: "negocios",
    site: "https://www.seletaeducacao.com.br/obne", quemInscreve: "Individual pela internet ou pela escola",
    quemPode: ADULTO_SELETA,
    janelas: [{ ciclo: "Edição 2027", fim: "2027-05-26", confirmada: true, obs: "Inscrição individual de R$ 45 na última faixa (25/02 a 26/05). Resultado da 1ª fase em 09/06/2027." }],
    provas: "2027: 1ª fase on-line em 02/06/2027, das 7h às 22h (horário de Brasília).",
    fases: [{ ciclo: "Edição 2027", titulo: "1ª fase", ini: "2027-06-02", confirmada: true }],
    sobre: "Organizada pela Seleta Educação. Gestão, finanças, marketing e empreendedorismo, com 1ª fase on-line.",
    dica: `A UFC aceitou a OBNE nas vagas olímpicas de 2027. ${MEDALHA_ADULTO}`,
  },
  {
    id: "obli", sigla: "OBLI", nome: "Olimpíada Brasileira de Língua Inglesa", area: "humanas",
    site: "https://www.seletaeducacao.com.br/obli", quemInscreve: "Individual pela internet ou pela escola",
    quemPode: ADULTO_SELETA,
    janelas: [],
    sobre: "Organizada pela Seleta Educação. Prova on-line de inglês, com mais de uma edição por ano.",
    dica: `A UFC aceitou a OBLI nas vagas olímpicas de 2027. ${MEDALHA_ADULTO}`,
  },
  {
    id: "obl", sigla: "OBL", nome: "Olimpíada Brasileira de Linguística", area: "humanas",
    quemInscreve: "Confira no regulamento",
    quemPode: "Um material de 2026 diz que a OBL é aberta a todos, mas não encontramos o regulamento de 2027. Confira antes de se inscrever.",
    aConfirmar: true,
    janelas: [],
    sobre: "Problemas de lógica sobre línguas do mundo, sem precisar saber outras línguas. Os melhores vão para a Olimpíada Internacional de Linguística.",
    dica: "A Unicamp passou a aceitar a OBL em 2027, mas só premiação de nível ensino médio.",
  },
];

/** Olimpíadas brasileiras citadas nas tabelas da Unicamp (para diferenciar das internacionais). */
const SIGLAS_NACIONAIS = ["OBM", "OBMEP", "OBF", "OBFEP", "OBI", "OBQ", "OBA", "ONC", "OBR", "Canguru", "OMU", "OBB", "ONHB", "OBL", "OBECON", "OBC"];
export const NACIONAIS = new Set([...SIGLAS_NACIONAIS, ...OLIMPIADAS.map((o) => o.sigla)]);

export const FONTE_VO_UNICAMP = "https://www.comvest.unicamp.br/ingresso-2027/vagas-olimpicas-2027/";
export const QUADRO_VAGAS_UNICAMP = "https://www.comvest.unicamp.br/wp-content/uploads/2026/12/VO2027-Quadro-de-Vagas.pdf";
export const FONTE_FUVEST_VO = "https://www.fuvest.br/vagas-olimpicas/";
export const FONTE_UNESP_VO = "https://vestibular.unesp.br/";

/** Pontos por medalha na Unicamp 2027: [bronze, prata, ouro]. */
export const PONTOS_UNICAMP = {
  afim: [70, 85, 100],
  escolaPublica: [70, 85, 100],
  brasileira: [140, 170, 200],
  ibero: [280, 340, 400],
  internacional: [420, 510, 600],
} as const;

export type CursoVO = {
  curso: string;
  vagas: number;
  /** Olimpíadas aceitas, em ordem de prioridade (siglas como no quadro oficial). */
  aceitas: string[];
  /** Olimpíadas "afins" (menos pontos e menor prioridade). */
  afins?: string[];
  obs?: string;
};

const OURO_PRATA = "Só ouro e prata nas olimpíadas nacionais";

/** Cursos de engenharia, computação e exatas do Quadro de Vagas Olímpicas 2027 da Unicamp (completo). */
export const CURSOS_VO_UNICAMP_TODOS: CursoVO[] = [
  { curso: "Ciência da Computação (Noturno)", vagas: 5, aceitas: ["IOI", "IMO", "EGOI", "IPhO", "OII", "OBI", "OBM"], afins: ["IChO", "IOAA", "OBF"], obs: OURO_PRATA },
  { curso: "Engenharia de Computação (Integral)", vagas: 9, aceitas: ["IOI", "IMO", "EGOI", "IPhO", "OII", "OBI", "OBM"], afins: ["IChO", "IOAA", "OBF"], obs: OURO_PRATA },
  { curso: "Engenharia Elétrica (Integral)", vagas: 7, aceitas: ["IMO", "IPhO", "IOI", "OIM", "OIbF", "OII", "OBM", "OBF", "OBI", "OBMEP", "OBFEP"], afins: ["OBR", "IChO", "IOAA", "OBQ"] },
  { curso: "Engenharia Elétrica (Noturno)", vagas: 4, aceitas: ["IMO", "IPhO", "IOI", "OIM", "OIbF", "OII", "OBM", "OBF", "OBI", "OBMEP", "OBFEP"], afins: ["OBR", "IChO", "IOAA", "OBQ"] },
  { curso: "Engenharia Mecânica (Integral)", vagas: 7, aceitas: ["IMO", "IPhO", "IOI", "OIM", "OIbF", "OII", "OBM", "OBF", "OBI", "OBMEP", "OBFEP"], afins: ["OBR", "IOAA"] },
  { curso: "Eng. de Controle e Automação (Noturno)", vagas: 5, aceitas: ["IMO", "IPhO", "IOI", "OIM", "OIbF", "OII", "OBM", "OBF", "OBI", "OBMEP", "OBFEP"], afins: ["OBR", "IOAA"] },
  { curso: "Eng. de Telecomunicações (Integral)", vagas: 5, aceitas: ["IOI", "IMO", "IPhO", "OII", "OIM", "OIbF", "OBI", "OBM", "OBF", "OMU", "OBMEP", "OBFEP"], afins: ["OBR", "IChO", "IOAA", "OBQ"] },
  { curso: "Engenharia de Transportes (Noturno)", vagas: 5, aceitas: ["IMO", "IPhO", "IOI", "OIM", "OIbF", "OII", "OBM", "OBF", "OMU", "OBI", "OBMEP", "OBFEP"] },
  { curso: "Engenharia Civil (Integral)", vagas: 2, aceitas: ["IMO", "IPhO", "IOI", "IChO", "OIM", "OIbF", "OII", "OBF", "OBM", "OBI", "OBQ", "OBR", "OBMEP"], afins: ["Canguru", "ONC"] },
  { curso: "Engenharia Química (Integral)", vagas: 1, aceitas: ["IMO", "IPhO", "IChO", "OIM", "OIbF", "OBM", "OBF", "OBQ", "OBMEP", "OBFEP"] },
  { curso: "Engenharia Química (Noturno)", vagas: 1, aceitas: ["IMO", "IPhO", "IChO", "OIM", "OIbF", "OBM", "OBF", "OBQ", "OBMEP", "OBFEP"] },
  { curso: "Engenharia de Manufatura (Integral)", vagas: 1, aceitas: ["OBM", "OBF", "OBMEP", "OBFEP"] },
  { curso: "Engenharia de Produção (Integral)", vagas: 1, aceitas: ["OBM", "OBF", "OBMEP", "OBFEP"] },
  { curso: "Engenharia Agrícola (Integral)", vagas: 2, aceitas: ["IMO", "IPhO", "IChO", "OIM", "OIbF", "OBM", "OBF", "OBQ", "OBMEP", "OBFEP"], afins: ["OBR"], obs: OURO_PRATA },
  { curso: "Engenharia Ambiental (Noturno)", vagas: 2, aceitas: ["IMO", "IPhO", "IChO", "IBO", "OIM", "OIbF", "OIAB", "OBM", "OBF", "OMU", "OBQ", "OBB"], obs: OURO_PRATA },
  { curso: "Engenharia de Alimentos (Integral e Noturno)", vagas: 4, aceitas: ["IChO", "IMO", "IPhO", "IBO", "OIM", "OIbF", "OIAB", "OMU", "ONC", "OBQ", "OBM", "Canguru", "OBF", "OBB", "OBMEP", "OBFEP"], obs: OURO_PRATA },
  { curso: "Curso 51: Eng. Física, Física, Matemática e Matemática Aplicada", vagas: 15, aceitas: ["IMO", "IPhO", "IOAA", "IOI", "OIbF", "OIM", "OII", "OBF", "OBM", "OMU", "OBMEP", "OBFEP", "OBI"], afins: ["OBR", "OBA"] },
  { curso: "Sistemas de Informação (Integral)", vagas: 5, aceitas: ["IOI", "IMO", "IPhO", "IOAA", "OII", "OIM", "OIbF", "OBI", "OBM", "OBF", "OMU", "OBR", "OBMEP"], afins: ["OBA"] },
  { curso: "Análise e Desenv. de Sistemas (Noturno)", vagas: 5, aceitas: ["IOI", "IMO", "IPhO", "IOAA", "OII", "OIM", "OIbF", "OBI", "OBM", "OBF", "OMU", "OBR", "OBMEP"], afins: ["OBA"] },
  { curso: "Estatística (Integral)", vagas: 7, aceitas: ["IMO", "IPhO", "IOI", "IChO", "OIM", "OIbF", "OII", "OBM", "OBF", "OBI", "OBQ", "OBR", "OBMEP"], obs: "OBMEP só ouro e prata" },
];

/** Só os cursos que aparecem no site (lib/cursos.ts). */
export const CURSOS_VO_UNICAMP = CURSOS_VO_UNICAMP_TODOS.filter((c) => cursoDoSite(c.curso.replace(/\s*\(.*\)\s*$/, "")) != null);


/** Cursos da Unicamp (desta lista) que aceitam a olimpíada, separando aceita direta x afim. */
export function cursosQueAceitam(sigla: string) {
  const diretos = CURSOS_VO_UNICAMP.filter((c) => c.aceitas.includes(sigla));
  const afins = CURSOS_VO_UNICAMP.filter((c) => c.afins?.includes(sigla));
  return { diretos, afins };
}

/** Pontos de uma medalha de ouro nacional na Unicamp, conforme a coluna da olimpíada. */
export function pontosOuroUnicamp(sigla: string): number | null {
  if (sigla === "OBMEP" || sigla === "OBFEP") return PONTOS_UNICAMP.escolaPublica[2];
  const { diretos, afins } = cursosQueAceitam(sigla);
  if (diretos.length) return PONTOS_UNICAMP.brasileira[2];
  if (afins.length) return PONTOS_UNICAMP.afim[2];
  return null;
}
