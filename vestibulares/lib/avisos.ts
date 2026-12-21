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
  /**
   * Quando a data abre ou fecha um período (inscrição ou fase de olimpíada).
   * Serve para escrever avisos como "falta 1 semana para abrir a inscrição".
   */
  marco?: {
    papel: "abre" | "fecha";
    /** "Fuvest", "OBMEP 2027" */
    quem: string;
    /** "a inscrição", "a 1ª fase" */
    oque: string;
    inscricao: boolean;
    /** Data da outra ponta do período, quando conhecida. */
    par?: string;
    /** Você já marcou que se inscreveu: não precisa mais de aviso da inscrição. */
    feito?: boolean;
  };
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
  olimpiada: "Olimpíadas que você segue (inscrições e provas)",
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

function diasEntre(de: string, ate: string) {
  return Math.round((parseISO(ate).getTime() - parseISO(de).getTime()) / 86_400_000);
}

/** Status em que a inscrição já foi feita. */
const JA_INSCRITO = ["inscrito", "pago", "prova-feita", "aprovado", "espera"];

/** "Edição 2027" vira "OBMEP 2027"; "Edição 2027.1" vira "OBGP 2027.1". */
function nomeEdicao(sigla: string, ciclo: string) {
  const ano = ciclo.match(/20\d\d(\.\d)?/)?.[0];
  return ano ? `${sigla} ${ano}` : sigla;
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

  const eventos = todosEventos(estado);
  /** Para cada evento de inscrição, a outra ponta do mesmo período (se houver). */
  const parDoEvento = new Map<string, string>();
  for (const ev of eventos) {
    if (ev.tipo !== "inscricao-inicio") continue;
    const fim = eventos.find((x) => x.exameId === ev.exameId && x.tipo === "inscricao-fim" && x.data >= ev.data);
    const outroInicio = eventos.find((x) => x.exameId === ev.exameId && x.tipo === "inscricao-inicio" && x.data > ev.data && (!fim || x.data <= fim.data));
    if (fim && !outroInicio) {
      parDoEvento.set(`${ev.exameId}:${ev.id}`, fim.data);
      parDoEvento.set(`${fim.exameId}:${fim.id}`, ev.data);
    }
  }

  for (const ev of eventos) {
    const tipo = DE_EVENTO[ev.tipo];
    const oQue = ev.tipo === "prova" || ev.tipo === "outro" ? ev.titulo : VERBO[tipo] ?? ev.titulo;
    const ehInscricao = ev.tipo === "inscricao-inicio" || ev.tipo === "inscricao-fim";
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
        marco: ehInscricao
          ? {
              papel: ev.tipo === "inscricao-inicio" ? "abre" : "fecha",
              quem: ev.exameNome,
              oque: "a inscrição",
              inscricao: true,
              par: parDoEvento.get(`${ev.exameId}:${ev.id}`),
              feito: JA_INSCRITO.includes(estado.acompanhamentos[ev.exameId]?.status ?? ""),
            }
          : undefined,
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
      const marco = { quem, oque: "a inscrição", inscricao: true, feito: JA_INSCRITO.includes(a.status) };
      if (j.ini) add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:ini`, tipo: "inscricao-inicio", data: j.ini, titulo: `${quem}: inscrições abrem`, marco: { ...marco, papel: "abre", par: j.fim } }, `${a.exameId}|inscricao-inicio|${j.ini}`);
      add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:fim`, tipo: "inscricao-fim", data: j.fim, titulo: `${quem}: último dia de inscrição`, marco: { ...marco, papel: "fecha", par: j.ini } }, `${a.exameId}|inscricao-fim|${j.fim}`);
    }
  }

  for (const o of OLIMPIADAS.filter((x) => estado.olimpiadas.includes(x.id))) {
    for (const j of o.janelas) {
      const quem = nomeEdicao(o.sigla, j.ciclo);
      const base = { tipo: "olimpiada" as const, origem: o.sigla, confirmada: j.confirmada, url: `/olimpiadas/?o=${o.id}` };
      const marco = { quem, oque: "a inscrição", inscricao: true };
      if (j.ini) add({ ...base, id: `olimp:${o.id}:${j.ciclo}:ini`, data: j.ini, titulo: `${quem}: inscrições abrem`, marco: { ...marco, papel: "abre", par: j.fim } }, `olimp:${o.id}:${j.ini}:ini`);
      add({ ...base, id: `olimp:${o.id}:${j.ciclo}:fim`, data: j.fim, titulo: `${quem}: último dia de inscrição`, marco: { ...marco, papel: "fecha", par: j.ini } }, `olimp:${o.id}:${j.fim}:fim`);
    }
    for (const f of o.fases ?? []) {
      const quem = nomeEdicao(o.sigla, f.ciclo);
      const base = { tipo: "olimpiada" as const, origem: o.sigla, confirmada: f.confirmada, url: `/olimpiadas/?o=${o.id}` };
      const marco = { quem, oque: `a ${f.titulo}`, inscricao: false };
      if (f.fim) {
        add({ ...base, id: `fase:${o.id}:${f.ciclo}:${f.titulo}:ini`, data: f.ini, titulo: `${quem}: começa a ${f.titulo}`, marco: { ...marco, papel: "abre", par: f.fim } }, `fase:${o.id}:${f.ini}:ini`);
        add({ ...base, id: `fase:${o.id}:${f.ciclo}:${f.titulo}:fim`, data: f.fim, titulo: `${quem}: termina a ${f.titulo}`, marco: { ...marco, papel: "fecha", par: f.ini } }, `fase:${o.id}:${f.fim}:fim`);
      } else {
        add({ ...base, id: `fase:${o.id}:${f.ciclo}:${f.titulo}`, data: f.ini, titulo: `${quem}: ${f.titulo}`, marco: { ...marco, papel: "abre" } }, `fase:${o.id}:${f.ini}`);
      }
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

function falta(d: number) {
  if (d === 7) return "falta 1 semana";
  if (d === 14) return "faltam 2 semanas";
  if (d === 30) return "falta 1 mês";
  return `faltam ${d} dias`;
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Texto do aviso que chega `d` dias antes da data do compromisso. */
export function textoAviso(c: Compromisso, d: number): { titulo: string; corpo: string } {
  const quando = dataPorExtenso(c.data);
  const estimada = c.confirmada ? "" : " Data estimada: confira no site oficial.";
  const m = c.marco;
  if (!m) {
    const prefixo = d === 0 ? "Hoje" : d === 1 ? "Amanhã" : maiuscula(falta(d));
    return { titulo: `${prefixo} – ${c.titulo}`, corpo: `${maiuscula(quando)}.${estimada}` };
  }
  const { quem, oque, inscricao, par } = m;
  if (m.papel === "abre") {
    // fase de um dia só (ex.: prova da OBA)
    if (!inscricao && !par) {
      const t = d === 0 ? `${oque} é hoje` : d === 1 ? `${oque} é amanhã` : `${falta(d)} para ${oque}`;
      return { titulo: `${quem}: ${t}`, corpo: `${maiuscula(quando)}.${estimada}` };
    }
    const verbo = inscricao ? "abrir a inscrição" : `começar ${oque}`;
    const t =
      d === 0 ? (inscricao ? "a inscrição abre hoje" : `${oque} começa hoje`)
      : d === 1 ? (inscricao ? "a inscrição abre amanhã" : `${oque} começa amanhã`)
      : `${falta(d)} para ${verbo}`;
    const corpo = par ? `${d === 0 ? "Vai" : `${inscricao ? "Abre" : "Começa"} ${quando} e vai`} até ${dataPorExtenso(par)}.` : `${maiuscula(quando)}.`;
    return { titulo: `${quem}: ${t}`, corpo: corpo + estimada };
  }
  const t =
    d === 0 ? (inscricao ? "hoje é o último dia de inscrição" : `hoje é o último dia d${oque}`)
    : d === 1 ? (inscricao ? "amanhã é o último dia de inscrição" : `${oque} acaba amanhã`)
    : `${falta(d)} para acabar ${oque}`;
  const dica = inscricao && c.exameId ? " Já se inscreveu? Marque em Vestibulares e estes avisos param." : "";
  return { titulo: `${quem}: ${t}`, corpo: `${d === 0 ? "Fecha hoje" : `Fecha ${quando}`}.${estimada}${dica}` };
}

/** Avisos que ainda vão disparar, já com o texto da notificação. */
export function lembretes(estado: AppState, hoje = hojeISO()): Lembrete[] {
  const out: Lembrete[] = [];
  const dias = [...new Set(estado.avisos.antecedencias)].sort((a, b) => b - a);
  const durante = estado.avisos.durante !== false;
  for (const c of compromissosAtivos(estado, hoje)) {
    if (c.marco?.feito) continue;
    for (const d of dias) {
      const quando = menosDias(c.data, d);
      if (quando < hoje) continue;
      // período curto: "falta 1 semana para acabar" antes mesmo de abrir só confunde
      if (c.marco?.papel === "fecha" && c.marco.par && quando <= c.marco.par && d > 0) continue;
      out.push({ id: `${c.id}:${d}`, quando, ...textoAviso(c, d), url: c.url });
    }
    // enquanto o período está aberto: um lembrete por semana, longe dos outros avisos
    const m = c.marco;
    if (durante && m?.papel === "fecha" && m.par && diasEntre(m.par, c.data) >= 14) {
      const perto = (iso: string) => dias.some((d) => Math.abs(diasEntre(iso, menosDias(c.data, d))) <= 2) || Math.abs(diasEntre(iso, m.par!)) <= 2;
      for (let k = 1; ; k++) {
        const quando = menosDias(m.par, -7 * k);
        if (quando >= c.data) break;
        if (quando < hoje || perto(quando) || diasEntre(quando, c.data) < 10) continue;
        const n = diasEntre(quando, c.data);
        out.push({
          id: `${c.id}:durante:${k}`,
          quando,
          titulo: `${m.quem}: ${m.inscricao ? "a inscrição está aberta" : `${m.oque} está acontecendo`}`,
          corpo: `Vai até ${dataPorExtenso(c.data)}. ${n === 1 ? "Falta 1 dia" : `Faltam ${n} dias`}.${c.confirmada ? "" : " Data estimada: confira no site oficial."}`,
          url: c.url,
        });
      }
    }
  }
  return out.sort((a, b) => a.quando.localeCompare(b.quando) || a.titulo.localeCompare(b.titulo));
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
  { id: "olimpiadas", rotulo: "Olimpíadas", sub: "Inscrições e provas das olimpíadas que você segue" },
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
