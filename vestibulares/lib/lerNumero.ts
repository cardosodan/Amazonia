/**
 * Lê um número digitado à brasileira ou não: "645,3", "645.3", "1.500" e
 * "1.500,50". Com `max`, "601.123" não vira 601 mil: é decimal.
 */
export function lerNumero(texto: string, max?: number): number | null {
  const t = texto.replace(/[^\d.,]/g, "");
  if (!/\d/.test(t)) return null;
  let limpo: string;
  if (t.includes(",") && t.includes(".")) {
    const decimal = t.lastIndexOf(",") > t.lastIndexOf(".") ? "," : ".";
    limpo = t.split(decimal === "," ? "." : ",").join("").replace(decimal, ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t) && Number(t.replaceAll(".", "")) <= (max ?? Infinity)) limpo = t.replaceAll(".", "");
  else limpo = t.replace(",", ".");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}
