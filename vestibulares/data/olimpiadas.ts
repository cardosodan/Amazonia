/**
 * Olimpíadas do conhecimento que contam nas vagas olímpicas.
 *
 * Fonte das regras da Unicamp: Comvest, Vagas Olímpicas 2027
 * (Quadro de Olimpíadas, Quadro de Vagas e Quadro de Pontuações, dez/2026).
 * Datas: calendário de 2026 publicado pelos organizadores e por veículos de
 * imprensa. A edição 2027 de cada olimpíada ainda não tinha datas na pesquisa
 * (21/12/2026), então as janelas de 2027 são ESTIMADAS a partir de 2026.
 */
import { cursoDoSite } from "@/lib/cursos";
import type { Janela } from "@/lib/types";

export type AreaOlimpiada = "matematica" | "fisica" | "informatica" | "quimica" | "astronomia" | "biologia" | "ciencias" | "robotica" | "humanas";

export const AREAS_OLIMPIADA: Record<AreaOlimpiada, string> = {
  matematica: "Matemática",
  fisica: "Física",
  informatica: "Informática",
  quimica: "Química",
  astronomia: "Astronomia",
  biologia: "Biologia",
  ciencias: "Ciências",
  robotica: "Robótica",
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
  /** Só para alunos de escola pública. */
  soPublica?: boolean;
  /** Janelas de inscrição (2026 = referência; 2027 = estimativa pelo padrão de 2026). */
  janelas: Janela[];
  /** Provas do ciclo de referência. */
  provas?: string;
  /** Provas e fases com data (geram avisos para quem segue a olimpíada). */
  fases?: Fase[];
  sobre: string;
  /** Dica para quem mira engenharia/computação. */
  dica?: string;
};

const est = (fim2026: string, ini2026?: string, obs?: string): Janela[] => [
  { ciclo: "Edição 2026", ini: ini2026, fim: fim2026, confirmada: true, obs },
  {
    ciclo: "Edição 2027",
    ini: ini2026?.replace(/^2026/, "2027"),
    fim: fim2026.replace(/^2026/, "2027"),
    confirmada: false,
    obs: "Estimativa pelo calendário de 2026. Confira quando sair o regulamento.",
  },
];

export interface Fase {
  ciclo: string;
  /** Sem artigo: "1ª fase", "prova nacional". */
  titulo: string;
  ini: string;
  /** Último dia, quando a fase dura mais de um dia. */
  fim?: string;
  confirmada: boolean;
}

/** Mesma semana do ano seguinte (52 semanas depois, mesmo dia da semana). */
const maisUmAno = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 364);
  return d.toISOString().slice(0, 10);
};

/** Fase de 2027 estimada pela data de 2026. */
const fase27 = (titulo: string, ini2026: string, fim2026?: string): Fase => ({
  ciclo: "Edição 2027",
  titulo,
  ini: maisUmAno(ini2026),
  fim: fim2026 && maisUmAno(fim2026),
  confirmada: false,
});

