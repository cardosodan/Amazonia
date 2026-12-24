/**
 * Todos os cursos da FGV que aceitam a nota do Enem para 2027. Fonte: Edital
 * Unificado 1º/2027 (vagas, pesos e mínimos) e a página de cada curso (links e
 * mensalidade). Conferido em 24/12/2026.
 */
export interface CursoFgv {
  /** Chave da marca "Já fiz". Os três que têm ficha própria no catálogo usam o id de lá. */
  id: string;
  nome: string;
  cidade: "São Paulo" | "Rio de Janeiro" | "Brasília";
  codigo: string;
  /** Número da página de resultados. */
  nid: number;
  vagas: number;
  taxa: 135 | 275;
  /** Pesos LC, CH, CN, MT e redação. */
  pesos: [number, number, number, number, number];
  minimo?: number;
  /** Mínimo só em Linguagens. */
  minimoLC?: number;
  /** Só aceita quem fez inglês no Enem. */
  ingles?: boolean;
  /** Anos do Enem aceitos. */
  desde: 2023 | 2024;
  mensalidade: string;
  obs?: string;
}

export const CICLO_FGV = "Ingresso 2027";

export const CURSOS_FGV: CursoFgv[] = [
  { id: "fgv-adm-sp", nome: "Administração de Empresas", cidade: "São Paulo", codigo: "ECGA", nid: 48, vagas: 20, taxa: 135, pesos: [1, 1, 0, 2, 1], minimo: 650, ingles: true, desde: 2024, mensalidade: "R$ 8.500" },
  { id: "fgv:ECGAP", nome: "Administração Pública", cidade: "São Paulo", codigo: "ECGAP", nid: 451, vagas: 10, taxa: 135, pesos: [1, 1, 0, 1, 2], ingles: true, desde: 2024, mensalidade: "R$ 8.200" },
  { id: "fgv:ECGE", nome: "Economia", cidade: "São Paulo", codigo: "ECGE", nid: 469, vagas: 3, taxa: 275, pesos: [1, 1, 1, 3, 2], minimo: 650, ingles: true, desde: 2024, mensalidade: "R$ 9.885" },
  { id: "fgv:EGRI", nome: "Relações Internacionais", cidade: "São Paulo", codigo: "EGRI", nid: 470, vagas: 5, taxa: 135, pesos: [1, 1, 0, 1, 1], minimo: 750, ingles: true, desde: 2024, mensalidade: "R$ 6.688", obs: "Não tem lista de espera." },
  { id: "fgv:ECGD", nome: "Direito", cidade: "São Paulo", codigo: "ECGD", nid: 458, vagas: 8, taxa: 275, pesos: [2, 2, 0, 1, 0], minimo: 700, minimoLC: 650, ingles: true, desde: 2024, mensalidade: "R$ 8.335,70", obs: "Tem exame oral para os 24 primeiros." },
  { id: "fgv", nome: "Ciência de Dados e Inteligência Artificial", cidade: "Rio de Janeiro", codigo: "EGCDI", nid: 474, vagas: 8, taxa: 135, pesos: [1, 1, 1, 4, 1], minimo: 650, desde: 2023, mensalidade: "R$ 4.000" },
  { id: "fgv:EGMAP", nome: "Matemática Aplicada", cidade: "Rio de Janeiro", codigo: "EGMAP", nid: 480, vagas: 8, taxa: 135, pesos: [1, 1, 1, 4, 1], minimo: 650, desde: 2023, mensalidade: "R$ 3.000" },
  { id: "fgv:EGA", nome: "Administração", cidade: "Rio de Janeiro", codigo: "EGA", nid: 472, vagas: 15, taxa: 135, pesos: [1, 1, 1, 1, 1], minimo: 550, desde: 2023, mensalidade: "R$ 7.890", obs: "Você escolhe a unidade: Botafogo tem 10 vagas, e Barra da Tijuca, 5." },
  { id: "fgv:EGD", nome: "Direito", cidade: "Rio de Janeiro", codigo: "EGD", nid: 478, vagas: 20, taxa: 135, pesos: [1, 1, 1, 1, 2], minimo: 650, desde: 2023, mensalidade: "R$ 7.540" },
  { id: "fgv:EGCS", nome: "Ciências Sociais", cidade: "Rio de Janeiro", codigo: "EGCS", nid: 475, vagas: 16, taxa: 135, pesos: [1, 1, 1, 1, 1], minimo: 500, desde: 2023, mensalidade: "R$ 2.162,21" },
  { id: "fgv:EGCD", nome: "Comunicação Digital", cidade: "Rio de Janeiro", codigo: "EGCD", nid: 476, vagas: 10, taxa: 135, pesos: [1, 1, 1, 1, 1], minimo: 500, desde: 2023, mensalidade: "R$ 4.600" },
  { id: "fgv:EGE", nome: "Economia", cidade: "Rio de Janeiro", codigo: "EGE", nid: 479, vagas: 8, taxa: 135, pesos: [1, 1, 1, 4, 2], minimo: 800, ingles: true, desde: 2023, mensalidade: "R$ 7.186" },
  { id: "fgv-adm-bsb", nome: "Administração", cidade: "Brasília", codigo: "EGAEB", nid: 471, vagas: 15, taxa: 135, pesos: [1, 1, 1, 2, 1], desde: 2023, mensalidade: "R$ 6.227,57" },
  { id: "fgv:EGAPB", nome: "Administração Pública", cidade: "Brasília", codigo: "EGAPB", nid: 473, vagas: 20, taxa: 135, pesos: [1, 1, 0, 1, 2], desde: 2023, mensalidade: "R$ 5.576,93" },
];

/** 7 dias úteis depois do Enem (conta com 18/01). São Paulo e Rio têm feriado municipal nesses dias. */
export const resultadoFgv = (c: CursoFgv) => (c.cidade === "Brasília" ? "2027-01-27" : "2027-01-28");
