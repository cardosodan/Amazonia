import { exameDe } from "./dominio";
import { JANEIRO_PARA_EXAME } from "./janeiro";
import type { AppState } from "./types";

/** Vestibular (e ciclo) que a ficha expandida mostra. */
export interface Alvo { exameId: string; ciclo?: string }

/** De um evento do calendário para o vestibular dele. Sem vestibular (tarefa, resultado do Enem, matrícula), não há o que expandir. */
export function alvoDoEvento(estado: AppState, exameId: string): Alvo | undefined {
  const jan = JANEIRO_PARA_EXAME[exameId];
  if (jan) return { exameId: jan[0], ciclo: jan[1] };
  const e = exameDe(estado, exameId);
  return e && { exameId, ciclo: e.custom ? "Seu calendário" : "Ingresso 2028" };
}
