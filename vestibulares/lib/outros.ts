import { INSTITUICOES } from "@/data/instituicoes";
import { RUF_2025, RUF_PARTICULARES } from "@/data/ruf";
import { CAPITAIS } from "./locais";
import { AREAS_OUTROS } from "./areasOutros";
import { mediaEnem } from "./dominio";
import { normalizar } from "./format";
import { atendeMinimos, comparar, concorrenciaAC, notaPonderada, porFolga, type BaseSisu, type CursoOficial } from "./sisu";
import type { NotasEnem } from "./types";

// ---------------------------------------------------------------- dados (scripts/gerar_outros.ts)

const guardados = new Map<string, Promise<unknown>>();
function carregar<T>(nome: string): Promise<T> {
  let p = guardados.get(nome) as Promise<T> | undefined;
  if (!p) {
    p = fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/outros-${nome}.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<T>;
    });
    guardados.set(nome, p);
    p.catch(() => guardados.delete(nome));
  }
  return p;
}

let base: Promise<BaseSisu> | null = null;
/** Todos os cursos do Sisu que não aparecem no modo verde, no mesmo formato da base do site. */
export function carregarOutros(): Promise<BaseSisu> {
  base ??= carregar<BaseSisu>("sisu").then((b) => ({ ...b, areas: AREAS_OUTROS }));
  base.catch(() => { base = null; });
  return base;
}

export interface CursoUsp {
  curso: string;
  grau: string;
  turno: string;
  unidade: string;
  cidade: string;
  area: string;
  pesos: CursoOficial["pesos"];
  min: CursoOficial["min"];
  /** Ponto final mínimo da ampla: 1ª e 3ª chamadas de 2026 e 7ª de 2025. */
  c1: number | null;
  c3: number | null;
  c25: number | null;
}
export const carregarUsp = () => carregar<CursoUsp[]>("usp");

export interface BaseProuni {
  edicoes: string[];
  curso: string[];
  ies: [nome: string, sigla: string][];
  campus: string[];
  cidade: string[];
  turno: string[];
  area: string[];
  /** [curso, ies, câmpus, cidade, uf, turno, bolsa, cortes de cada edição (0 = sem corte), código do curso] */
  linhas: [number, number, number, number, string, number, 100 | 50, number[], number][];
}
export const carregarProuni = () => carregar<BaseProuni>("prouni");

// ---------------------------------------------------------------- linhas das listas

export type Fonte = "sisu" | "usp" | "p100" | "p50";
export const FONTES: Record<Fonte, string> = { sisu: "Sisu", usp: "Enem-USP", p100: "ProUni 100%", p50: "ProUni 50%" };

/** Uma oferta (curso + faculdade + turno) já comparada com a nota. */
export interface LinhaOutro {
  /** O que vai para "Minha lista": o número do curso no Sisu, ou "usp-o-…" e "pu-…". */
  id: string;
  fonte: Fonte;
  curso: string;
  /** Nome sem habilitação ("Letras"), e ele sem acento. */
  base: string;
  chaveCurso: string;
  ies: string;
  iesNome: string;
  /** O que identifica a faculdade nos filtros: sigla (públicas) ou nome (particulares). */
  fac: string;
  publica: boolean;
  /** Etiqueta do RUF 2025; null quando não temos a posição. */
  ruf: { top: boolean; texto: string; pos: number } | null;
  /** Particular das mais conhecidas. */
  conhecida: boolean;
  cidade: string;
  uf: string;
  regiao: string;
  capital: boolean;
  area: string;
  turno: string;
  grau?: string;
  /** Pública Federal, Pública Estadual… ou Particular. */
  cat: string;
  campus?: string;
  pesos?: number[];
  rotuloPesos?: string;
  min?: CursoOficial["min"];
  corte: number;
  rotuloCorte: string;
  /** Cortes anteriores, do mais antigo para o mais novo. */
  historico?: { nome: string; valor: number | null }[];
  concorrencia?: number | null;
  sua: number | null;
  margem: number | null;
  ok: boolean;
  faltas: string[];
  /** Texto em que a busca procura, sem acento. */
  alvo: string;
  sisu?: CursoOficial;
}

