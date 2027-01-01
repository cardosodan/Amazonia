import { INSTITUICOES } from "@/data/instituicoes";
import { RUF_2025 } from "@/data/ruf";
import { cursoDoSite } from "./cursos";
import { normalizar } from "./format";
import { campusNoSite } from "./locais";
import { atendeMinimos, notaPonderada, porFolga, type CursoOficial } from "./sisu";
import type { NotasEnem } from "./types";

/** Arquivo de scripts/gerar_outros.py: textos repetidos viram posições em listas. */
interface Arquivo {
  ano: number;
  curso: string[];
  grau: string[];
  turno: string[];
  cidade: string[];
  ies: [string, string][];
  pesos: [CursoOficial["pesos"], CursoOficial["min"]][];
  linhas: [number, number, number, number, number, string, number, number, number, number][];
}

export interface OutroCurso {
  id: number;
  curso: string;
  grau: string;
  turno: string;
  ies: string;
  iesNome: string;
  cidade: string;
  uf: string;
  pesos: CursoOficial["pesos"];
  min: CursoOficial["min"];
  corte: number;
  /** Chamada do Enem-USP de onde veio o corte; 0 = Sisu. */
  chamadaUsp: number;
}

export interface LinhaOutro { c: OutroCurso; sua: number | null; margem: number | null; ok: boolean; faltas: string[] }
export interface GrupoOutro { chave: string; nome: string; linhas: LinhaOutro[]; passa: LinhaOutro[]; melhor: LinhaOutro | null }

export interface BaseOutros { ano: number; cursos: OutroCurso[] }

/** Universidades tiradas do site a pedido, mesmo na capital. */
const FORA = new Set(["UNDF", "UNIPAMPA", "UEMS"]);

/** Posição entre as públicas no RUF 2025, pela sigla. */
export const RUF_SIGLA = new Map<string, number>([["USP", RUF_2025.find((r) => r.id === "usp")!.publica]]);
for (const r of RUF_2025) for (const s of (r.id === "usp" ? [] : INSTITUICOES.find((i) => i.id === r.id)?.sisu ?? [])) RUF_SIGLA.set(s, r.publica);

/** O curso já aparece nas outras páginas? (Contábeis só aparece lá na Unifesp.) */
function jaNoSite(curso: string, grau: string, ies: string): boolean {
  const k = cursoDoSite(curso, grau, ies);
  return k != null && (k !== "contabeis" || ies === "UNIFESP");
}

let promessa: Promise<BaseOutros> | null = null;
export function carregarOutros(): Promise<BaseOutros> {
  if (!promessa) {
    promessa = fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/data/outros-cursos.json`).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<Arquivo>;
    }).then((a) => {
      const cursos: OutroCurso[] = [];
      a.linhas.forEach((l, id) => {
        const [ies, iesNome] = a.ies[l[3]];
        const curso = a.curso[l[0]], grau = a.grau[l[1]], cidade = a.cidade[l[4]], uf = l[5];
        if (FORA.has(ies) || !campusNoSite(ies, cidade, uf) || jaNoSite(curso, grau, ies)) return;
        const [pesos, min] = a.pesos[l[6]];
        cursos.push({ id, curso, grau, turno: a.turno[l[2]], ies, iesNome, cidade, uf, pesos, min, corte: l[7], chamadaUsp: l[9] });
      });
      return { ano: a.ano, cursos };
    });
    promessa.catch(() => { promessa = null; });
  }
  return promessa;
}

/** "Letras - Língua Inglesa" e "ABI - Letras" ficam juntos, em "Letras". */
function nomeBase(curso: string): string {
  return curso.replace(/^(abi|área básica de ingresso)\s*-\s*/i, "").replace(/\s*\(.*$/, "").split(/\s+[-–]\s+/)[0].trim();
}

/** Junta por curso e compara com a nota, com a menor folga primeiro. */
export function agrupar(cursos: OutroCurso[], notas: NotasEnem): GrupoOutro[] {
  const mapa = new Map<string, GrupoOutro>();
  for (const c of cursos) {
    const nome = nomeBase(c.curso), chave = normalizar(nome);
    const sua = notaPonderada(notas, c.pesos);
    const { ok, faltas } = atendeMinimos(notas, c);
    const g = mapa.get(chave) ?? { chave, nome, linhas: [], passa: [], melhor: null };
    g.linhas.push({ c, sua, margem: sua == null ? null : sua - c.corte, ok, faltas });
    mapa.set(chave, g);
  }
  const paraOrdem = (l: LinhaOutro | null) => ({ margem: l?.margem ?? null, corte: l?.c.corte, ok: l?.ok });
  const grupos = [...mapa.values()];
  for (const g of grupos) {
    g.linhas.sort((a, b) => porFolga(paraOrdem(a), paraOrdem(b)));
    g.passa = g.linhas.filter((l) => l.ok && l.margem != null && l.margem >= 0);
    g.melhor = g.linhas[0] ?? null;
  }
  return grupos.sort((a, b) => porFolga(paraOrdem(a.melhor), paraOrdem(b.melhor)) || a.nome.localeCompare(b.nome));
}

/** Os cursos mais procurados, para responder rápido "e em Medicina, eu passaria?". */
export const FAMOSOS = [
  "Medicina", "Direito", "Psicologia", "Odontologia", "Medicina Veterinária", "Arquitetura e Urbanismo", "Enfermagem", "Farmácia",
  "Fisioterapia", "Nutrição", "Biomedicina", "Administração", "Ciências Econômicas", "Ciências Contábeis", "Relações Internacionais", "Jornalismo", "Design", "Engenharia Química",
];
