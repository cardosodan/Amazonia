/**
 * Enem-USP: ponto final mínimo de quem foi chamado para matrícula, por
 * modalidade, nos cursos do site. Fonte oficial: Fuvest, "Pontos Finais e
 * Classificações Mínimas de um Chamado para Matrícula" do Enem-USP 2026
 * (1ª e 3ª chamadas) e do Enem-USP 2025 (7ª chamada).
 * Ordem das notas: AC, EP-L1, PPI-L2, EP-L3, PPI-L4; null = ninguém chamado.
 * O ponto final é a média ponderada das notas do Enem com os pesos de cada
 * curso, e cada prova tem nota mínima: Anexo II da Resolução CoG nº 9083, de
 * 1/12/2026 (Enem-USP 2027). Poli e EESC usam os mesmos pesos em todos os cursos.
 */
export const FONTE_ENEM_USP_2026 = "https://www.fuvest.br/wp-content/uploads/enem_usp_2026_notas_minimas_classificacao_aprovado_chamada_1.pdf";
export const FONTE_ENEM_USP_2026_C3 = "https://www.fuvest.br/wp-content/uploads/enem_usp_2026_notas_minimas_classificacao_aprovado_chamada_3.pdf";
export const FONTE_ENEM_USP_2025 = "https://www.fuvest.br/wp-content/uploads/enem_usp_2025_notas_minimas_classificacao_aprovado_chamada_7.pdf";
export const RESOLUCAO_ENEM_USP_2027 = "https://www.fuvest.br/wp-content/uploads/enem2027-resolucao.pdf";

export type ModalidadeUsp = "AC" | "EP-L1" | "PPI-L2" | "EP-L3" | "PPI-L4";
export const MODALIDADES_USP: { id: ModalidadeUsp; rotulo: string; descricao: string }[] = [
  { id: "AC", rotulo: "Ampla", descricao: "Ampla concorrência: qualquer pessoa." },
  { id: "EP-L3", rotulo: "Escola pública", descricao: "Todo o ensino médio em escola pública, qualquer renda." },
  { id: "EP-L1", rotulo: "Escola pública + renda", descricao: "Escola pública e renda familiar de até 1,5 salário mínimo por pessoa." },
  { id: "PPI-L4", rotulo: "PPI", descricao: "Escola pública e pessoa preta, parda ou indígena, qualquer renda." },
  { id: "PPI-L2", rotulo: "PPI + renda", descricao: "Escola pública, pessoa preta, parda ou indígena e renda de até 1,5 salário mínimo por pessoa." },
];
/** Posição de cada modalidade nos vetores de notas. */
export const POSICAO_USP: Record<ModalidadeUsp, number> = { AC: 0, "EP-L1": 1, "PPI-L2": 2, "EP-L3": 3, "PPI-L4": 4 };

export interface CursoEnemUsp {
  curso: string;
  turno: string;
  unidade: string;
  codigoUsp: string;
  /** 1ª chamada do Enem-USP 2026. */
  c2026: (number | null)[];
  /** 3ª chamada do Enem-USP 2026. */
  c2026c3: (number | null)[];
  /** 7ª chamada do Enem-USP 2025. */
  c2025: (number | null)[] | null;
  /** Pesos LC, CH, CN, MT, RED do Anexo II (Enem-USP 2027). */
  pesos: number[];
  /** Nota mínima em cada prova, mesma ordem (Anexo II). */
  minimos: number[];
}

