import { CORTES_PROUNI, type CorteProuni, EDICAO_PROUNI, SUBIDAS_PROUNI } from "@/data/prouniCortes";
import { RUF_PARTICULARES, rufDe } from "@/data/ruf";
import { CURSOS_SITE, type CursoSite } from "./cursos";
import { CAPITAIS } from "./locais";
import type { Tom } from "./dominio";
import { type Chance, type CursoOficial, atendeMinimos, chance, comparar, porFolga } from "./sisu";
import type { AppState, NotasEnem, Perfil } from "./types";

/** Os dois planos: 1ª e 2ª opção do Sisu e do ProUni. */
export type TipoPlano = "sisu" | "prouni";

/** Ordem de preferência dos cursos nas abas Plano Sisu e Plano ProUni. Os outros cursos do site não entram nelas. */
export const PRIORIDADES: { titulo: string; cursos: (CursoSite | "ia")[]; /** Só em um dos planos. */ so?: TipoPlano }[] = [
  { titulo: "Prioridade 1", cursos: ["eng-computacao", "software"] },
  { titulo: "Prioridade 2", cursos: ["cc", "si", "mecanica"] },
  { titulo: "Outra opção", cursos: ["ia"], so: "prouni" },
];

/** Nome dos cursos nos planos. A IA (tecnólogo da FAAP) só existe no Plano ProUni. */
export const NOMES_PLANO: Record<CursoSite | "ia", string> = { ...CURSOS_SITE, ia: "Inteligência Artificial (tecnólogo)" };

export function prioridadeDe(c: string): number {
  const i = PRIORIDADES.findIndex((p) => p.cursos.includes(c as CursoSite));
  return i < 0 ? PRIORIDADES.length : i;
}

/** Um curso que pode ser 1ª ou 2ª opção, já com a conta feita para as suas notas. */
export interface ItemPlano {
  id: string;
  sigla: string;
  curso: string;
  area: string;
  local: string;
  uf: string;
  /** Fica na capital do estado. */
  capital: boolean;
  turno: string;
  corte: number | null;
  corteNome: string;
  /** Explica um corte que falta ou que é de outro ano. */
  obs?: string;
  sua: number | null;
  margem: number | null;
  ch: Chance;
  /** Notas mínimas que você não atinge (com isso, nem dá para concorrer). */
  faltas: string[];
  /** Peso de cada área, para avisar quando as duas opções são diferentes. */
  pesos?: string;
  /** Posição entre as públicas no RUF 2025, quando está no top 50. Usada na sugestão do Sisu. */
  ruf?: number;
  /** Selo do ranking, que aparece em todos os cursos: top 50 ou não. */
  selo: { top: boolean; texto: string };
  /** A oferta pode não se repetir: aparece na lista, mas não entra na sugestão. */
  incerto?: boolean;
}

/**
 * Cursos que estreiam no Sisu em 2027 (não existem na base do MEC de 2019 a 2026), por isso sem corte.
 * O texto é o corte de 2026 do curso mais parecido, só para dar uma ideia.
 */
const ESTREIAS_SISU: Record<string, string> = {
  "1750906": "Eng. de Software, no mesmo campus: 703,8",
  "1637309": "Interdisciplinar em Inovação, no mesmo campus: 683,4",
  "1712096": "Eng. de Computação, em Várzea Grande: 684,3",
  "1750642": "engenharias no mesmo campus: de 737,6 a 761,2",
  "1750681": "mesmo curso, em Campina Grande: 746,2",
};

/** Cursos da Mauá em que o painel do MEC só mostra 450, a nota mínima. */
const SEM_CORTE_MAUA = "O painel do MEC mostra 450, que é a nota mínima do ProUni, e não um corte. A Mauá entrou no meio de 2026, e falta confirmar se ela continua em 2027";

/** FIAP Aclimação ("Sede"): na lista de vagas do 2º semestre de 2026, só cursos online. O Manual do Candidato 2027 (PS1) traz os presenciais. */
const FIAP_SEDE = /^pu-fiap-.*-sao-paulo-sede-/;
const OBS_FIAP_SEDE = "Fica na Aclimação. No ProUni do 2º semestre de 2026, essa unidade só teve cursos online. O manual de 2027 tem os presenciais: confirme se há bolsa neles antes de escolher";
const OBS_FAAP_IA = "Dura 2 anos. No 2º semestre de 2026 foram só 2 bolsas, contando as de cota. Com tão poucas, o corte pode mudar muito";

