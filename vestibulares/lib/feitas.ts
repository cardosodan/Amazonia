import type { AppState } from "./types";

/** Status do acompanhamento em que a inscrição já foi feita. */
const JA_INSCRITO = ["inscrito", "pago", "prova-feita", "aprovado", "espera"];
/** Ciclo montado com as datas do acompanhamento (lib/inscricoes.ts). */
const CICLOS_DO_PLANO = ["Ingresso 2028", "Seu calendário"];

const chave = (exameId: string, ciclo: string) => `${exameId}|${ciclo}`;

/**
 * Você já se inscreveu neste vestibular, neste ciclo? O botão "Já fiz a
 * inscrição" vale por ciclo (marcar o Enem-USP 2027 não cala o de 2028). Sem
 * marca, vale o status do acompanhamento.
 */
export function inscricaoFeita(estado: AppState, exameId: string, ciclo: string): boolean {
  return estado.inscricoesFeitas?.[chave(exameId, ciclo)] ?? JA_INSCRITO.includes(estado.acompanhamentos[exameId]?.status ?? "");
}

/** Altera o rascunho do estado (use dentro de `atualizar`). */
export function marcarInscricao(s: AppState, exameId: string, ciclo: string, feita: boolean) {
  s.inscricoesFeitas = { ...s.inscricoesFeitas, [chave(exameId, ciclo)]: feita };
  const a = s.acompanhamentos[exameId];
  if (!a || !CICLOS_DO_PLANO.includes(ciclo)) return;
  if (feita && (a.status === "interesse" || a.status === "planejado")) a.status = "inscrito";
  else if (!feita && a.status === "inscrito") a.status = "planejado";
}

/** Você marcou que a isenção da taxa desta inscrição foi aprovada? */
export const isencaoAprovada = (estado: AppState, exameId: string, ciclo: string): boolean => !!estado.isencoesAprovadas?.[chave(exameId, ciclo)];

/** Altera o rascunho do estado (use dentro de `atualizar`). */
export function marcarIsencao(s: AppState, exameId: string, ciclo: string, aprovada: boolean) {
  s.isencoesAprovadas = { ...s.isencoesAprovadas, [chave(exameId, ciclo)]: aprovada };
}

/** Mudou o status para "inscrito" ou depois: some a marca antiga de "não fiz". */
export function limparNegativas(s: AppState, exameId: string) {
  if (!JA_INSCRITO.includes(s.acompanhamentos[exameId]?.status ?? "")) return;
  for (const k of Object.keys(s.inscricoesFeitas ?? {})) if (k.startsWith(`${exameId}|`) && !s.inscricoesFeitas![k]) delete s.inscricoesFeitas![k];
}

/** Quantos vestibulares estão com alguma inscrição feita. Concursos não entram na conta. */
export function totalFeitas(estado: AppState): number {
  const ids = new Set(Object.values(estado.acompanhamentos).filter((a) => JA_INSCRITO.includes(a.status)).map((a) => a.exameId));
  for (const [k, v] of Object.entries(estado.inscricoesFeitas ?? {})) if (v && !k.startsWith("conc-")) ids.add(k.slice(0, k.indexOf("|")));
  return ids.size;
}
