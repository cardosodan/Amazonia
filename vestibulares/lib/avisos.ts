import { CICLO_CONCURSO, ehConcurso } from "@/data/concursos";
import { alvoDoEvento, type Alvo } from "./alvo";
import type { AppState, TipoAviso, TipoEvento } from "./types";
import { eventosComJaneiro, exameDe } from "./dominio";
import { inscricaoFeita } from "./feitas";
import { ONDE_RESULTADO } from "@/data/ondeResultado";
import { JANEIRO_PARA_EXAME, RESULTADOS_2027 } from "./janeiro";
import { fechou, hojeISO, horaDeManaus, parseISO, toISO } from "./format";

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
  /** O que abrir no lugar, sem trocar de página. */
  alvo?: Alvo;
  /** Vestibular de origem, quando houver. */
  exameId?: string;
  /** Só nos resultados: de quem é e o que sai ("Enem-USP 2027", "1ª chamada"). */
  resultado?: { quem: string; oque: string; onde?: string };
  /**
   * Quando a data abre ou fecha um período de inscrição.
   * Serve para escrever avisos como "falta 1 semana para abrir a inscrição".
   */
  /** Hora exata em que o prazo acaba, quando o edital diz. */
  fechaEm?: string;
  /** Etapa curta: avisa só na véspera e no dia. */
  perto?: boolean | "dia";
  /** O que fazer, no texto da notificação. */
  dica?: string;
  marco?: {
    papel: "abre" | "fecha";
    /** A inscrição já existia: o que começa neste dia é poder usar o Enem 2026. */
    enemNovo?: boolean;
    /** "Fuvest", "Enem-USP 2027" */
    quem: string;
    /** "a inscrição", "a 1ª fase" */
    oque: string;
    inscricao: boolean;
    /** Data da outra ponta do período, quando conhecida. */
    par?: string;
    /** Você já marcou que se inscreveu: não precisa mais de aviso da inscrição. */
    feito?: boolean;
    /** Vestibular e ciclo que o botão "Já fiz a inscrição" marca. */
    alvo?: { exameId: string; ciclo: string };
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
};

function menosDias(iso: string, n: number) {
  const d = parseISO(iso);
  d.setDate(d.getDate() - n);
  return toISO(d);
}

function diasEntre(de: string, ate: string) {
  return Math.round((parseISO(ate).getTime() - parseISO(de).getTime()) / 86_400_000);
}

