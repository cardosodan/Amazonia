import { toISO } from "@/lib/format";

/** n-ésimo dia da semana (0=dom … 6=sáb) do mês; n = -1 → último. Mês 1–12. */
export function nDiaSemana(ano: number, mes: number, diaSemana: number, n: number): string {
  if (n > 0) {
    const d = new Date(ano, mes - 1, 1);
    const desloc = (diaSemana - d.getDay() + 7) % 7;
    d.setDate(1 + desloc + (n - 1) * 7);
    return toISO(d);
  }
  const d = new Date(ano, mes, 0);
  const desloc = (d.getDay() - diaSemana + 7) % 7;
  d.setDate(d.getDate() - desloc);
  return toISO(d);
}

export const dom = (ano: number, mes: number, n: number) => nDiaSemana(ano, mes, 0, n);
export const sab = (ano: number, mes: number, n: number) => nDiaSemana(ano, mes, 6, n);
export const dia = (ano: number, mes: number, d: number) =>
  `${ano}-${String(mes).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
