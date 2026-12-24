import { EXAMES } from "@/data/exames";
import { exameDe } from "./dominio";
import { inscricaoFeita } from "./feitas";
import { hojeISO } from "./format";
import { JANEIRO_PARA_EXAME, participa, RESULTADO_ENEM, RESULTADOS_2027 } from "./janeiro";
import type { AppState } from "./types";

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
  site?: string;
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
    { chave: "j27-enem", nome: "Enem 2026", site: undefined, semDia: undefined, datas: [{ data: RESULTADO_ENEM, titulo: "Notas do Enem", confirmada: true }] },
    ...Object.entries(RESULTADOS_2027).map(([chave, r]) => ({
      chave, nome: r.nome, site: r.site, semDia: undefined, datas: r.lista.map((d) => ({ data: d.data, titulo: d.titulo, confirmada: !d.estimada })),
    })),
    // o edital só diz "a partir de 10/12": a resposta depende do dia da inscrição
    { chave: "j27-fei", nome: "FEI 2027 (vagas que sobraram)", site: undefined, semDia: "Sai aos poucos desde 10 de dezembro, sem dia marcado", datas: [] },
  ];
  return ordenar(lista.map(({ chave, nome, site, semDia, datas }) => {
    const [exameId, ciclo] = JANEIRO_PARA_EXAME[chave];
    return montar({ id: chave, exameId, nome, site: site ?? exameDe(estado, exameId)?.site, semDia, datas, meu: participa(estado, exameId, ciclo), inscrito: inscricaoFeita(estado, exameId, ciclo) });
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
    if (!datas.length && NAO_VESTIBULARES.includes(e.id)) return [];
    return [montar({ id: e.id, exameId: e.id, nome: e.nome, site: e.site, meu, inscrito: false, datas })];
  }));
}
