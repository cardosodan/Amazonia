/**
 * Ranking Universitário Folha (RUF) 2025, ranking principal de universidades.
 * As 50 públicas mais bem colocadas, na ordem do ranking (arquivo CSV baixado do
 * site da Folha em dezembro de 2026). "geral" é a posição entre todas as 204
 * universidades (públicas e privadas); "publica" é a posição só entre as públicas.
 */
export const FONTE_RUF = "https://ruf.folha.uol.com.br/2025/ranking-de-universidades/principal/";

export interface PosicaoRuf {
  /** id da faculdade em data/instituicoes.ts */
  id: string;
  nome: string;
  uf: string;
  geral: number;
  publica: number;
  nota: number;
}

export const RUF_2025: PosicaoRuf[] = [
  { id: "usp", nome: "Universidade de São Paulo", uf: "SP", geral: 1, publica: 1, nota: 98.34 },
  { id: "unicamp", nome: "Universidade Estadual de Campinas", uf: "SP", geral: 2, publica: 2, nota: 97.99 },
  { id: "ufrgs", nome: "Universidade Federal do Rio Grande do Sul", uf: "RS", geral: 3, publica: 3, nota: 96.4 },
  { id: "ufmg", nome: "Universidade Federal de Minas Gerais", uf: "MG", geral: 4, publica: 4, nota: 95.51 },
  { id: "ufrj", nome: "Universidade Federal do Rio de Janeiro", uf: "RJ", geral: 5, publica: 5, nota: 95.34 },
  { id: "unesp", nome: "Universidade Estadual Paulista Júlio de Mesquita Filho", uf: "SP", geral: 6, publica: 6, nota: 94.29 },
  { id: "ufsc", nome: "Universidade Federal de Santa Catarina", uf: "SC", geral: 7, publica: 7, nota: 93.72 },
  { id: "unb", nome: "Universidade de Brasília", uf: "DF", geral: 8, publica: 8, nota: 92.29 },
  { id: "ufpr", nome: "Universidade Federal do Paraná", uf: "PR", geral: 9, publica: 9, nota: 91.9 },
  { id: "ufscar", nome: "Universidade Federal de São Carlos", uf: "SP", geral: 10, publica: 10, nota: 90.82 },
  { id: "unifesp", nome: "Universidade Federal de São Paulo", uf: "SP", geral: 11, publica: 11, nota: 89.76 },
  { id: "ufpe", nome: "Universidade Federal de Pernambuco", uf: "PE", geral: 12, publica: 12, nota: 89.34 },
  { id: "ufg", nome: "Universidade Federal de Goiás", uf: "GO", geral: 13, publica: 13, nota: 87.96 },
  { id: "ufba", nome: "Universidade Federal da Bahia", uf: "BA", geral: 14, publica: 14, nota: 87.91 },
  { id: "uff", nome: "Universidade Federal Fluminense", uf: "RJ", geral: 15, publica: 15, nota: 87.79 },
  { id: "ufu", nome: "Universidade Federal de Uberlândia", uf: "MG", geral: 16, publica: 16, nota: 87.45 },
  { id: "ufrn", nome: "Universidade Federal do Rio Grande do Norte", uf: "RN", geral: 17, publica: 17, nota: 87.33 },
  { id: "ufv", nome: "Universidade Federal de Viçosa", uf: "MG", geral: 18, publica: 18, nota: 86.68 },
  { id: "ufc", nome: "Universidade Federal do Ceará", uf: "CE", geral: 19, publica: 19, nota: 86.54 },
  { id: "ufsm", nome: "Universidade Federal de Santa Maria", uf: "RS", geral: 20, publica: 20, nota: 85.8 },
  { id: "uerj", nome: "Universidade do Estado do Rio de Janeiro", uf: "RJ", geral: 22, publica: 21, nota: 84.62 },
  { id: "ufes", nome: "Universidade Federal do Espírito Santo", uf: "ES", geral: 23, publica: 22, nota: 83.58 },
  { id: "ufjf", nome: "Universidade Federal de Juiz de Fora", uf: "MG", geral: 25, publica: 23, nota: 83.25 },
  { id: "ufla", nome: "Universidade Federal de Lavras", uf: "MG", geral: 26, publica: 24, nota: 81.99 },
  { id: "uem", nome: "Universidade Estadual de Maringá", uf: "PR", geral: 27, publica: 25, nota: 81.77 },
  { id: "ufpb", nome: "Universidade Federal da Paraíba", uf: "PB", geral: 28, publica: 26, nota: 81.65 },
  { id: "uel", nome: "Universidade Estadual de Londrina", uf: "PR", geral: 29, publica: 27, nota: 80.18 },
  { id: "ufpa", nome: "Universidade Federal do Pará", uf: "PA", geral: 30, publica: 28, nota: 80.03 },
  { id: "ufs", nome: "Universidade Federal de Sergipe", uf: "SE", geral: 32, publica: 29, nota: 78.34 },
  { id: "ufpel", nome: "Universidade Federal de Pelotas", uf: "RS", geral: 34, publica: 30, nota: 76.83 },
  { id: "ufabc", nome: "Fundação Universidade Federal do ABC", uf: "SP", geral: 35, publica: 31, nota: 74.71 },
  { id: "ufms", nome: "Universidade Federal de Mato Grosso do Sul", uf: "MS", geral: 36, publica: 32, nota: 74.28 },
  { id: "utfpr", nome: "Universidade Tecnológica Federal do Paraná", uf: "PR", geral: 37, publica: 33, nota: 73.26 },
  { id: "ufal", nome: "Universidade Federal de Alagoas", uf: "AL", geral: 38, publica: 34, nota: 72.64 },
  { id: "ufcg", nome: "Universidade Federal de Campina Grande", uf: "PB", geral: 39, publica: 35, nota: 72.09 },
  { id: "ufop", nome: "Universidade Federal de Ouro Preto", uf: "MG", geral: 40, publica: 36, nota: 71.99 },
  { id: "ufmt", nome: "Universidade Federal de Mato Grosso", uf: "MT", geral: 41, publica: 37, nota: 71.9 },
  { id: "uenf", nome: "Universidade Estadual do Norte Fluminense Darcy Ribeiro", uf: "RJ", geral: 43, publica: 38, nota: 70.36 },
  { id: "udesc", nome: "Fundação Universidade do Estado de Santa Catarina", uf: "SC", geral: 44, publica: 39, nota: 70.29 },
  { id: "ufpi", nome: "Universidade Federal do Piauí", uf: "PI", geral: 45, publica: 40, nota: 69.74 },
  { id: "unioeste", nome: "Universidade Estadual do Oeste do Paraná", uf: "PR", geral: 46, publica: 41, nota: 69.68 },
  { id: "unifal", nome: "Universidade Federal de Alfenas", uf: "MG", geral: 47, publica: 42, nota: 69.55 },
  { id: "ufam", nome: "Universidade Federal do Amazonas", uf: "AM", geral: 48, publica: 43, nota: 69.05 },
  { id: "furg", nome: "Universidade Federal do Rio Grande", uf: "RS", geral: 49, publica: 44, nota: 68.9 },
  { id: "ufcspa", nome: "Fundação Universidade Federal de Ciências da Saúde de Porto Alegre", uf: "RS", geral: 50, publica: 45, nota: 68.26 },
  { id: "ufrrj", nome: "Universidade Federal Rural do Rio de Janeiro", uf: "RJ", geral: 51, publica: 46, nota: 68.08 },
  { id: "ufma", nome: "Universidade Federal do Maranhão", uf: "MA", geral: 53, publica: 47, nota: 67.61 },
  { id: "ufrpe", nome: "Universidade Federal Rural de Pernambuco", uf: "PE", geral: 55, publica: 48, nota: 66.99 },
  { id: "uftm", nome: "Universidade Federal do Triângulo Mineiro", uf: "MG", geral: 56, publica: 49, nota: 66.91 },
  { id: "unifei", nome: "Universidade Federal de Itajubá", uf: "MG", geral: 57, publica: 50, nota: 66.63 },
];

/**
 * Posição geral (entre as 204 universidades) das particulares da aba Plano ProUni.
 * FEI, FIAP e Ibmec não são universidades, por isso não entram nesse ranking.
 */
export const RUF_PARTICULARES: Record<string, number> = {
  PUCRS: 21, "PUC-Rio": 24, PUCPR: 31, Mackenzie: 42, "PUC-SP": 54, "PUC Minas": 59, "PUC-Campinas": 69,
};

const POR_ID = new Map(RUF_2025.map((r) => [r.id, r]));
export function rufDe(id: string): PosicaoRuf | undefined {
  return POR_ID.get(id);
}
