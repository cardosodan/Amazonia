import { INSTITUICOES } from "@/data/instituicoes";
import { RUF_2025 } from "@/data/ruf";
import { AREAS_OUTROS } from "./areasOutros";
import { mediaEnem } from "./dominio";
import { normalizar } from "./format";
import { atendeMinimos, comparar, notaPonderada, porFolga, type BaseSisu, type CursoOficial } from "./sisu";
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
  /** [curso, ies, câmpus, cidade, uf, turno, bolsa, corte, edição] */
  linhas: [number, number, number, number, string, number, 100 | 50, number, number][];
}
export const carregarProuni = () => carregar<BaseProuni>("prouni");

// ---------------------------------------------------------------- linhas das listas

/** Uma oferta (curso + faculdade + turno) já comparada com a nota. */
export interface LinhaOutro {
  id: string;
  curso: string;
  ies: string;
  iesNome: string;
  /** Posição no RUF; null = universidade pública fora do top 50; undefined = sem etiqueta. */
  ruf?: number | null;
  cidade: string;
  uf: string;
  area: string;
  turno: string;
  grau?: string;
  detalhe: string;
  pesos?: number[];
  rotuloPesos?: string;
  corte: number;
  rotuloCorte: string;
  sua: number | null;
  margem: number | null;
  ok: boolean;
  faltas: string[];
  /** Curso do Sisu, para abrir os detalhes e salvar na lista. */
  sisu?: CursoOficial;
}

/** Posição entre as públicas no RUF 2025, pela sigla do Sisu. */
const RUF_SIGLA = new Map<string, number>();
for (const r of RUF_2025) for (const s of r.id === "usp" ? ["USP"] : INSTITUICOES.find((i) => i.id === r.id)?.sisu ?? []) RUF_SIGLA.set(s, r.publica);

export function linhasSisu(b: BaseSisu, notas: NotasEnem): LinhaOutro[] {
  return b.cursos.flatMap((c) => {
    const { sua, corte, margem } = comparar(notas, c);
    if (corte == null) return []; // sobraram vagas: não há corte para comparar
    const { ok, faltas } = atendeMinimos(notas, c);
    return [{
      id: `s${c.id}`, curso: c.curso, ies: c.ies, iesNome: c.iesNome, ruf: RUF_SIGLA.get(c.ies) ?? null, cidade: c.cidade, uf: c.uf, area: c.area,
      turno: c.turno, grau: c.grau, detalhe: `${c.grau} · ${c.turno}`, pesos: c.pesos, rotuloPesos: `Pesos ${c.pesosAno}`, corte, rotuloCorte: "corte", sua, margem, ok, faltas, sisu: c,
    }];
  });
}

export function linhasUsp(cs: CursoUsp[], notas: NotasEnem): LinhaOutro[] {
  return cs.flatMap((c, i) => {
    const corte = c.c3 ?? c.c1;
    if (corte == null) return [];
    const sua = notaPonderada(notas, c.pesos);
    const { ok, faltas } = atendeMinimos(notas, c);
    return [{
      id: `u${i}`, curso: c.curso, ies: "USP", iesNome: "Universidade de São Paulo", ruf: 1, cidade: c.cidade, uf: "SP", area: c.area, turno: c.turno, grau: c.grau,
      detalhe: `${c.unidade} · ${c.grau} · ${c.turno}`, pesos: c.pesos, rotuloPesos: "Pesos 2027", corte, rotuloCorte: c.c3 != null ? "3ª chamada" : "1ª chamada", sua, margem: sua == null ? null : sua - corte, ok, faltas,
    }];
  });
}

/** Particulares mais conhecidas, pelo nome no painel do MEC. */
const CONHECIDAS = /pontif[ií]cia universidade cat[oó]lica|presbiteriana mackenzie|centro universit[aá]rio (da )?fei|inaciana|fiap|ibmec|mau[aá] de tecnologia|espm|escola superior de propaganda|armando [aá]lvares penteado|c[aá]sper l[ií]bero|santa casa|albert einstein|s[ií]rio|s[aã]o camilo|get[uú]lio vargas|unisinos|vale do rio dos sinos|belas artes|universidade cat[oó]lica|insper|moinhos de vento|bahiana de medicina|universidade positivo|de fortaleza/i;

export function linhasProuni(b: BaseProuni, notas: NotasEnem, bolsa: 100 | 50, soConhecidas: boolean): LinhaOutro[] {
  const media = mediaEnem(notas); // o ProUni usa a média simples das 5 notas
  const ok = media == null || (media >= 450 && (notas.red ?? 0) > 0);
  const conhecida = b.ies.map(([nome]) => CONHECIDAS.test(nome));
  const out: LinhaOutro[] = [];
  b.linhas.forEach((l, i) => {
    if (l[6] !== bolsa || (soConhecidas && !conhecida[l[1]])) return;
    const [iesNome, ies] = b.ies[l[1]], campus = b.campus[l[2]];
    out.push({
      id: `p${i}`, curso: b.curso[l[0]], ies, iesNome, cidade: b.cidade[l[3]], uf: l[4], area: b.area[l[0]], turno: b.turno[l[5]], detalhe: `${b.turno[l[5]]} · ${campus}`,
      corte: l[7], rotuloCorte: `corte ${b.edicoes[l[8]]}`, sua: media, margem: media == null ? null : media - l[7], ok, faltas: ok ? [] : ["média mín. 450 e redação acima de 0"],
    });
  });
  return out;
}

// ---------------------------------------------------------------- grupos

export interface GrupoOutro { chave: string; nome: string; linhas: LinhaOutro[]; passa: LinhaOutro[]; melhor: LinhaOutro }

/** "Letras - Língua Inglesa" e "ABI - Letras" ficam juntos, em "Letras". */
export function nomeBase(curso: string): string {
  return curso.replace(/^(abi|área básica de ingresso)\s*-\s*/i, "").replace(/\s*\(.*$/, "").split(/\s+[-–]\s+|:\s+/)[0].trim();
}

export const passa = (l: LinhaOutro) => l.ok && l.margem != null && l.margem >= 0;

/** Junta por curso ou por faculdade, com a menor folga primeiro. */
export function agrupar(linhas: LinhaOutro[], por: "curso" | "ies"): GrupoOutro[] {
  const mapa = new Map<string, { nome: string; linhas: LinhaOutro[] }>();
  for (const l of linhas) {
    const nome = por === "curso" ? nomeBase(l.curso) : l.ies;
    const chave = por === "curso" ? normalizar(nome) : l.iesNome + l.ies;
    const g = mapa.get(chave);
    if (g) g.linhas.push(l);
    else mapa.set(chave, { nome, linhas: [l] });
  }
  return [...mapa].map(([chave, g]) => {
    g.linhas.sort(porFolga);
    return { chave, nome: g.nome, linhas: g.linhas, passa: g.linhas.filter(passa), melhor: g.linhas[0] };
  }).sort((a, b) => porFolga(a.melhor, b.melhor) || a.nome.localeCompare(b.nome));
}

/** Os cursos mais procurados, para responder rápido "e em Medicina, eu passaria?". */
export const FAMOSOS = [
  "Medicina", "Direito", "Psicologia", "Odontologia", "Medicina Veterinária", "Arquitetura e Urbanismo", "Enfermagem", "Farmácia",
  "Fisioterapia", "Nutrição", "Biomedicina", "Administração", "Ciências Econômicas", "Ciências Contábeis", "Relações Internacionais", "Jornalismo", "Design", "Engenharia Química",
];
