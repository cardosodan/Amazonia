import type { CursoSite } from "@/lib/cursos";

/**
 * UnB: cortes do Acesso Enem 2026 (seleção própria da UnB pela nota do Enem 2025).
 * É o dado mais recente: nenhum destes cursos do Darcy Ribeiro estava no Sisu 2026.
 *
 * Calculado a partir dos documentos oficiais do Cebraspe:
 *  - pesos e vagas: Edital nº 1 (Grupo II), de 10/03/2026;
 *  - `corte`: nota final na posição igual ao nº de vagas do Sistema Universal,
 *    no resultado final (Edital nº 16, de 02/06/2026);
 *  - `corte2`: última nota da sequência do Sistema Universal na 2ª chamada
 *    (Edital nº 21, de 26/06/2026). Só onde a sequência não deixa dúvida.
 */
export interface CursoUnB {
  curso: string;
  chave: CursoSite;
  campus: string;
  turno: string;
  vagas: number;
  corte: number;
  corte2: number | null;
}

/** LC, CH, CN, MT, RED (Grupo II: engenharias e computação). */
export const PESOS_UNB = [2, 2, 4, 4, 2];
export const FONTE_UNB_EDITAL = "https://cdn.cebraspe.org.br/vestibulares/UNB_26_ACESSOENEM/arquivos/7EE434DB526CE4532D041724565669FAC3A15D9EBB9FE3554E2AB41E166BDA49.pdf";
export const FONTE_UNB_RESULTADO = "https://cdn.cebraspe.org.br/vestibulares/UNB_26_ACESSOENEM/arquivos/7C21AE470B00A1B3AB9561EE6C03181786828961DA4A191016968E2592A88885.pdf";

export const ACESSO_ENEM_UNB: CursoUnB[] = [
  { curso: "Ciência da Computação", chave: "cc", campus: "Darcy Ribeiro", turno: "Diurno", vagas: 8, corte: 791.79, corte2: 776.29 },
  { curso: "Engenharia de Computação", chave: "eng-computacao", campus: "Darcy Ribeiro", turno: "Diurno", vagas: 8, corte: 782.81, corte2: 770.57 },
  { curso: "Engenharia Elétrica", chave: "eletrica", campus: "Darcy Ribeiro", turno: "Diurno", vagas: 8, corte: 755.9, corte2: 732.59 },
  { curso: "Engenharia Civil", chave: "civil", campus: "Darcy Ribeiro", turno: "Diurno", vagas: 8, corte: 752.6, corte2: 732.24 },
  { curso: "Engenharia Mecânica", chave: "mecanica", campus: "Darcy Ribeiro", turno: "Diurno", vagas: 8, corte: 746.13, corte2: 729.17 },
  { curso: "Engenharia de Produção", chave: "producao", campus: "Darcy Ribeiro", turno: "Noturno", vagas: 11, corte: 717.97, corte2: 689.09 },
  { curso: "Engenharia de Software (entrada única das engenharias do Gama)", chave: "software", campus: "Gama", turno: "Diurno", vagas: 60, corte: 696.86, corte2: null },
];