/** Selo do RUF: no Sisu, a posição é entre as públicas; no ProUni, entre todas as universidades. */
function seloRuf(pos: number | undefined, semRanking: string): ItemPlano["selo"] {
  if (!pos) return { top: false, texto: semRanking };
  return pos <= 50 ? { top: true, texto: `Top 50 · ${pos}º` } : { top: false, texto: `Fora do top 50 · ${pos}º` };
}

export function itemSisu(c: CursoOficial, notas: NotasEnem): ItemPlano {
  const ruf = rufDe(c.ies.toLowerCase().replace(/-mg$/, ""))?.publica;
  const { sua, corte, margem } = comparar(notas, c);
  return {
    id: String(c.id), sigla: c.ies, curso: c.curso, area: c.area, local: `${c.cidade} – ${c.uf}`, uf: c.uf, capital: CAPITAIS[c.uf] === c.cidade, turno: c.turno,
    corte, corteNome: c.ref ? c.ref.nome : c.ult ? `Corte ${c.ult}` : "Corte", sua, margem, ch: chance(margem), faltas: atendeMinimos(notas, c).faltas,
    obs: corte == null && ESTREIAS_SISU[c.id] ? `Curso novo, o 1º corte sai em 2027. Para comparar, ${ESTREIAS_SISU[c.id]}` : undefined,
    pesos: c.pesos.join("-"),
    ruf, selo: seloRuf(ruf, "Fora do top 50"),
  };
}

/**
 * No ProUni, quem fez todo o ensino médio em escola pública é chamado antes
 * dos outros, mesmo com nota menor. Para quem está atrás na fila, a mesma
 * folga vale menos: pedimos 20 pontos a mais em cada nível.
 */
export const FOLGA_FILA = 20;

/** Explica o corte que não é da última edição e o que esperar dele. */
function obsProuni(c: CorteProuni, estimado: number): string | undefined {
  if (FIAP_SEDE.test(c.id)) return OBS_FIAP_SEDE;
  if (c.curso === "ia") return OBS_FAAP_IA;
  if (c.corte == null) return SEM_CORTE_MAUA;
  if (!c.edicao) return undefined;
  if (c.sigla === "Mauá") return `A Mauá entrou no ProUni no meio de 2026, quando os cortes são mais baixos. No começo do ano, conte com perto de ${estimado}. Falta confirmar se ela continua em 2027`;
  if (c.ausente) return `Não apareceu no ProUni ${EDICAO_PROUNI}. Confirme se ele abre em 2027/1 antes de escolher. Se abrir, conte com perto de ${estimado}`;
  const falta = `Em ${EDICAO_PROUNI} o MEC mostra 450, que é a nota mínima, e não um corte`;
  return c.cota ? `${falta}. O da cota foi ${Math.round(c.cota)}, então o da ampla deve estar perto disso ou acima` : `${falta}. Pela alta média, hoje seria perto de ${estimado}`;
}

export function itensProuni(media: number | null, atrasNaFila: boolean, bolsa: 100 | 50): ItemPlano[] {
  return CORTES_PROUNI.filter((c) => c.bolsa === bolsa).map((c) => {
    const margem = media != null && c.corte != null ? media - c.corte : null;
    // corte de outra edição: desconta o quanto os de agora costumam ficar acima dela
    const subida = !c.edicao || !c.corte ? 0 : c.cota ? c.cota - c.corte : SUBIDAS_PROUNI[c.edicao];
    const desconto = (atrasNaFila ? FOLGA_FILA : 0) + subida;
    return {
      id: c.id, sigla: c.sigla, curso: NOMES_PLANO[c.curso], area: c.curso,
      local: `${c.campus ? `${c.campus}, ` : ""}${c.cidade} – ${c.uf}`, uf: c.uf, capital: CAPITAIS[c.uf] === c.cidade,
      // "Integral" confundiria com a bolsa integral
      turno: c.turno === "Integral" ? "Dia todo" : c.turno, corte: c.corte, corteNome: `Corte oficial ${c.edicao ?? EDICAO_PROUNI}:`,
      sua: media, margem, ch: chance(margem == null ? null : margem - desconto), faltas: [],
      incerto: FIAP_SEDE.test(c.id) || c.sigla === "Mauá" || c.ausente || undefined,
      obs: obsProuni(c, Math.round((c.corte ?? 0) + subida)),
      selo: seloRuf(RUF_PARTICULARES[c.sigla], "Não entra no RUF"),
    };
  });
}

/** Renda por pessoa em salários mínimos (null se faltar algum dado). */
export function rendaEmSM(p: Perfil): number | null {
  return p.rendaFamiliar != null && p.pessoasFamilia && p.salarioMinimo ? p.rendaFamiliar / p.pessoasFamilia / p.salarioMinimo : null;
}