/** Todos os compromissos futuros (de hoje em diante) do que você acompanha. */
export function compromissos(estado: AppState, hoje = hojeISO()): Compromisso[] {
  const out: Compromisso[] = [];
  const vistos = new Set<string>();
  const add = (c: Compromisso, chave: string) => {
    if (c.data < hoje || fechou({ fim: c.data, fechaEm: c.fechaEm }) || vistos.has(chave)) return;
    vistos.add(chave);
    out.push(c);
  };

  const eventos = eventosComJaneiro(estado);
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
    const oQue = VERBO[tipo] ?? ev.titulo;
    const [alvoId, alvoCiclo] = JANEIRO_PARA_EXAME[ev.exameId] ?? [ev.exameId, ehConcurso(ev.exameId) ? CICLO_CONCURSO : exameDe(estado, ev.exameId)?.custom ? "Seu calendário" : "Ingresso 2028"];
    const ehInscricao = ev.tipo === "inscricao-inicio" || ev.tipo === "inscricao-fim";
    add(
      {
        id: `ev:${ev.exameId}:${ev.id}`,
        tipo,
        data: ev.data,
        fechaEm: ev.fechaEm,
        perto: ev.perto,
        dica: ev.dica,
        titulo: `${ev.exameNome}: ${oQue}${ev.hora ? ` (${ev.hora})` : ""}`,
        resultado: ev.tipo === "resultado" ? { quem: ev.exameNome, oque: ev.titulo, onde: (RESULTADOS_2027[ev.exameId]?.onde ?? ONDE_RESULTADO[ev.exameId])?.como } : undefined,
        origem: ev.exameNome,
        confirmada: ev.confirmada,
        url: ev.url ?? `/vestibulares/?id=${encodeURIComponent(ev.exameId)}`,
        exameId: ev.url ? undefined : ev.exameId,
        alvo: alvoDoEvento(estado, ev.exameId),
        marco: ehInscricao
          ? {
              papel: ev.tipo === "inscricao-inicio" ? "abre" : "fecha",
              enemNovo: ev.tipo === "inscricao-inicio" && /Enem 2026/.test(ev.titulo),
              quem: ev.exameNome,
              oque: "a inscrição",
              inscricao: true,
              par: parDoEvento.get(`${ev.exameId}:${ev.id}`),
              feito: inscricaoFeita(estado, alvoId, alvoCiclo),
              alvo: { exameId: alvoId, ciclo: alvoCiclo },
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
      const marco = { quem, oque: "a inscrição", inscricao: true, feito: inscricaoFeita(estado, a.exameId, j.ciclo), alvo: { exameId: a.exameId, ciclo: j.ciclo } };
      if (j.ini) add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:ini`, alvo: { exameId: a.exameId, ciclo: j.ciclo }, tipo: "inscricao-inicio", data: j.ini, titulo: `${quem}: inscrições abrem`, marco: { ...marco, papel: "abre", par: j.fim } }, `${a.exameId}|inscricao-inicio|${j.ini}`);
      add({ ...base, id: `jan:${a.exameId}:${j.ciclo}:fim`, alvo: { exameId: a.exameId, ciclo: j.ciclo }, tipo: "inscricao-fim", data: j.fim, fechaEm: j.fechaEm, titulo: `${quem}: último dia de inscrição`, marco: { ...marco, papel: "fecha", par: j.ini } }, `${a.exameId}|inscricao-fim|${j.fim}`);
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
  return compromissos(estado, hoje).filter((c) => !c.marco?.feito && cfg.tipos.includes(c.tipo) && !cfg.silenciados.includes(c.id));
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
  if (c.resultado) {
    const { quem } = c.resultado;
    const oque = c.resultado.oque.replace(` do ${quem}`, "");
    const sai = d === 0 ? (c.confirmada ? "sai hoje" : "deve sair hoje") : d === 1 ? (c.confirmada ? "sai amanhã" : "deve sair amanhã") : `sai em ${d} dias`;
    const ver = `${c.resultado.onde ?? "Veja no site oficial"}. Toque para ver o link.`;
    // Enem e SAT dão nota, não vaga
    const dica = d > 0 ? "" : /^Enem 20/.test(quem) ? " Coloque a nota em Onde eu passo para ver seus cursos." : /^SAT/.test(quem) ? ` ${ver}` : ` ${ver} ${c.dica ?? "Passou? Anote na aba Aprovações."}`;
    return { titulo: `${quem}: ${oque.charAt(0).toLowerCase() + oque.slice(1)} ${sai}`, corpo: `${maiuscula(quando)}.${estimada && d === 0 ? " Data estimada, pode atrasar." : estimada}${dica}` };
  }
  if (!m) {
    const prefixo = d === 0 ? "Hoje" : d === 1 ? "Amanhã" : maiuscula(falta(d));
    return { titulo: `${prefixo} – ${c.titulo}`, corpo: `${maiuscula(quando)}.${c.dica ? ` ${c.dica}` : ""}${estimada}` };
  }
  const { quem, oque, inscricao, par } = m;
  if (m.enemNovo) return {
    titulo: `${quem}: ${d === 0 ? "já aceita" : d === 1 ? "amanhã passa a aceitar" : `${falta(d)} para aceitar`} o Enem 2026`,
    corpo: `${c.dica ?? ""}${par ? ` Vai até ${dataPorExtenso(par)}.` : ""}`.trim(),
  };
  if (m.papel === "abre") {
    // fase de um dia só (ex.: prova única)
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
  const dica = inscricao && m.alvo ? " Já se inscreveu? Marque no site e estes avisos param." : "";
  const hora = c.fechaEm ? `, às ${horaDeManaus(c.fechaEm)} de Manaus` : "";
  return { titulo: `${quem}: ${t}`, corpo: `${d === 0 ? "Fecha hoje" : `Fecha ${quando}`}${hora}.${estimada}${dica}` };
}

/**
 * Quantos dias antes avisar. Resultado não pede preparo: chega na véspera (se
 * você escolheu "1 dia antes") e sempre no dia, mesmo com "No dia" desligado.
 * As etapas de quem já se inscreveu (matrícula, lista de espera) duram poucos
 * dias: chegam sempre na véspera e no dia.
 */
export function diasDoAviso(c: Compromisso, antecedencias: number[]): number[] {
  const dias = c.perto === "dia" ? [0] : c.perto ? [1, 0] : c.tipo === "resultado" ? [...antecedencias.filter((d) => d <= 1), 0] : antecedencias;
  return [...new Set(dias)].sort((a, b) => b - a);
}

/** Avisos que ainda vão disparar, já com o texto da notificação. */
export function lembretes(estado: AppState, hoje = hojeISO()): Lembrete[] {
  const out: Lembrete[] = [];
  /** Ordem no mesmo dia: num dia cheio, os últimos chegam juntos num resumo. */
  const ordem = new Map<string, number>();
  const dias = [...new Set(estado.avisos.antecedencias)].sort((a, b) => b - a);
  const durante = estado.avisos.durante !== false;
  for (const c of compromissosAtivos(estado, hoje)) {
    // a FGV junta vários cursos num evento só, que já nasce das inscrições feitas
    const inscrito = c.id.includes("j27-fgv-res") || (!!c.alvo?.ciclo && inscricaoFeita(estado, c.alvo.exameId, c.alvo.ciclo));
    for (const d of diasDoAviso(c, dias)) {
      const quando = menosDias(c.data, d);
      if (quando < hoje) continue;
      // período curto: "falta 1 semana para acabar" antes mesmo de abrir só confunde
      if (c.marco?.papel === "fecha" && c.marco.par && quando <= c.marco.par && d > 0) continue;
      const aviso = { id: `${c.id}:${d}`, quando, ...textoAviso(c, d), url: c.url };
      const prazo = !c.resultado && (aviso.titulo.startsWith("Hoje – ") || /último dia|fecha/i.test(aviso.titulo));
      ordem.set(aviso.id, d === 0 && c.resultado && inscrito ? 0 : d === 0 && prazo ? 1 : prazo ? 2 : c.resultado && inscrito ? 3 : d === 0 ? 4 : 5);
      out.push(aviso);
    }
    // enquanto o período está aberto: um lembrete por semana, longe dos outros avisos
    const m = c.marco;
    if (durante && m?.papel === "fecha" && m.par && diasEntre(m.par, c.data) >= 14) {
      const perto = (iso: string) => dias.some((d) => Math.abs(diasEntre(iso, menosDias(c.data, d))) <= 2) || Math.abs(diasEntre(iso, m.par!)) <= 2;
      for (let k = 1; k <= 104; k++) {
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
  // no mesmo dia: resultado de onde você se inscreveu, depois os prazos, depois o resto
  const lugar = (l: Lembrete) => ordem.get(l.id) ?? 6;
  return out.sort((a, b) => a.quando.localeCompare(b.quando) || lugar(a) - lugar(b) || a.titulo.localeCompare(b.titulo));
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

export type CategoriaEvento = "atencao" | "inscricoes" | "provas" | "resultados" | "tarefas";

export const CATEGORIAS_EVENTO: { id: Exclude<CategoriaEvento, "atencao">; rotulo: string; sub: string }[] = [
  { id: "inscricoes", rotulo: "Inscrições e taxas", sub: "Quando abre, quando fecha, quando pagar" },
  { id: "provas", rotulo: "Provas", sub: "Dias de prova dos vestibulares" },
  { id: "resultados", rotulo: "Resultados e matrícula", sub: "Listas, chamadas e matrícula" },
  { id: "tarefas", rotulo: "Lembretes e metas", sub: "Suas tarefas e lembretes dos vestibulares" },
];

export function categoriaDe(c: Compromisso): Exclude<CategoriaEvento, "atencao"> {
  if (c.tipo === "prova") return "provas";
  if (c.tipo === "resultado" || c.tipo === "matricula") return "resultados";
  if (c.tipo === "tarefa") return "tarefas";
  return "inscricoes";
}

/** O que mais pede ação: prazos finais e provas nos próximos 30 dias, e tudo que acontece em até 7 dias. */
export function ehUrgente(c: Compromisso, hoje = hojeISO()) {
  const n = Math.round((parseISO(c.data).getTime() - parseISO(hoje).getTime()) / 86_400_000);
  return n <= 7 || (n <= 30 && (c.tipo === "inscricao-fim" || c.tipo === "prova" || c.tipo === "pagamento"));
}
