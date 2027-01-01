/**
 * Gera os dados do modo azul (cursos fora do foco), com as mesmas regras de
 * universidades e câmpus do resto do site:
 *   public/data/outros-sisu.json    todos os outros cursos do Sisu, com histórico e cotas
 *   public/data/outros-usp.json     Enem-USP
 *   public/data/outros-prouni.json  ProUni, só cursos presenciais
 *
 * Antes, na pasta do projeto:
 *   SISU_TODOS=1 SISU_SAIDA=$PWD/.cache/todos27.json python3 scripts/gerar_sisu.py
 *   SISU_SAIDA=$PWD/.cache/todos27.json python3 scripts/aplicar_termos_2027.py .cache/termos27
 *   python3 scripts/gerar_usp.py && python3 scripts/baixar_prouni.py
 * Uso: npx tsx --tsconfig tsconfig.json scripts/gerar_outros.ts
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { areaOutros, jaNoSite } from "@/lib/areasOutros";
import { cursoDoSite } from "@/lib/cursos";
import { campusNoSite } from "@/lib/locais";
import type { BaseSisu } from "@/lib/sisu";

const ler = <T,>(f: string) => JSON.parse(readFileSync(f, "utf8")) as T;
const gravar = (nome: string, dados: unknown, n: number) => {
  const f = `public/data/${nome}.json`;
  writeFileSync(f, JSON.stringify(dados));
  console.log(nome, n, "cursos,", (statSync(f).size / 1e6).toFixed(2), "MB");
};

// ---------------------------------------------------------------- Sisu
/** Só as universidades que já aparecem no modo verde: o azul mostra outros cursos delas, e nenhuma faculdade nova. */
const verde = ler<BaseSisu>("public/data/sisu-tech.json").cursos.filter((c) => (c.ult === 2026 || c.v27) && campusNoSite(c.ies, c.cidade, c.uf) && cursoDoSite(c.curso, c.grau, c.ies));
const DO_SITE = new Set(verde.map((c) => c.ies));
const base = ler<BaseSisu>(".cache/todos27.json");
const ultimo = base.anos[base.anos.length - 1];
const cursos = base.cursos.filter((c) =>
  c.ult === ultimo && !["EaD", "Semipresencial"].includes(c.turno) && DO_SITE.has(c.ies) && campusNoSite(c.ies, c.cidade, c.uf) && !jaNoSite(c.curso, c.grau, c.ies));
const mods: string[] = [];
for (const c of cursos) {
  c.area = areaOutros(c.curso);
  c.reg = c.reg.replace("_", "-"); // a planilha do MEC escreve "Centro_Oeste"
  for (const m of c.m ?? []) {
    const r = base.mods[m[0]];
    if (!mods.includes(r)) mods.push(r);
    m[0] = mods.indexOf(r);
  }
}
gravar("outros-sisu", { ...base, mods, cursos }, cursos.length);

// ---------------------------------------------------------------- USP
const usp = ler<{ curso: string; grau: string }[]>(".cache/usp.json").filter((c) => !jaNoSite(c.curso, c.grau, "USP"));
gravar("outros-usp", usp.map((c) => ({ ...c, area: areaOutros(c.curso) })), usp.length);