export const OLIMPIADAS: Olimpiada[] = [
  {
    id: "obm", sigla: "OBM", nome: "Olimpíada Brasileira de Matemática", area: "matematica",
    site: "https://www.obm.org.br", quemInscreve: "A escola inscreve (alunos de escola pública também chegam pela OBMEP)",
    janelas: [],
    sobre: "A olimpíada de matemática mais pesada do país. Medalhas da OBM abrem caminho para a IMO e a Olimpíada Ibero-americana.",
    dica: "É aceita em todos os seus cursos na Unicamp. Vale muito a pena.",
  },
  {
    id: "obmep", sigla: "OBMEP", nome: "Olimpíada Brasileira de Matemática das Escolas Públicas", area: "matematica",
    site: "https://www.obmep.org.br", quemInscreve: "A escola inscreve (grátis para escolas públicas; privadas pagam)",
    janelas: est("2026-03-16", "2026-02-04"),
    provas: "2026: 1ª fase em 9/jun, 2ª fase em 17/out, premiados em 15/dez.",
    fases: [fase27("1ª fase", "2026-06-09"), fase27("2ª fase", "2026-10-17")],
    sobre: "A maior olimpíada do Brasil, em duas fases. Escolas privadas também participam, mas na Unicamp ela entra na coluna \"Escola Pública\".",
    dica: "Na Unicamp vale para Eng. Elétrica, Mecânica, Civil, Produção e SI, com a mesma pontuação de uma afim (metade de uma OBM ou OBF). Não vale para Ciência e Eng. de Computação.",
  },
  {
    id: "obf", sigla: "OBF", nome: "Olimpíada Brasileira de Física", area: "fisica",
    site: "https://www.sbfisica.org.br", quemInscreve: "A escola inscreve",
    janelas: est("2026-05-13"),
    sobre: "Organizada pela Sociedade Brasileira de Física, em três fases. Medalhistas podem ir para a IPhO e a Ibero-americana de Física.",
    dica: "Aceita em Eng. Elétrica, Mecânica, Civil, Produção e SI na Unicamp (em Ciência e Eng. de Computação conta como afim). Junto com a OBM, é a que mais abre portas.",
  },
  {
    id: "obfep", sigla: "OBFEP", nome: "Olimpíada Brasileira de Física das Escolas Públicas", area: "fisica",
    site: "https://www.sbfisica.org.br", quemInscreve: "A escola pública inscreve (não há inscrição individual)", soPublica: true,
    janelas: est("2026-05-25", undefined, "Prazo divulgado para escolas de Alagoas; confira o prazo do seu estado."),
    provas: "2026: 1ª fase em 12/ago, 2ª fase em 31/out.",
    fases: [fase27("1ª fase", "2026-08-12"), fase27("2ª fase", "2026-10-31")],
    sobre: "Versão da OBF só para escolas públicas.",
    dica: "Se você é de escola pública, vale para Eng. Elétrica, Mecânica e Produção na Unicamp.",
  },
  {
    id: "obi", sigla: "OBI", nome: "Olimpíada Brasileira de Informática", area: "informatica",
    site: "https://olimpiada.ic.unicamp.br", quemInscreve: "A escola inscreve (um professor coordena)",
    janelas: [],
    sobre: "Programação e lógica, em três fases (local, estadual e nacional). Medalhistas podem ir para a IOI.",
    dica: "Essencial para Ciência e Eng. de Computação na Unicamp, que aceitam só ouro e prata nas nacionais. Também vale para Elétrica, Mecânica, Civil e SI.",
  },
  {
    id: "obq", sigla: "OBQ", nome: "Olimpíada Brasileira de Química", area: "quimica",
    site: "https://www.obquimica.org", quemInscreve: "Pelas seletivas estaduais (a escola inscreve)",
    janelas: est("2026-05-29", "2026-04-06", "Inscrições nas seletivas estaduais."),
    provas: "2026: prova nacional em 28/ago.",
    fases: [fase27("prova nacional", "2026-08-28")],
    sobre: "Começa nas olimpíadas estaduais de química; os melhores vão para a fase nacional. Medalhistas podem ir para a IChO.",
    dica: "Vale para Eng. Civil e é \"afim\" em Eng. Elétrica na Unicamp.",
  },
  {
    id: "oba", sigla: "OBA", nome: "Olimpíada Brasileira de Astronomia e Astronáutica", area: "astronomia",
    site: "https://www.oba.org.br", quemInscreve: "A escola inscreve",
    janelas: est("2026-05-01", "2026-02-23"),
    provas: "2026: prova única em 15/mai, na própria escola.",
    fases: [fase27("prova", "2026-05-15")],
    sobre: "Prova única e rápida, feita na escola. Medalhistas podem disputar vaga na IOAA.",
    dica: "Na Unicamp entra como \"afim\" em Sistemas de Informação.",
  },
  {
    id: "onc", sigla: "ONC", nome: "Olimpíada Nacional de Ciências", area: "ciencias",
    site: "https://www.onciencias.org", quemInscreve: "A escola inscreve",
    janelas: est("2026-08-10"),
    sobre: "Mistura física, química, biologia, astronomia e história da ciência.",
    dica: "Na Unicamp entra como \"afim\" em Eng. Civil.",
  },
  {
    id: "obr", sigla: "OBR", nome: "Olimpíada Brasileira de Robótica (modalidade teórica)", area: "robotica",
    site: "https://obr.robocup.org.br", quemInscreve: "Um professor inscreve os alunos",
    janelas: est("2026-06-12", "2026-03-12", "Modalidade teórica (a prática fechava em 30/abr)."),
    provas: "2026: 1ª fase de 8 a 12/jun, 2ª fase de 11 a 13/ago.",
    fases: [fase27("1ª fase", "2026-06-08", "2026-06-12"), fase27("2ª fase", "2026-08-11", "2026-08-13")],
    sobre: "Só a modalidade teórica conta para a Unicamp.",
    dica: "Vale direto para Eng. Civil e SI, e como \"afim\" em Elétrica e Mecânica na Unicamp.",
  },
  {
    id: "canguru", sigla: "Canguru", nome: "Canguru de Matemática Brasil", area: "matematica",
    site: "https://www.cangurudematematicabrasil.com.br", quemInscreve: "A escola inscreve",
    janelas: [],
    sobre: "Prova internacional de matemática com questões de raciocínio.",
    dica: "Na Unicamp entra como \"afim\" em Eng. Civil.",
  },
  {
    id: "omu", sigla: "OMU", nome: "Olimpíada de Matemática da Unicamp", area: "matematica",
    quemInscreve: "Confira no regulamento",
    janelas: [],
    sobre: "Olimpíada de matemática organizada pela própria Unicamp.",
    dica: "Na Unicamp vale para Sistemas de Informação.",
  },
  {
    id: "obb", sigla: "OBB", nome: "Olimpíada Brasileira de Biologia", area: "biologia",
    site: "https://olimpiadadebiologia.butantan.gov.br", quemInscreve: "A escola inscreve",
    janelas: [],
    sobre: "Biologia em várias fases; medalhistas podem ir para a IBO.",
    dica: "Não vale para nenhum dos seus cursos na Unicamp.",
  },
  {
    id: "onhb", sigla: "ONHB", nome: "Olimpíada Nacional em História do Brasil", area: "humanas",
    site: "https://www.olimpiadadehistoria.com.br", quemInscreve: "Equipes de 3 alunos com um professor, pela internet",
    janelas: [],
    provas: "2026: 1ª fase de 4 a 9/mai (on-line, em equipe).",
    fases: [fase27("1ª fase", "2026-05-04", "2026-05-09")],
    sobre: "Organizada pela Unicamp, feita em equipe e on-line.",
    dica: "Não vale para os seus cursos na Unicamp.",
  },
  {
    id: "obgp", sigla: "OBGP", nome: "Olimpíada Brasileira de Geopolítica", area: "humanas",
    site: "https://www.seletaeducacao.com.br/obgp", quemInscreve: "Individual pela internet (paga) ou pela escola (escola pública não paga)",
    janelas: [{ ciclo: "Edição 2027.1", fim: "2027-03-10", confirmada: true, obs: "Prova on-line em 17/03/2027, resultado em 24/03. R$ 29 na inscrição individual até 24/01." }],
    provas: "2027.1: prova on-line em 17/03/2027.",
    fases: [{ ciclo: "Edição 2027.1", titulo: "prova on-line", ini: "2027-03-17", confirmada: true }],
    sobre: "Organizada pela Seleta Educação, com prova on-line. Tem mais de uma edição por ano.",
    dica: "Já valeu nas vagas olímpicas da Unesp (2026, Geografia em Ourinhos) e da UFC (2027). Não está nas listas da Unicamp, da UFMS nem da UFCG e não aparece para engenharia e computação.",
  },
  {
    id: "obs", sigla: "OBS", nome: "Olimpíada Brasileira de Sociologia", area: "humanas",
    site: "https://olimpiadadesociologia.com.br", quemInscreve: "Equipes de 3 alunos, pela plataforma Olimpo (IFCE)",
    janelas: est("2026-03-12"),
    sobre: "Primeira edição em 2026, para 8º e 9º ano e ensino médio, em equipes de três.",
    dica: "A UFC aceita nas vagas olímpicas de 2027 (60 a 200 pontos, de menção honrosa a ouro), por exemplo em Ciências do Mar. Não está nas listas da Unicamp, da UFMS nem da UFCG e não aparece para engenharia e computação.",
  },
  {
    id: "obl", sigla: "OBL", nome: "Olimpíada Brasileira de Linguística", area: "humanas",
    quemInscreve: "Confira no regulamento",
    janelas: [],
    sobre: "Novidade da Unicamp em 2027. As medalhas se chamam Papel, Pergaminho e Papiro.",
  },
  {
    id: "obecon", sigla: "OBECON", nome: "Olimpíada Brasileira de Economia", area: "humanas",
    quemInscreve: "Confira no regulamento",
    janelas: [],
    sobre: "Aceita pela Unicamp em Administração.",
  },
  {
    id: "obc", sigla: "OBC", nome: "Olimpíada Brasileira de Ciências", area: "ciencias",
    quemInscreve: "Confira no regulamento",
    janelas: [],
    sobre: "Aceita pela Unicamp em Enfermagem e Nutrição.",
  },
];

// ------------------------------------------------------------ Unicamp 2027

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
