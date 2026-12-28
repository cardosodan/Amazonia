import { eventosJaneiro } from "./janeiro";
import { notasDeAcertos } from "./acertos";
import type { Acompanhamento, AppState, Evento, Exame, NotasEnem, Simulado, Status, TipoEvento } from "./types";
import { EXAMES_POR_ID } from "@/data/exames";
import { diasAte, hojeISO } from "./format";

export const STATUS: Record<Status, { rotulo: string; tom: Tom }> = {
  interesse: { rotulo: "Interesse", tom: "neutro" },
  planejado: { rotulo: "Planejado", tom: "info" },
  inscrito: { rotulo: "Inscrito", tom: "acento" },
  pago: { rotulo: "Taxa paga", tom: "acento" },
  "prova-feita": { rotulo: "Prova feita", tom: "roxo" },
  aprovado: { rotulo: "Aprovado!", tom: "sucesso" },
  espera: { rotulo: "Lista de espera", tom: "alerta" },
  "nao-aprovado": { rotulo: "Não aprovado", tom: "perigo" },
  desistiu: { rotulo: "Desisti", tom: "neutro" },
};

export type Tom = "neutro" | "info" | "acento" | "sucesso" | "alerta" | "perigo" | "roxo";

export const TIPOS_EVENTO: Record<TipoEvento, { rotulo: string; tom: Tom }> = {
  "inscricao-inicio": { rotulo: "Inscrições abrem", tom: "info" },
  "inscricao-fim": { rotulo: "Inscrições fecham", tom: "alerta" },
  pagamento: { rotulo: "Pagamento", tom: "alerta" },
  prova: { rotulo: "Prova", tom: "perigo" },
  resultado: { rotulo: "Resultado", tom: "sucesso" },
  matricula: { rotulo: "Matrícula", tom: "acento" },
  outro: { rotulo: "Lembrete", tom: "neutro" },
};

/** Vestibular só presencial em outra cidade: o site não mostra nem soma a taxa. */
export function mostraTaxa(e?: Exame): boolean {
  return !!e && e.prova !== "fora";
}

export const PROVA_ROTULO: Record<NonNullable<Exame["prova"]>, string> = {
  manaus: "Prova em Manaus",
  online: "Dá para fazer online",
  fora: "Prova só fora de Manaus",
};

export function exameDe(estado: AppState, id: string): Exame | undefined {
  return EXAMES_POR_ID[id] ?? estado.examesCustom.find((e) => e.id === id);
}

export interface EventoComExame extends Evento {
  exameId: string;
  exameNome: string;
  cor: string;
  /** Para onde ir ao tocar, quando não é a página do vestibular. */
  url?: string;
  /** Hora exata em que o prazo acaba, quando o edital diz. */
  fechaEm?: string;
  /** Etapa curta: avisa só na véspera e no dia. */
  perto?: boolean | "dia";
  /** O que fazer, no texto da notificação. */
  dica?: string;
}

const PALETA = ["#2f7a5f", "#3466b8", "#b4570f", "#8a3fb0", "#b8326b", "#0f7f8c", "#7a6a12", "#5b5bd6", "#a33c2b", "#3d7d2a"];

export function corDoExame(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETA[h % PALETA.length];
}

const ATIVOS: Status[] = ["interesse", "planejado", "inscrito", "pago", "prova-feita", "espera"];

export function todosEventos(estado: AppState, incluirInativos = false): EventoComExame[] {
  const lista: EventoComExame[] = [];
  for (const a of Object.values(estado.acompanhamentos)) {
    if (!incluirInativos && !ATIVOS.includes(a.status)) continue;
    const ex = exameDe(estado, a.exameId);
    for (const ev of a.eventos) {
      lista.push({ ...ev, exameId: a.exameId, exameNome: ex?.nome ?? a.exameId, cor: corDoExame(a.exameId) });
    }
  }
  return lista.sort((x, y) => x.data.localeCompare(y.data) || (x.hora ?? "").localeCompare(y.hora ?? ""));
}

