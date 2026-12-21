import type { AppState, TipoAviso, TipoEvento } from "./types";
import { exameDe, todosEventos } from "./dominio";
import { hojeISO, parseISO, toISO } from "./format";
import { OLIMPIADAS } from "@/data/olimpiadas";

/** Algo com data que pode gerar aviso: prazo, prova, resultado, tarefa… */
export interface Compromisso {
  id: string;
  tipo: TipoAviso;
  /** YYYY-MM-DD */
  data: string;
  /** Ex.: "Insper: inscrições fecham" */
  titulo: string;
  origem: string;
  confirmada: boolean;
  /** Caminho dentro do site para abrir ao tocar no aviso. */
  url: string;
  /** Vestibular de origem, quando houver. */
  exameId?: string;
}

/** Um aviso pronto para disparar num dia específico. */
export interface Lembrete {
  id: string;
  /** Dia em que o aviso deve chegar (YYYY-MM-DD, horário de Manaus). */
  quando: string;
  titulo: string;
  corpo: string;
  url: string;
}

export const TIPOS_AVISO: Record<TipoAviso, string> = {
  "inscricao-inicio": "Inscrições abrindo",
  "inscricao-fim": "Inscrições fechando",
  pagamento: "Pagamento da taxa",
  prova: "Provas",
  resultado: "Resultados",
  matricula: "Matrícula",
  olimpiada: "Inscrições de olimpíadas que você segue",
  tarefa: "Suas tarefas com data e lembretes",
};

export const ANTECEDENCIAS = [
  { dias: 30, rotulo: "30 dias antes" },
  { dias: 15, rotulo: "15 dias antes" },
  { dias: 7, rotulo: "1 semana antes" },
  { dias: 3, rotulo: "3 dias antes" },
  { dias: 1, rotulo: "1 dia antes" },
  { dias: 0, rotulo: "No dia" },
];

const DE_EVENTO: Record<TipoEvento, TipoAviso> = {
  "inscricao-inicio": "inscricao-inicio",
  "inscricao-fim": "inscricao-fim",
  pagamento: "pagamento",
  prova: "prova",
  resultado: "resultado",
  matricula: "matricula",
  outro: "tarefa",
};

const VERBO: Partial<Record<TipoAviso, string>> = {
  "inscricao-inicio": "inscrições abrem",
  "inscricao-fim": "último dia de inscrição",
  pagamento: "prazo do pagamento",
  matricula: "matrícula",
  resultado: "resultado",
};

function menosDias(iso: string, n: number) {
  const d = parseISO(iso);
  d.setDate(d.getDate() - n);
  return toISO(d);
}

/** Todos os compromissos futuros (de hoje em diante) do que você acompanha. */
export function compromissos(estado: AppState, hoje = hojeISO()): Compromisso[] {
  const out: Compromisso[] = [];
  const vistos = new Set<string>();
  const add = (c: Compromisso, chave: string) => {
    if (c.data < hoje || vistos.has(chave)) return;
    vistos.add(chave);
    out.push(c);
  };

  for (const ev of todosEventos(estado)) {
    const tipo = DE_EVENTO[ev.tipo];
    const oQue = ev.tipo === "prova" || ev.tipo === "outro" ? ev.titulo : VERBO[tipo] ?? ev.titulo;
    add(
      {
        id: `ev:${ev.exameId}:${ev.id}`,
        tipo,
        data: ev.data,
        titulo: `${ev.exameNome}: ${oQue}${ev.hora ? ` (${ev.hora})` : ""}`,
        origem: ev.exameNome,
        confirmada: ev.confirmada,
        url: `/vestibulares/?id=${encodeURIComponent(ev.exameId)}`,
        exameId: ev.exameId,
      },
      `${ev.exameId}|${tipo}|${ev.data}`,
    );
  }

  // janelas publicadas de outros ciclos dos vestibulares que você acompanha
  for (const a of Object.values(estado.acompanhamentos)) {
    if (["aprovado", "nao-aprovado", "desistiu"].includes(a.status)) continue;
    const ex = exameDe(estado, a.exameId);
    for (const j of ex?.janelas ?? []) {
      // janelas de ciclos anteriores ao seu ingresso (ex.: "Sisu 2027" para quem entra em 2028) não servem para você
      const ano = Number(j.ciclo.match(/20\d\d/)?.[0]);
      if (ano && ano < estado.perfil.anoIngresso) continue;
      const base = { origem: ex!.nome, confirmada: j.confirmada, url: `/inscricoes/?f=${encodeURIComponent(a.exameId)}`, exameId: a.exameId };
      // "Sisu 2027" já diz o nome; "Ingresso 2027.1" precisa do nome do vestibular junto
      const primeiro = ex!.nome.split(/[\s(]/)[0].toLowerCase();
      const quem = j.ciclo.toLowerCase().includes(primeiro) ? j.ciclo : `${ex!.nome} (${j.ciclo})`;
      if (j.ini) add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:ini`, tipo: "inscricao-inicio", data: j.ini, titulo: `${quem}: inscrições abrem` }, `${a.exameId}|inscricao-inicio|${j.ini}`);
      add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:fim`, tipo: "inscricao-fim", data: j.fim, titulo: `${quem}: último dia de inscrição` }, `${a.exameId}|inscricao-fim|${j.fim}`);
    }
  }

  for (const o of OLIMPIADAS.filter((x) => estado.olimpiadas.includes(x.id))) {
    for (const j of o.janelas) {
      const base = { tipo: "olimpiada" as const, origem: o.sigla, confirmada: j.confirmada, url: `/olimpiadas/?o=${o.id}` };
      if (j.ini) add({ ...base, id: `olimp:${o.id}:${j.ciclo}:ini`, data: j.ini, titulo: `${o.sigla}: inscrições abrem (${j.ciclo})` }, `olimp:${o.id}:${j.ini}:ini`);
      add({ ...base, id: `olimp:${o.id}:${j.ciclo}:fim`, data: j.fim, titulo: `${o.sigla}: último dia de inscrição (${j.ciclo})` }, `olimp:${o.id}:${j.fim}:fim`);
    }
  }

  for (const t of estado.tarefas) {
    if (t.feito || !t.data) continue;
    add({ id: `tarefa:${t.id}`, tipo: "tarefa", data: t.data, titulo: t.texto, origem: "Tarefa", confirmada: true, url: "/" }, `tarefa:${t.id}`);
  }

  return out.sort((a, b) => a.data.localeCompare(b.data) || a.titulo.localeCompare(b.titulo));
}

