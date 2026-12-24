/**
 * Junta as mudanças de dois aparelhos a partir da última versão que os dois
 * tinham em comum (`base`): o que só um lado mudou fica como ele deixou; se os
 * dois mudaram a mesma coisa, vale o que está neste aparelho.
 */
type Obj = Record<string, unknown>;

const ehObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Texto igual para conteúdos iguais, seja qual for a ordem das chaves. */
export function canonico(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map((x) => canonico(x ?? null)).join(",")}]`;
  if (ehObj(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(",")}}`;
  return JSON.stringify(v ?? null);
}

const igual = (a: unknown, b: unknown) => (a === undefined) === (b === undefined) && canonico(a) === canonico(b);
const comId = (v: unknown): v is (Obj & { id: string })[] => Array.isArray(v) && v.every((x) => ehObj(x) && typeof x.id === "string");
const simples = (v: unknown): v is (string | number)[] => Array.isArray(v) && v.every((x) => typeof x === "string" || typeof x === "number");

/** Listas de tamanho fixo, em que a posição importa (1ª e 2ª opção). */
const POR_POSICAO = new Set(["opcoesSisu", "opcoesProuni"]);

export function juntar(base: unknown, meu: unknown, outro: unknown, caminho: string[] = []): unknown {
  if (igual(meu, outro) || igual(base, outro)) return meu;
  if (igual(base, meu)) return outro;
  // apagou de um lado e mudou do outro: fica a mudança, para não perder nada
  if (meu === undefined) return outro;
  if (outro === undefined) return meu;
  // o mesmo vestibular adicionado nos dois lados tem ids diferentes por dentro: juntar duplicaria as datas
  if (base === undefined && caminho[0] === "acompanhamentos") return meu;

  if (ehObj(meu) && ehObj(outro)) {
    const b = ehObj(base) ? base : {};
    const out: Obj = {};
    for (const k of new Set([...Object.keys(meu), ...Object.keys(outro)])) {
      const v = juntar(b[k], meu[k], outro[k], [...caminho, k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(meu) && Array.isArray(outro) && !POR_POSICAO.has(caminho[caminho.length - 1])) {
    const b = Array.isArray(base) ? base : [];
    if (simples(meu) && simples(outro) && simples(b)) {
      // tira o que o outro tirou e põe o que o outro pôs
      const fica = meu.filter((x) => outro.includes(x) || !b.includes(x));
      return [...fica, ...outro.filter((x) => !meu.includes(x) && !b.includes(x))];
    }
    if (comId(meu) && comId(outro) && comId(b)) {
      const em = (l: (Obj & { id: string })[], id: string) => l.find((x) => x.id === id);
      const ids = [...new Set([...meu, ...outro].map((x) => x.id))];
      return ids.map((id) => juntar(em(b, id), em(meu, id), em(outro, id), [...caminho, id])).filter((x) => x !== undefined);
    }
  }
  return meu;
}
