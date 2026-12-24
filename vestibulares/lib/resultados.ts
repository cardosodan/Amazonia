import { EXAMES } from "@/data/exames";
import { ONDE_RESULTADO } from "@/data/ondeResultado";
import { inscricaoFeita } from "./feitas";
import { dataCurta, hojeISO } from "./format";
import { JANEIRO_PARA_EXAME, participa, RESULTADO_ENEM, RESULTADOS_2027 } from "./janeiro";
import type { AppState, OndeResultado } from "./types";

export interface DataResultado {
  data: string;
  titulo: string;
  confirmada: boolean;
}

/** Um vestibular com todas as datas de resultado dele. */
export interface ProcessoResultado {
  id: string;
  /** Id no catálogo de vestibulares. */
  exameId: string;
  nome: string;
  /** Onde ver o resultado. Só falta nos vestibulares que a pessoa criou sem site. */
  onde?: OndeResultado;
  /** Você acompanha ou marcou a inscrição como feita. */
  meu: boolean;
  inscrito: boolean;
  datas: DataResultado[];
  /** A data que importa agora: a próxima ou, se todas passaram, a última. */
  destaque?: DataResultado;
  /** Quando o edital não traz um dia certo. */
  semDia?: string;
}

/** Não são vestibulares: só aparecem para quem acompanha. */
const NAO_VESTIBULARES = ["sat", "ingles", "portugal"];

const primeiro = (p: ProcessoResultado) => p.destaque?.data ?? "9999";

function montar(p: Omit<ProcessoResultado, "destaque">): ProcessoResultado {
  const hoje = hojeISO();
  const datas = [...p.datas].sort((a, b) => a.data.localeCompare(b.data));
  return { ...p, datas, destaque: datas.find((d) => d.data >= hoje) ?? datas.at(-1) };
}

/** Os que ainda têm resultado por sair vêm antes, do mais próximo ao mais distante. */
function ordenar(l: ProcessoResultado[]) {
  const hoje = hojeISO();
  const saiu = (p: ProcessoResultado) => Number(!!p.destaque && p.destaque.data < hoje);
  return l.sort((a, b) => saiu(a) - saiu(b) || primeiro(a).localeCompare(primeiro(b)) || a.nome.localeCompare(b.nome));
}

/** Entrada em 2027: todas as chamadas de todos os processos, não só dos que você acompanha. */
export function resultados2027(estado: AppState): ProcessoResultado[] {
  const lista = [
    { chave: "j27-enem", nome: "Enem 2026", onde: ONDE_RESULTADO.enem, semDia: undefined, datas: [{ data: RESULTADO_ENEM, titulo: "Notas do Enem", confirmada: true }] },
    ...Object.entries(RESULTADOS_2027).map(([chave, r]) => ({
      chave, nome: r.nome, onde: r.onde, semDia: r.semDia, datas: r.lista.map((d) => ({ data: d.data, titulo: d.titulo, confirmada: !d.estimada })),
    })),
  ];
  return ordenar(lista.map(({ chave, nome, onde, semDia, datas }) => {
    const [exameId, ciclo] = JANEIRO_PARA_EXAME[chave];
    return montar({ id: chave, exameId, nome, onde, semDia, datas, meu: participa(estado, exameId, ciclo), inscrito: inscricaoFeita(estado, exameId, ciclo) });
  }));
}

/** Entrada em 2028: o catálogo, com as datas que você tiver mudado no seu acompanhamento. */
export function resultados2028(estado: AppState): ProcessoResultado[] {
  return ordenar([...EXAMES, ...estado.examesCustom].flatMap((e) => {
    const a = estado.acompanhamentos[e.id];
    const meu = !!a && a.status !== "desistiu" && a.status !== "nao-aprovado";
    if (NAO_VESTIBULARES.includes(e.id) && !meu) return [];
    const eventos = a ? a.eventos : e.eventos.map((x) => ({ ...x, confirmada: false }));
    const datas = eventos.filter((x) => x.tipo === "resultado").map((x) => ({ data: x.data, titulo: x.titulo, confirmada: x.confirmada }));
    const fixo = e.custom ? undefined : ONDE_RESULTADO[e.id];
    const onde = fixo ?? (e.site ? { url: e.site, como: "No site que você cadastrou" } : undefined);
    if (!datas.length && NAO_VESTIBULARES.includes(e.id)) return [];
    return [montar({ id: e.id, exameId: e.id, nome: e.nome, onde, meu, inscrito: false, datas, semDia: datas.length ? undefined : fixo?.semDia ?? "Sem data ainda" })];
  }));
}

/** O resultado de um vestibular num ciclo: quando sai e onde ver. Vale para cartões e fichas. */
export function resultadoDe(exameId: string, ciclo?: string): { data?: string; estimada?: boolean; quando: string; onde?: OndeResultado } | null {
  const chave = Object.keys(JANEIRO_PARA_EXAME).find((k) => JANEIRO_PARA_EXAME[k][0] === exameId && JANEIRO_PARA_EXAME[k][1] === ciclo);
  const p = chave ? RESULTADOS_2027[chave] : undefined;
  if (p) {
    const r = p.lista.find((x) => !x.extra) ?? p.lista[0];
    return r ? { data: r.data, estimada: r.estimada, quando: `${dataCurta(r.data)}${r.estimada ? " (estimada)" : ""}`, onde: p.onde } : { quando: p.semDia ?? "Sem dia marcado", onde: p.onde };
  }
  const fixo = ONDE_RESULTADO[exameId];
  if (!fixo) return null;
  // ciclos antigos já saíram; no próximo, vale a previsão do calendário
  if (ciclo && !/2028/.test(ciclo)) return { quando: "", onde: fixo };
  const e = EXAMES.find((x) => x.id === exameId)?.eventos.find((x) => x.tipo === "resultado");
  return e ? { data: e.data, estimada: true, quando: `${dataCurta(e.data)} ${e.data.slice(0, 4)} (estimada)`, onde: fixo } : { quando: fixo.semDia ?? "Sem data ainda", onde: fixo };
}