export function compromissosAtivos(estado: AppState, hoje = hojeISO()) {
  const cfg = estado.avisos;
  return compromissos(estado, hoje).filter((c) => cfg.tipos.includes(c.tipo) && !cfg.silenciados.includes(c.id));
}

export function dataPorExtenso(iso: string) {
  return parseISO(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
}

/** Avisos que ainda vão disparar, já com o texto da notificação. */
export function lembretes(estado: AppState, hoje = hojeISO()): Lembrete[] {
  const out: Lembrete[] = [];
  const dias = [...new Set(estado.avisos.antecedencias)].sort((a, b) => b - a);
  for (const c of compromissosAtivos(estado, hoje)) {
    for (const d of dias) {
      const quando = menosDias(c.data, d);
      if (quando < hoje) continue;
      const prefixo = d === 0 ? "Hoje" : d === 1 ? "Amanhã" : `Em ${d} dias`;
      out.push({
        id: `${c.id}:${d}`,
        quando,
        titulo: `${prefixo}: ${c.titulo}`,
        corpo: `${dataPorExtenso(c.data)}${c.confirmada ? "" : " · data estimada, confira no site oficial"}`,
        url: c.url,
      });
    }
  }
  return out.sort((a, b) => a.quando.localeCompare(b.quando));
}

/** Hash curto e estável (FNV-1a) para saber se algo mudou. */
export function assinatura(valor: unknown): string {
  const s = JSON.stringify(valor);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

export function assinaturaCalendario(estado: AppState) {
  return assinatura({ c: compromissosAtivos(estado).map((c) => [c.id, c.data, c.titulo, c.confirmada]), a: estado.avisos.antecedencias });
}

export type CategoriaEvento = "atencao" | "inscricoes" | "provas" | "vagas-olimpicas" | "olimpiadas" | "resultados" | "tarefas";

export const CATEGORIAS_EVENTO: { id: Exclude<CategoriaEvento, "atencao">; rotulo: string; sub: string }[] = [
  { id: "inscricoes", rotulo: "Inscrições e taxas", sub: "Quando abre, quando fecha, quando pagar" },
  { id: "provas", rotulo: "Provas", sub: "Dias de prova dos vestibulares" },
  { id: "vagas-olimpicas", rotulo: "Vagas olímpicas", sub: "Seleções para quem tem medalha" },
  { id: "olimpiadas", rotulo: "Olimpíadas", sub: "Inscrições das olimpíadas que você segue" },
  { id: "resultados", rotulo: "Resultados e matrícula", sub: "Listas, chamadas e matrícula" },
  { id: "tarefas", rotulo: "Lembretes e metas", sub: "Suas tarefas e lembretes dos vestibulares" },
];

export function categoriaDe(c: Compromisso, estado: AppState): Exclude<CategoriaEvento, "atencao"> {
  if (c.exameId && exameDe(estado, c.exameId)?.categoria === "olimpica") return "vagas-olimpicas";
  if (c.tipo === "olimpiada") return "olimpiadas";
  if (c.tipo === "prova") return "provas";
  if (c.tipo === "resultado" || c.tipo === "matricula") return "resultados";
  if (c.tipo === "tarefa") return "tarefas";
  return "inscricoes";
}

/** O que mais pede ação: prazos finais e provas nos próximos 30 dias, e tudo que acontece em até 7 dias. */
export function ehUrgente(c: Compromisso, hoje = hojeISO()) {
  const n = Math.round((parseISO(c.data).getTime() - parseISO(hoje).getTime()) / 86_400_000);
  return n <= 7 || (n <= 30 && (c.tipo === "inscricao-fim" || c.tipo === "prova" || c.tipo === "pagamento" || c.tipo === "olimpiada"));
}
