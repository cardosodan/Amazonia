import { ACESSO_ENEM_UNB } from "@/data/unb";
import { CURSOS_SITE, cursoDoSite } from "./cursos";
import { campusNoSite } from "./locais";
import type { NotasEnem } from "./types";
import type { Tom } from "./dominio";

/** Linha do histórico: [vagasTotais, inscricoesTotais, vagasAC, corteAC|null, inscricoesAC] */
export type LinhaHist = [number, number, number, number | null, number];
/** Modalidade no ano mais recente: [idRotulo, vagas, corte|null, inscricoes, bonus%?] */
export type LinhaMod = [number, number, number | null, number, number?];

export interface CursoOficial {
  /** Código e-MEC. O 2º turno (ou polo) do mesmo código tem 1 bilhão somado (scripts/gerar_sisu.py). */
  id: number;
  ies: string;
  iesNome: string;
  cat: string;
  campus: string;
  cidade: string;
  uf: string;
  reg: string;
  curso: string;
  grau: string;
  turno: string;
  area: string;
  pesos: [number, number, number, number, number];
  min: [number, number, number, number, number, number];
  pesosAno: number;
  /** Pesos de 2026, só quando os de 2027 são diferentes (o corte de 2026 usou estes). */
  p26?: [number, number, number, number, number];
  semestres?: number;
  h: Record<string, LinhaHist>;
  ult: number | null;
  m?: LinhaMod[];
  /** Sisu 2027, do termo de adesão da universidade: vagas [total, 1º semestre, 2º semestre, ampla]. */
  v27?: [number | null, number | null, number | null, number | null];
  /** Corte de outra seleção da mesma universidade, para cursos que ainda não têm corte recente no Sisu. */
  ref?: { valor: number; nome: string };
}

export interface BaseSisu {
  geradoEm: string;
  fonte: string;
  anos: number[];
  mods: string[];
  /** Universidades com pesos, mínimos e vagas de 2027 já conferidos no termo de adesão. */
  termos27?: string[];
  cursos: CursoOficial[];
  /** Áreas dos filtros, quando não são as do site (modo azul). */
  areas?: Record<string, string>;
}

/** "Áreas" do site = os cursos escolhidos (lib/cursos.ts). */
export const AREAS: Record<string, string> = CURSOS_SITE;

export const AREAS_NOTAS: { chave: keyof NotasEnem; rotulo: string; curto: string }[] = [
  { chave: "ling", rotulo: "Linguagens", curto: "LC" },
  { chave: "hum", rotulo: "Ciências Humanas", curto: "CH" },
  { chave: "nat", rotulo: "Ciências da Natureza", curto: "CN" },
  { chave: "mat", rotulo: "Matemática", curto: "MT" },
  { chave: "red", rotulo: "Redação", curto: "RED" },
];

export function notasCompletas(n: NotasEnem): n is { [K in keyof NotasEnem]: number } {
  return AREAS_NOTAS.every((a) => n[a.chave] != null);
}

export function notaPonderada(n: NotasEnem, pesos: number[]): number | null {
  if (!notasCompletas(n)) return null;
  const v = [n.ling, n.hum, n.nat, n.mat, n.red];
  const soma = pesos.reduce((s, p) => s + p, 0) || 1;
  return v.reduce((s, x, i) => s + x * pesos[i], 0) / soma;
}

export function corteAC(c: CursoOficial, ano?: number): number | null {
  const a = ano ?? c.ult;
  if (a == null) return null;
  return c.h[String(a)]?.[3] ?? null;
}

/** Pesos com que o último corte foi calculado: os de 2026, quando a universidade mudou os pesos para 2027. */
export function pesosDoCorte(c: CursoOficial): number[] {
  return c.p26 && c.ult === 2026 ? c.p26 : c.pesos;
}

/**
 * Sua nota contra o último corte. Quando os pesos mudaram, a nota é calculada
 * com os pesos do ano do corte: comparar pesos novos com um corte feito nos
 * antigos cria uma folga que não existe (a nota de todo mundo muda junto).
 */
export function comparar(n: NotasEnem, c: CursoOficial): { sua: number | null; corte: number | null; margem: number | null } {
  const corte = corteAC(c) ?? c.ref?.valor ?? null;
  const sua = notaPonderada(n, pesosDoCorte(c));
  return { sua, corte, margem: sua != null && corte != null ? sua - corte : null };
}