export const ENEM_USP: CursoEnemUsp[] = [
  { curso: "Ciência da Computação", turno: "Integral", unidade: "IME · São Paulo", codigoUsp: "45052/0", c2026: [843.01, 809.94, 774.69, 815.88, 806.81], c2026c3: [834.52, 793.5, 747.69, 810.83, 774.69], c2025: [788.51, 798.03, 716.1, 737.05, 705.5], pesos: [2, 1, 2, 3, 2], minimos: [500, 500, 500, 650, 500] },
  { curso: "Ciência da Computação", turno: "Integral", unidade: "FFCLRP · Ribeirão Preto", codigoUsp: "59080/0", c2026: [859.94, null, null, 827.51, null], c2026c3: [845.73, null, null, 808.03, null], c2025: [833.67, null, null, 723.73, null], pesos: [2, 1, 2, 3, 2], minimos: [450, 450, 450, 500, 500] },
  { curso: "Ciências de Computação", turno: "Integral", unidade: "ICMC · São Carlos", codigoUsp: "55041/0", c2026: [839.05, 797.05, 738.03, 835.31, 773.68], c2026c3: [822.86, 772.8, 736.45, 803.31, 773.68], c2025: [787.44, 733.26, 593.07, 761.4, 767.41], pesos: [2, 1, 2, 3, 2], minimos: [400, 350, 350, 450, 400] },
  { curso: "Engenharia Civil", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "18023/0", c2026: [833.92, 754.17, 742.59, 783.04, 763.34], c2026c3: [818.08, 746.29, 692.45, 770.92, 717.3], c2025: [760.02, 657.88, 619.35, 740.97, 676.12], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia Civil", turno: "Integral", unidade: "Poli · São Paulo", codigoUsp: "3023/3000", c2026: [811.29, 735.22, 708.13, 766.36, 754.12], c2026c3: [799.01, 715.33, 676.31, 755.28, 702.35], c2025: [764.21, 699.24, null, 729.12, 681.21], pesos: [2, 1.5, 2.5, 2.5, 1.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia de Computação", turno: "Integral", unidade: "Poli · São Paulo", codigoUsp: "3123/3000", c2026: [832.27, 790.21, 739.28, 807.52, 775.2], c2026c3: [829.15, 762.03, 709.95, 789.16, 775.2], c2025: [771.53, 747.54, null, 697.36, 783.05], pesos: [2, 1.5, 2.5, 2.5, 1.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia de Computação", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "97001/0", c2026: [848.36, 799.98, 769.15, 834.16, 773.65], c2026c3: [834.1, null, 734.16, 805.03, 773.65], c2025: [807.38, 694.22, 635.51, 734.57, 689.72], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia de Produção", turno: "Integral", unidade: "Poli · São Paulo", codigoUsp: "3084/3000", c2026: [819.69, 734.89, 701.54, 783.68, 702.82], c2026c3: [807.8, 717.47, 679.87, 750.23, 701.07], c2025: [770.83, 685.77, null, null, null], pesos: [2, 1.5, 2.5, 2.5, 1.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia de Produção", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "18084/0", c2026: [824.7, 760.87, 740.97, 770.57, 758.96], c2026c3: [819.75, 760.87, 709.91, 765.58, 758.96], c2025: [767.58, 724.57, null, 720.54, 636.8], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia de Produção", turno: "Noturno", unidade: "EEL · Lorena", codigoUsp: "88352/4", c2026: [813.72, 749.9, 695.68, 763.55, null], c2026c3: [796.58, 721.4, 695.68, 760.83, null], c2025: [768.63, 696.6, 683.03, 756.22, null], pesos: [1, 1, 1, 2, 1], minimos: [350, 350, 350, 450, 350] },
  { curso: "Engenharia Elétrica", turno: "Integral", unidade: "Poli · São Paulo", codigoUsp: "3033/0", c2026: [819.03, 762.07, 705.29, 795.93, 763.35], c2026c3: [803.88, 733.14, 676.93, 780.06, 714.74], c2025: [776.28, null, null, 691.43, 753.38], pesos: [2, 1.5, 2.5, 2.5, 1.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia Elétrica - Ênfase em Eletrônica", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "18045/0", c2026: [837.16, 773.39, 742.29, 829.82, 774.48], c2026c3: [824.96, 739.29, 708.83, 794.18, 774.48], c2025: [770.59, 575.43, 680.13, 732.34, 602.9], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia Elétrica - Ênfase em Sistemas de Energia e Automação", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "18050/0", c2026: [836.01, 798.9, 757.02, 807.03, 773.53], c2026c3: [824.78, 734.7, 689.64, 801.21, 757.02], c2025: [749.59, 659.5, null, 771.12, 599.93], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia Mecânica", turno: "Integral", unidade: "EESC · São Carlos", codigoUsp: "18063/0", c2026: [837.5, 786.69, 744.96, 830.79, 770.37], c2026c3: [825.84, 768.38, 715.25, 804.84, 744.96], c2025: [773.22, 685.6, 630.68, 696.35, 612.59], pesos: [1.5, 1.5, 2, 2.5, 2.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Engenharia Mecânica", turno: "Integral", unidade: "Poli · São Paulo", codigoUsp: "3045/3000", c2026: [830.76, 755.79, 739.66, 795.05, 740.34], c2026c3: [808.06, 747.71, 691, 768.98, 717.99], c2025: [749.52, null, 693.84, 726.5, null], pesos: [2, 1.5, 2.5, 2.5, 1.5], minimos: [500, 500, 500, 500, 500] },
  { curso: "Sistemas de Informação", turno: "Matutino", unidade: "EACH · São Paulo (USP Leste)", codigoUsp: "86200/102", c2026: [815.93, 771.5, 730.43, 800.01, 779.25], c2026c3: [794.68, 753.99, 719.58, 785.01, 746.31], c2025: [781.65, 734.52, 721.23, 757.37, 688.4], pesos: [2, 1, 2, 3, 2], minimos: [450, 400, 400, 450, 450] },
  { curso: "Sistemas de Informação", turno: "Noturno", unidade: "EACH · São Paulo (USP Leste)", codigoUsp: "86200/104", c2026: [800.66, 745.35, 728.06, 787.85, 762.38], c2026c3: [789.85, 745.35, 724.24, 763.88, 762.38], c2025: [743.01, 710.44, 702.29, 721.48, 704.81], pesos: [2, 1, 2, 3, 2], minimos: [450, 400, 400, 450, 450] },
  { curso: "Sistemas de Informação", turno: "Noturno", unidade: "ICMC · São Carlos", codigoUsp: "55051/4", c2026: [819.17, 780.08, 753.29, 802.37, 762.75], c2026c3: [803.19, 745.41, 738.03, 794.83, 753.29], c2025: [749.64, 781.82, 706.51, 793.08, 746.28], pesos: [2, 1, 2, 3, 2], minimos: [400, 350, 350, 450, 400] },
];