export const ordenar = (a: ItemPlano, b: ItemPlano) => porFolga({ ...a, ok: !a.faltas.length }, { ...b, ok: !b.faltas.length });

/**
 * Sugestão de 1ª e 2ª opção. As duas saem primeiro da Prioridade 1; se não
 * houver, da 2. A 1ª é a melhor em que a chance é pelo menos "Boa"; a 2ª, a
 * melhor com chance "Alta", em outra faculdade. "Melhor" = posição no RUF 2025
 * e, sem ranking (particulares), a mais concorrida.
 */
export function sugerir(itens: ItemPlano[]): [ItemPlano | null, ItemPlano | null] {
  const melhor = (a: ItemPlano, b: ItemPlano) =>
    prioridadeDe(a.area) - prioridadeDe(b.area) || (a.ruf ?? 999) - (b.ruf ?? 999) || (b.corte ?? 0) - (a.corte ?? 0);
  const passa = itens.filter((i) => i.margem != null && i.ch.ordem <= 1 && !i.faltas.length && !i.incerto).sort(melhor);
  const primeira = passa[0] ?? null;
  const segunda = passa.find((i) => i.ch.ordem === 0 && i.id !== primeira?.id && i.sigla !== primeira?.sigla)
    ?? passa.find((i) => i.ch.ordem === 0 && i.id !== primeira?.id) ?? null;
  return [primeira, segunda];
}

/** Põe (ou tira) um curso como 1ª (n = 0) ou 2ª (n = 1) opção. Devolve true se marcou. */
export function trocarOpcao(s: AppState, tipo: TipoPlano, id: string, n: 0 | 1): boolean {
  const campo = tipo === "sisu" ? "opcoesSisu" : "opcoesProuni";
  const o = [...(s[campo] ?? [])];
  while (o.length < 2) o.push("");
  const marcou = o[n] !== id;
  if (!marcou) o[n] = "";
  else {
    if (o[1 - n] === id) o[1 - n] = "";
    o[n] = id;
  }
  s[campo] = o;
  return marcou;
}

/** Conselhos sobre a dupla escolhida. */
export function dicasDaDupla(tipo: TipoPlano, o1: ItemPlano | null, o2: ItemPlano | null): { tom: Tom; texto: string }[] {
  const nome = tipo === "sisu" ? "Sisu" : "ProUni";
  const dicas: { tom: Tom; texto: string }[] = [];
  const abaixo = [o1, o2].filter((l): l is ItemPlano => !!l && l.faltas.length > 0);
  for (const l of abaixo)
    dicas.push({ tom: "alerta", texto: `${l.sigla} · ${l.curso}: sua nota não chega ao mínimo exigido (${l.faltas.join(", ")}). Com isso, o Sisu não deixa concorrer nesse curso, mesmo com a média acima do corte.` });
  if (o1 && o2 && !abaixo.length && o1.margem != null && o2.margem != null) {
    const [c1, c2] = [o1.ch.ordem, o2.ch.ordem];
    if (o1.margem >= 0 && o2.margem >= 0 && o1.corte != null && o2.corte != null && o1.corte < o2.corte)
      dicas.push({ tom: "alerta", texto: `Você passaria nas duas, mas a 1ª opção tem corte menor. Como o ${nome} te coloca na 1ª sempre que dá, a 2ª (${o2.sigla}) quase nunca seria usada. Se a 2ª é a que você mais quer, troque a ordem.` });
    else if (o1.margem < 0 && o2.margem < 0)
      dicas.push({ tom: "alerta", texto: `Pelo corte do último ${nome}, as duas opções estão acima da sua nota. Vale ter pelo menos uma com chance alta.` });
    else if (tipo === "prouni" && c1 > 0 && c2 > 0)
      dicas.push({ tom: "alerta", texto: "Nenhuma das duas tem chance alta. Vale trocar a 2ª por uma com mais folga." });
    else if (o1.margem < 0)
      dicas.push({ tom: "sucesso", texto: "Boa combinação: uma opção de sonho na 1ª e uma com chance na 2ª." });
    else if (tipo === "prouni")
      dicas.push({ tom: "sucesso", texto: "Boa combinação: pelo menos uma das duas tem folga grande sobre o último corte." });
    else dicas.push({ tom: "sucesso", texto: "Pelo corte do último Sisu, você passaria na 1ª opção." });
  }
  if (o1?.pesos && o2?.pesos && o1.pesos !== o2.pesos)
    dicas.push({ tom: "info", texto: "Os pesos das duas opções são diferentes: a sua nota ponderada muda de um curso para o outro." });
  return dicas;
}
