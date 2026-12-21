import { ACERTOS_TRI } from "@/data/acertosTri";
import type { Acertos, NotasEnem } from "./types";

export type AreaObjetiva = keyof Acertos;
export const AREAS_OBJETIVAS: AreaObjetiva[] = ["ling", "hum", "nat", "mat"];

/** Estimativa TRI para um número de acertos (0–45): nota provável e faixa típica. */
export function notaPorAcertos(area: AreaObjetiva, acertos: number | null): { nota: number; min: number; max: number } | null {
  if (acertos == null || !Number.isFinite(acertos)) return null;
  const n = Math.max(0, Math.min(45, Math.round(acertos)));
  const [nota, min, max] = ACERTOS_TRI[area][n];
  return { nota, min, max };
}

/** Converte acertos em notas estimadas; a redação entra como nota. */
export function notasDeAcertos(a: Acertos, redacao: number | null): NotasEnem {
  return {
    ling: notaPorAcertos("ling", a.ling)?.nota ?? null,
    hum: notaPorAcertos("hum", a.hum)?.nota ?? null,
    nat: notaPorAcertos("nat", a.nat)?.nota ?? null,
    mat: notaPorAcertos("mat", a.mat)?.nota ?? null,
    red: redacao,
  };
}