export function proximosEventos(estado: AppState, limite = 8): EventoComExame[] {
  const hoje = hojeISO();
  return todosEventos(estado).filter((e) => e.data >= hoje).slice(0, limite);
}

/** Prazo de matrícula das suas aprovações, enquanto você não marca que já se matriculou. */
function prazosDeMatricula(estado: AppState): EventoComExame[] {
  return (estado.aprovacoes ?? [])
    .filter((a) => a.situacao === "aprovado" && a.prazoMatricula)
    .map((a) => ({
      id: `matricula-${a.id}`,
      tipo: "matricula",
      titulo: "último dia da matrícula",
      data: a.prazoMatricula!,
      confirmada: true,
      exameId: `apr-${a.id}`,
      exameNome: a.onde,
      cor: corDoExame(a.onde),
      url: "/aprovacoes/",
    }));
}

/** O que você acompanha, mais as datas de janeiro de 2027 (Enem-USP, Enem 2026, Sisu e ProUni). */
export function eventosComJaneiro(estado: AppState): EventoComExame[] {
  const jan = eventosJaneiro(estado).map((e) => ({ ...e, cor: corDoExame(e.exameId) }));
  return [...todosEventos(estado), ...jan, ...prazosDeMatricula(estado)].sort((a, b) => a.data.localeCompare(b.data));
}

/** Provas no mesmo dia (ou dias seguidos em cidades diferentes). */
export function conflitos(estado: AppState): { data: string; eventos: EventoComExame[] }[] {
  const provas = todosEventos(estado).filter((e) => e.tipo === "prova" && e.data >= hojeISO());
  const porDia = new Map<string, EventoComExame[]>();
  for (const p of provas) porDia.set(p.data, [...(porDia.get(p.data) ?? []), p]);
  return [...porDia.entries()]
    .filter(([, evs]) => new Set(evs.map((e) => e.exameId)).size > 1)
    .map(([data, eventos]) => ({ data, eventos }));
}

export function progressoChecklist(a: Acompanhamento) {
  const total = a.checklist.length;
  const feitos = a.checklist.filter((c) => c.feito).length;
  return { total, feitos, pct: total ? Math.round((feitos / total) * 100) : 0 };
}

export function mediaEnem(n: NotasEnem): number | null {
  const v = [n.ling, n.hum, n.nat, n.mat, n.red];
  if (v.some((x) => x == null)) return null;
  return (v as number[]).reduce((s, x) => s + x, 0) / 5;
}

export function notasDoSisu(estado: AppState): NotasEnem {
  const { fonte, notas } = estado.sisu;
  const enem = estado.simulados.filter((s) => s.tipo === "enem" && s.enem && mediaEnem(s.enem) != null);
  if (fonte === "ultimo" && enem.length) {
    return [...enem].sort((a, b) => b.data.localeCompare(a.data))[0].enem!;
  }
  if (fonte === "melhor" && enem.length) {
    return [...enem].sort((a, b) => (mediaEnem(b.enem!) ?? 0) - (mediaEnem(a.enem!) ?? 0))[0].enem!;
  }
  if (fonte === "acertos") return notasDeAcertos(estado.sisu.acertos, notas.red);
  return notas;
}

export function totalSat(s: Simulado): number | null {
  if (!s.sat || s.sat.ebrw == null || s.sat.math == null) return null;
  return s.sat.ebrw + s.sat.math;
}

export function proximaProva(estado: AppState): EventoComExame | undefined {
  return proximosEventos(estado, 100).find((e) => e.tipo === "prova");
}

export function urgencia(iso: string): Tom {
  const d = diasAte(iso);
  if (d < 0) return "neutro";
  if (d <= 7) return "perigo";
  if (d <= 30) return "alerta";
  return "info";
}