export function concorrenciaAC(c: CursoOficial, ano?: number): number | null {
  const a = ano ?? c.ult;
  const l = a != null ? c.h[String(a)] : undefined;
  if (!l || !l[2]) return null;
  return l[4] / l[2];
}

/** Tendência linear (pontos/ano) da nota de corte AC, usando os anos disponíveis. */
export function tendencia(c: CursoOficial): { porAno: number; n: number } | null {
  const pts = Object.entries(c.h)
    .map(([a, l]) => [Number(a), l[3]] as const)
    .filter((p): p is readonly [number, number] => p[1] != null);
  if (pts.length < 3) return null;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const num = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
  const den = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  return den ? { porAno: num / den, n: pts.length } : null;
}

export function atendeMinimos(n: NotasEnem, c: Pick<CursoOficial, "min">): { ok: boolean; faltas: string[] } {
  if (!notasCompletas(n)) return { ok: true, faltas: [] };
  const v = [n.ling, n.hum, n.nat, n.mat, n.red];
  const faltas: string[] = [];
  v.forEach((x, i) => {
    if (c.min[i] && x < c.min[i]) faltas.push(`${AREAS_NOTAS[i].curto} mín. ${c.min[i]}`);
  });
  const media = v.reduce((s, x) => s + x, 0) / 5;
  if (c.min[5] && media < c.min[5]) faltas.push(`média mín. ${c.min[5]}`);
  return { ok: faltas.length === 0, faltas };
}

export type Chance = { rotulo: string; tom: Tom; ordem: number };

export function chance(margem: number | null): Chance {
  if (margem == null) return { rotulo: "—", tom: "neutro", ordem: 9 };
  if (margem >= 20) return { rotulo: "Alta", tom: "sucesso", ordem: 0 };
  if (margem >= 0) return { rotulo: "Boa", tom: "acento", ordem: 1 };
  if (margem >= -15) return { rotulo: "No limite", tom: "alerta", ordem: 2 };
  if (margem >= -40) return { rotulo: "Difícil", tom: "perigo", ordem: 3 };
  return { rotulo: "Muito difícil", tom: "perigo", ordem: 4 };
}

export const URL_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/sisu-tech.json`;

let promessa: Promise<BaseSisu> | null = null;
export function carregarBase(): Promise<BaseSisu> {
  if (!promessa) {
    promessa = fetch(URL_BASE).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<BaseSisu>;
    }).then((b) => {
      // Os dados completos ficam no arquivo; o site mostra só os cursos escolhidos,
      // nas capitais, em SP e no RJ, ou nas universidades muito conhecidas.
      const cursos: CursoOficial[] = [];
      const ultimo = b.anos[b.anos.length - 1];
      for (const c of b.cursos) {
        if (!campusNoSite(c.ies, c.cidade, c.uf)) continue;
        const k = cursoDoSite(c.curso, c.grau, c.ies);
        if (!k) continue;
        // Volta (ou estreia) no Sisu em 2027: cortes de anos atrás não valem mais como referência.
        const semCorte = !!c.v27 && c.ult !== ultimo;
        const ae = semCorte ? ACESSO_ENEM_UNB.find((x) => x.sisuId === c.id) : undefined;
        cursos.push({
          ...c,
          area: k,
          reg: c.reg.replace("_", "-"), // a planilha do MEC escreve "Centro_Oeste"
          ...(semCorte ? { h: {}, ult: null, m: undefined } : {}),
          ...(ae ? { ref: ae.refSisu ?? { valor: ae.corte, nome: "Acesso Enem 2026" } } : {}),
        });
      }
      return { ...b, cursos };
    });
    promessa.catch(() => { promessa = null; });
  }
  return promessa;
}

/**
 * Ordem "menor folga primeiro": cursos em que você passa (folga ≥ 0), da folga
 * menor para a maior; depois os que ainda não passa, do mais perto ao mais
 * longe; sem nota por último. Empate: maior nota de corte primeiro.
 */
export function porFolga(
  a: { margem: number | null; corte?: number | null; ok?: boolean },
  b: { margem: number | null; corte?: number | null; ok?: boolean },
): number {
  const grupo = (x: typeof a) => (x.margem == null ? 2 : x.margem >= 0 && x.ok !== false ? 0 : 1);
  const ga = grupo(a), gb = grupo(b);
  if (ga !== gb) return ga - gb;
  if (ga === 0 && a.margem !== b.margem) return a.margem! - b.margem!;
  if (ga === 1 && a.margem !== b.margem) return b.margem! - a.margem!;
  return (b.corte ?? 0) - (a.corte ?? 0);
}