const REGIAO: Record<string, string> = {};
for (const [r, ufs] of Object.entries({ Norte: "AC AM AP PA RO RR TO", Nordeste: "AL BA CE MA PB PE PI RN SE", "Centro-Oeste": "DF GO MS MT", Sudeste: "ES MG RJ SP", Sul: "PR RS SC" })) for (const u of ufs.split(" ")) REGIAO[u] = r;
export const REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];

/** "Letras - Língua Inglesa" e "ABI - Letras" ficam juntos, em "Letras". */
export function nomeBase(curso: string): string {
  return curso.replace(/^(abi|área básica de ingresso)\s*-\s*/i, "").replace(/\s*\(.*$/, "").split(/\s+[-–]\s+|:\s+/)[0].trim();
}

/** Textos sem acento de cada oferta: não mudam com a nota, então são feitos uma vez só. */
const textos = new Map<string, { base: string; chaveCurso: string; alvo: string }>();
function textosDe(id: string, curso: string, ies: string, iesNome: string, cidade: string, uf: string) {
  let t = textos.get(id);
  if (!t) {
    const base = nomeBase(curso);
    t = { base, chaveCurso: normalizar(base), alvo: normalizar(`${curso} ${ies} ${iesNome} ${cidade} ${uf}`) };
    textos.set(id, t);
  }
  return t;
}

/** Posição entre as públicas no RUF 2025, pela sigla do Sisu. */
const RUF_SIGLA = new Map<string, number>();
for (const r of RUF_2025) for (const s of r.id === "usp" ? ["USP"] : INSTITUICOES.find((i) => i.id === r.id)?.sisu ?? []) RUF_SIGLA.set(s, r.publica);
const rufPublica = (ies: string) => {
  const p = RUF_SIGLA.get(ies);
  return p ? { top: true, texto: `RUF #${p}`, pos: p } : { top: false, texto: "Fora do top 50", pos: 900 };
};
const RUF_PART = new Map(Object.entries(RUF_PARTICULARES).map(([s, p]) => [s.toUpperCase().replace(/[^A-Z]/g, ""), p]));
/** Das outras particulares só sabemos se entram no ranking, que é só de universidades. */
const rufParticular = (sigla: string, nome: string) => {
  const p = /^(pontif|universidade)/i.test(nome) ? RUF_PART.get(sigla.toUpperCase().replace(/[^A-Z]/g, "")) : undefined;
  if (p) return p <= 50 ? { top: true, texto: `RUF #${p} geral`, pos: p } : { top: false, texto: "Fora do top 50", pos: p };
  return /^(pontif|universidade)/i.test(nome) ? null : { top: false, texto: "Não entra no RUF", pos: 999 };
};

export function linhasSisu(b: BaseSisu, notas: NotasEnem): LinhaOutro[] {
  return b.cursos.flatMap((c) => {
    const { sua, corte, margem } = comparar(notas, c);
    if (corte == null) return []; // sobraram vagas: não há corte para comparar
    const { ok, faltas } = atendeMinimos(notas, c);
    const id = String(c.id);
    return [{
      id, fonte: "sisu" as const, curso: c.curso, ...textosDe(id, c.curso, c.ies, c.iesNome, c.cidade, c.uf), ies: c.ies, iesNome: c.iesNome, fac: c.ies, publica: true, ruf: rufPublica(c.ies),
      conhecida: false, cidade: c.cidade, uf: c.uf, regiao: REGIAO[c.uf], capital: CAPITAIS[c.uf] === c.cidade, area: c.area, turno: c.turno, grau: c.grau, cat: c.cat, campus: c.campus,
      pesos: c.pesos, rotuloPesos: `Pesos ${c.pesosAno}`, min: c.min, corte, rotuloCorte: `Corte ${c.ult}`, concorrencia: concorrenciaAC(c), sua, margem, ok, faltas, sisu: c,
    }];
  });
}

export function linhasUsp(cs: CursoUsp[], notas: NotasEnem): LinhaOutro[] {
  return cs.flatMap((c) => {
    const corte = c.c3 ?? c.c1;
    if (corte == null) return [];
    const sua = notaPonderada(notas, c.pesos);
    const { ok, faltas } = atendeMinimos(notas, c);
    const iesNome = "Universidade de São Paulo";
    const id = `usp-o-${normalizar(`${c.curso} ${c.unidade} ${c.grau} ${c.turno}`).replace(/[^a-z0-9]+/g, "-")}`;
    return [{
      id, fonte: "usp" as const, curso: c.curso, ...textosDe(id, c.curso, "USP", iesNome, c.cidade, "SP"), ies: "USP", iesNome, fac: "USP", publica: true, ruf: rufPublica("USP"),
      conhecida: false, cidade: c.cidade, uf: "SP", regiao: "Sudeste", capital: c.cidade === "São Paulo", area: c.area, turno: c.turno, grau: c.grau, cat: "Pública Estadual", campus: c.unidade,
      pesos: c.pesos, rotuloPesos: "Pesos 2027", min: c.min, corte, rotuloCorte: c.c3 != null ? "Corte 3ª ch." : "Corte 1ª ch.",
      historico: [{ nome: "7ª chamada de 2025", valor: c.c25 }, { nome: "1ª chamada de 2026", valor: c.c1 }, { nome: "3ª chamada de 2026", valor: c.c3 }],
      sua, margem: sua == null ? null : sua - corte, ok, faltas,
    }];
  });
}

/** Particulares mais conhecidas, pelo nome no painel do MEC. */
const CONHECIDAS = /pontif[ií]cia universidade cat[oó]lica|presbiteriana mackenzie|centro universit[aá]rio (da )?fei|inaciana|fiap|ibmec|mau[aá] de tecnologia|espm|escola superior de propaganda|armando [aá]lvares penteado|c[aá]sper l[ií]bero|santa casa|albert einstein|s[ií]rio|s[aã]o camilo|get[uú]lio vargas|unisinos|vale do rio dos sinos|belas artes|universidade cat[oó]lica|insper|moinhos de vento|bahiana de medicina|universidade positivo|universidade de fortaleza/i;

export function linhasProuni(b: BaseProuni, notas: NotasEnem): LinhaOutro[] {
  const media = mediaEnem(notas); // o ProUni usa a média simples das 5 notas
  const ok = media == null || (media >= 450 && (notas.red ?? 0) > 0);
  const faltas = ok ? [] : ["média mín. 450 e redação acima de 0"];
  const ies = b.ies.map(([nome, sigla]) => ({ conhecida: CONHECIDAS.test(nome), ruf: rufParticular(sigla, nome) }));
  // as edições vêm da que mais importa para a que menos importa; no histórico, por data
  const ordem = b.edicoes.map((nome, i) => ({ nome, i })).sort((x, y) => x.nome.localeCompare(y.nome));
  return b.linhas.map((l) => {
    const [iesNome, sigla] = b.ies[l[1]], curso = b.curso[l[0]], cidade = b.cidade[l[3]], uf = l[4], turno = b.turno[l[5]], ed = l[7].findIndex((x) => x > 0), corte = l[7][ed];
    const id = `pu-${l[8]}-${l[3]}-${turno.toLowerCase()}-${l[6]}`;
    return {
      id, fonte: l[6] === 50 ? "p50" as const : "p100" as const, curso, ...textosDe(id, curso, sigla, iesNome, cidade, uf), ies: sigla, iesNome, fac: iesNome, publica: false, ...ies[l[1]],
      cidade, uf, regiao: REGIAO[uf], capital: CAPITAIS[uf] === cidade, area: b.area[l[0]], turno, cat: "Particular", campus: b.campus[l[2]],
      corte, rotuloCorte: `Corte ${b.edicoes[ed].slice(2)}`, historico: ordem.map((o) => ({ nome: `ProUni ${o.nome}`, valor: l[7][o.i] || null })),
      sua: media, margem: media == null ? null : media - corte, ok, faltas,
    };
  });
}

// ---------------------------------------------------------------- filtros e grupos

export const passa = (l: LinhaOutro) => l.ok && l.margem != null && l.margem >= 0;
/** Até quantos pontos abaixo do corte ainda vale a pena olhar. */
export const QUASE = 15;

export interface GrupoOutro { chave: string; nome: string; linhas: LinhaOutro[]; passa: LinhaOutro[]; melhor: LinhaOutro }

/** Junta por curso ou por faculdade; dentro de cada um, a menor folga vem primeiro. */
export function agrupar(linhas: LinhaOutro[], por: "curso" | "fac"): GrupoOutro[] {
  const mapa = new Map<string, LinhaOutro[]>();
  for (const l of linhas) {
    const chave = por === "curso" ? l.chaveCurso : l.fac;
    const g = mapa.get(chave);
    if (g) g.push(l);
    else mapa.set(chave, [l]);
  }
  return [...mapa].map(([chave, ls]) => {
    ls.sort(porFolga);
    return { chave, nome: por === "curso" ? ls[0].base : ls[0].ies, linhas: ls, passa: ls.filter(passa), melhor: ls[0] };
  });
}

export type OrdemOutros = "folga" | "folga-maior" | "corte-desc" | "corte-asc" | "opcoes" | "concorrencia" | "ruf" | "nome";
export const ORDENS: Record<OrdemOutros, string> = {
  folga: "Menor folga", "folga-maior": "Maior folga", "corte-desc": "Maior corte", "corte-asc": "Menor corte",
  opcoes: "Mais aprovações", concorrencia: "Mais disputados", ruf: "Melhor no RUF", nome: "Ordem alfabética",
};
const rufPos = (l: LinhaOutro) => l.ruf?.pos ?? 950;
const maior = (ls: LinhaOutro[]) => ls.reduce((m, l) => Math.max(m, l.margem ?? -1e9), -1e9);

export function ordenarLinhas(ls: LinhaOutro[], o: OrdemOutros): LinhaOutro[] {
  const cmp: Record<OrdemOutros, (a: LinhaOutro, b: LinhaOutro) => number> = {
    folga: porFolga, opcoes: porFolga,
    "folga-maior": (a, b) => Number(b.ok) - Number(a.ok) || (b.margem ?? -1e9) - (a.margem ?? -1e9),
    "corte-desc": (a, b) => b.corte - a.corte, "corte-asc": (a, b) => a.corte - b.corte,
    concorrencia: (a, b) => (b.concorrencia ?? -1) - (a.concorrencia ?? -1),
    ruf: (a, b) => rufPos(a) - rufPos(b) || porFolga(a, b),
    nome: (a, b) => a.curso.localeCompare(b.curso) || a.ies.localeCompare(b.ies),
  };
  return [...ls].sort(cmp[o]);
}

export function ordenarGrupos(gs: GrupoOutro[], o: OrdemOutros): GrupoOutro[] {
  const nota = new Map(gs.map((g) => {
    const cortes = g.linhas.map((l) => l.corte);
    const v = o === "folga-maior" ? -maior(g.linhas) : o === "corte-desc" ? -Math.max(...cortes) : o === "corte-asc" ? Math.min(...cortes) : o === "opcoes" ? -g.passa.length
      : o === "concorrencia" ? -Math.max(...g.linhas.map((l) => l.concorrencia ?? -1)) : o === "ruf" ? Math.min(...g.linhas.map(rufPos)) : 0;
    return [g.chave, v];
  }));
  return [...gs].sort((a, b) => (o === "nome" ? 0 : nota.get(a.chave)! - nota.get(b.chave)! || porFolga(a.melhor, b.melhor)) || a.nome.localeCompare(b.nome));
}

/** Os cursos mais procurados, para responder rápido "e em Medicina, eu passaria?". */
export const FAMOSOS = [
  "Medicina", "Direito", "Psicologia", "Odontologia", "Medicina Veterinária", "Arquitetura e Urbanismo", "Enfermagem", "Farmácia",
  "Fisioterapia", "Nutrição", "Biomedicina", "Administração", "Ciências Econômicas", "Ciências Contábeis", "Relações Internacionais", "Jornalismo", "Design", "Engenharia Química",
];