// ---------------------------------------------------------------- ProUni
type Linha = [ies: string, campus: string, cidade: string, uf: string, curso: string, turno: string, bolsa: string, cota: string, corte: number | string | null, codigo: string];
/** As particulares do modo verde, pelo nome no painel do MEC, e só nas cidades em que aparecem lá. */
const PARTICULARES: [RegExp, string, string[]][] = [
  [/^universidade presbiteriana mackenzie/i, "Mackenzie", ["São Paulo", "Barueri"]],
  [/católica de são paulo/i, "PUC-SP", ["São Paulo"]],
  [/católica de campinas/i, "PUC-Campinas", ["Campinas"]],
  [/católica de minas gerais/i, "PUC Minas", ["Belo Horizonte"]],
  [/católica do rio de janeiro/i, "PUC-Rio", ["Rio de Janeiro"]],
  [/católica do rio grande do sul/i, "PUCRS", ["Porto Alegre"]],
  [/católica do paraná/i, "PUCPR", ["Curitiba"]],
  [/católica de goiás/i, "PUC Goiás", ["Goiânia"]],
  [/armando alvares penteado/i, "FAAP", ["São Paulo"]],
  [/inaciana/i, "FEI", ["São Paulo", "São Bernardo do Campo"]],
  [/^fiap\b/i, "FIAP", ["São Paulo"]],
  [/\bibmec\b/i, "Ibmec", ["São Paulo", "Rio de Janeiro", "Belo Horizonte", "Brasília"]],
  [/mauá de tecnologia/i, "Mauá", ["São Caetano do Sul", "São Paulo"]],
  [/superior de propaganda e marketing/i, "ESPM", ["São Paulo"]],
];
const particular = (l: Linha) => PARTICULARES.find(([rx, , cs]) => rx.test(l[0]) && cs.some((c) => semAcento(c) === semAcento(l[2])));
/** O 450 é a nota mínima do ProUni, e não um corte: nesse caso vale a edição seguinte (ver gerar_prouni.py). */
const MINIMA = 450;
const EDICOES = ["1-2026", "1-2025", "2-2026", "2-2025"];
const MIN = new Set(["de", "da", "do", "das", "dos", "e", "em", "a", "o", "com", "na", "no", "para"]);
const titulo = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase().split(" ").map((p, i) => (i && MIN.has(p) ? p : p.replace(/(^|[-(/.'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()))).join(" ");
/** "UNIVERSIDADE X - SIGLA" vira "Universidade X". */
const nomeDe = (s: string) => titulo(s.replace(/\s+-\s+[^-]+(-[^\s-]+)*$/, "").replace(/ (BH|RIO DE JANEIRO|S[ÃA]O PAULO|DE BRAS[ÍI]LIA)$/i, (x) => (/ibmec/i.test(s) ? "" : x)).replace(/^(centro universit[áa]rio|faculdade) (ibmec)$/i, "$2"));
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();
// o painel escreve as cidades sem acento; o Sisu tem quase todas com
const cidades = new Map(base.cursos.map((c) => [semAcento(c.cidade), c.cidade]));
// e, quando não tem, o nome da faculdade ou do câmpus costuma trazer ("Universidade ... de Guarujá")
const procurarNome = (s: string, textos: string[]) => {
  for (const t of textos) {
    const nfc = t.normalize("NFC"), i = semAcento(nfc).indexOf(semAcento(s));
    const achado = i < 0 ? "" : nfc.trim().slice(i, i + s.trim().length);
    if (/[^\x00-\x7f]/.test(achado) && semAcento(achado) === semAcento(s)) { cidades.set(semAcento(s), titulo(achado)); return titulo(achado); }
  }
  return null;
};
const cidadeCerta = (s: string, l: Linha) => cidades.get(semAcento(s)) ?? procurarNome(s, [l[1], l[0]]) ?? titulo(s).replace(/\bSao\b/g, "São").replace(/\bJoao\b/g, "João").replace(/\bRibeirao\b/g, "Ribeirão").replace(/\bJose\b/g, "José");
// o código do curso é o mesmo em todas as edições; os nomes e o jeito de escrever a bolsa mudam
const parcial = (l: Linha) => l[6].toUpperCase().includes("PARCIAL");
const chaveDe = (l: Linha) => [l[9], semAcento(l[2]), semAcento(l[5]), parcial(l)].join("|");
/** Só o que foi ofertado na edição mais recente do começo do ano; o corte pode vir de outra. */
/** (só as particulares do site) */
const atuais = new Map(ler<Linha[]>(`.cache/prouni/${EDICOES[0]}.json`).filter(particular).map((l) => [chaveDe(l), l]));
const ofertas = new Map<string, { l: Linha; cortes: number[] }>();
EDICOES.forEach((ed, i) => {
  const f = `.cache/prouni/${ed}.json`;
  if (!existsSync(f)) throw new Error(`falta ${f}`);
  for (const l of ler<Linha[]>(f)) {
    const corte = Number(l[8] ?? 0);
    if (!(corte > MINIMA) || jaNoSite(titulo(l[4]))) continue;
    const k = chaveDe(l);
    const atual = atuais.get(k);
    if (!atual) continue;
    const o = ofertas.get(k) ?? { l: atual, cortes: EDICOES.map(() => 0) };
    // a mesma oferta duas vezes na mesma edição: fica o corte mais alto
    o.cortes[i] = Math.max(o.cortes[i], Math.round(corte * 100) / 100);
    ofertas.set(k, o);
  }
});
const listas = { curso: [] as string[], ies: [] as [string, string][], campus: [] as string[], cidade: [] as string[], turno: [] as string[] };
const posicoes = new Map<string, number>();
const pos = <T,>(nome: keyof typeof listas, chave: string, valor: T) => {
  const k = `${nome}|${chave}`;
  if (!posicoes.has(k)) { posicoes.set(k, listas[nome].length); (listas[nome] as T[]).push(valor); }
  return posicoes.get(k)!;
};
for (const { l } of ofertas.values()) cidadeCerta(l[2], l); // acha os acentos antes, para a mesma cidade não sair de dois jeitos
const linhas = [...ofertas.values()].map(({ l, cortes }) => {
  const curso = titulo(l[4]), campus = titulo(l[1]), cidade = cidadeCerta(l[2], l), turno = titulo(l[5]);
  return [pos("curso", curso, curso), pos("ies", particular(l)![1], [nomeDe(l[0]), particular(l)![1]]), pos("campus", campus, campus), pos("cidade", cidade, cidade), l[3], pos("turno", turno, turno), parcial(l) ? 50 : 100, cortes, Number(l[9])];
});
gravar("outros-prouni", { edicoes: EDICOES.map((e) => e.split("-").reverse().join("/")), ...listas, area: listas.curso.map(areaOutros), linhas }, linhas.length);
