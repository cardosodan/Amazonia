/**
 * Onde ficam as públicas que aparecem no site. Ficam:
 *  - os campi nas capitais dos estados;
 *  - tudo o que fica nos estados de São Paulo e do Rio de Janeiro;
 *  - todos os campi (interior incluído) das 50 públicas mais bem colocadas
 *    no RUF 2025 (lista abaixo).
 * O resto (campi do interior de universidades fora do top 50) sai.
 * Os dados completos continuam no arquivo do Sisu.
 */
export const CAPITAIS: Record<string, string> = {
  AC: "Rio Branco", AL: "Maceió", AP: "Macapá", AM: "Manaus", BA: "Salvador", CE: "Fortaleza", DF: "Brasília",
  ES: "Vitória", GO: "Goiânia", MA: "São Luís", MT: "Cuiabá", MS: "Campo Grande", MG: "Belo Horizonte",
  PA: "Belém", PB: "João Pessoa", PR: "Curitiba", PE: "Recife", PI: "Teresina", RJ: "Rio de Janeiro",
  RN: "Natal", RS: "Porto Alegre", RO: "Porto Velho", RR: "Boa Vista", SC: "Florianópolis", SP: "São Paulo",
  SE: "Aracaju", TO: "Palmas",
};

/**
 * As 50 públicas mais bem colocadas no RUF 2025 (data/ruf.ts), pelas siglas do
 * Sisu: todos os campi ficam, inclusive os do interior. (UTFPR está entre elas.)
 */
export const SISU_RUF = new Set([
  "USP", "UFRGS", "UFMG", "UFRJ", "UFSC", "UNB", "UFPR", "UFSCAR", "UNIFESP", "UFPE", "UFG", "UFBA", "UFF", "UFU",
  "UFRN", "UFV", "UFC", "UFSM", "UERJ", "UFES", "UFJF", "UFLA", "UEM", "UFPB", "UEL", "UFS", "UFPEL", "UFABC",
  "UFMS", "UTFPR", "UFAL", "UFCG", "UFOP", "UFMT", "UENF", "UDESC", "UFPI", "UNIOESTE", "UNIFAL-MG", "UFAM",
  "FURG", "UFRRJ", "UFMA", "UFRPE", "UFTM", "UNIFEI",
]);

/** Saem de qualquer jeito, mesmo na capital ou no top 50. */
const FORA = new Set(["UFRA", "UNIFAL-MG", "UFSB", "UNIFESSPA", "UFFS", "UFOPA"]);

export function campusNoSite(ies: string, cidade: string, uf: string): boolean {
  const sigla = ies.toUpperCase();
  if (FORA.has(sigla)) return false;
  if (uf === "SP" || uf === "RJ") return true;
  if (CAPITAIS[uf] === cidade) return true;
  return SISU_RUF.has(sigla);
}
