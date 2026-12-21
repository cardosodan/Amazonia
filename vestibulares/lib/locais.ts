/**
 * Onde ficam as públicas que aparecem no site. Ficam:
 *  - os campi nas capitais dos estados;
 *  - tudo o que fica nos estados de São Paulo e do Rio de Janeiro;
 *  - as muito conhecidas, mesmo no interior (lista abaixo).
 * O resto (campi do interior de universidades menos conhecidas) sai.
 * Os dados completos continuam no arquivo do Sisu.
 */
export const CAPITAIS: Record<string, string> = {
  AC: "Rio Branco", AL: "Maceió", AP: "Macapá", AM: "Manaus", BA: "Salvador", CE: "Fortaleza", DF: "Brasília",
  ES: "Vitória", GO: "Goiânia", MA: "São Luís", MT: "Cuiabá", MS: "Campo Grande", MG: "Belo Horizonte",
  PA: "Belém", PB: "João Pessoa", PR: "Curitiba", PE: "Recife", PI: "Teresina", RJ: "Rio de Janeiro",
  RN: "Natal", RS: "Porto Alegre", RO: "Porto Velho", RR: "Boa Vista", SC: "Florianópolis", SP: "São Paulo",
  SE: "Aracaju", TO: "Palmas",
};

/** Muito conhecidas no interior: sigla → cidades que ficam ("*" = todos os campi). */
const CONHECIDAS: Record<string, string[] | "*"> = {
  UTFPR: "*",
  UFCG: ["Campina Grande"],
  UFV: ["Viçosa"],
  UFSM: ["Santa Maria"],
  UFU: ["Uberlândia"],
  UFJF: ["Juiz de Fora"],
};

/** Saem mesmo estando na capital. */
const FORA = new Set(["UFRA"]);

export function campusNoSite(ies: string, cidade: string, uf: string): boolean {
  const sigla = ies.toUpperCase();
  if (FORA.has(sigla)) return false;
  if (uf === "SP" || uf === "RJ") return true;
  if (CAPITAIS[uf] === cidade) return true;
  const c = CONHECIDAS[sigla];
  return c === "*" || (Array.isArray(c) && c.includes(cidade));
}
