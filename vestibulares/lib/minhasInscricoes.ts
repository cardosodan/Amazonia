import { EXAMES } from "@/data/exames";
import { CICLO_FGV, CURSOS_FGV, resultadoFgv } from "@/data/fgv";
import { ONDE_RESULTADO } from "@/data/ondeResultado";
import { inscricaoFeita } from "./feitas";
import { dataCurta, hojeISO } from "./format";
import { JANEIRO_PARA_EXAME, RESULTADO_ENEM, RESULTADOS_2027 } from "./janeiro";
import { resultadoDe } from "./resultados";
import type { AppState, OndeResultado } from "./types";

export interface MinhaInscricao {
  exameId: string;
  ciclo: string;
  nome: string;
  feita: boolean;
  /** Dia do resultado, ou "" quando não há um dia certo. */
  data: string;
  /** "26 jan", "~28 jan" (estimada) ou "sem dia certo". */
  quando: string;
  /** Que resultado é esse: 1ª chamada, resultado final… */
  titulo: string;
  onde?: OndeResultado;
}

const semAno = (nome: string) => nome.replace(/ 2027(?!\/)/, "");
const dia = (data: string, estimada?: boolean) => `${estimada ? "~" : ""}${dataCurta(data)}${data.startsWith("2027") ? "" : ` ${data.slice(0, 4)}`}`;

/** O resultado principal, enquanto não sai. Depois, a próxima chamada ou, no fim, a última. */
function dataDaVez<T extends { data: string; extra?: boolean }>(lista: T[]): T | undefined {
  const l = [...lista].sort((a, b) => a.data.localeCompare(b.data));
  const porSair = l.filter((x) => x.data >= hojeISO());
  return porSair.find((x) => !x.extra) ?? porSair[0] ?? l.at(-1);
}

/** Tudo o que dá para marcar como inscrição feita, com o dia do resultado, do mais próximo ao mais distante. */
export function inscricoesPossiveis(estado: AppState): MinhaInscricao[] {
  const out: MinhaInscricao[] = [];
  const por = (exameId: string, ciclo: string, resto: Omit<MinhaInscricao, "exameId" | "ciclo" | "feita">) =>
    out.push({ exameId, ciclo, feita: inscricaoFeita(estado, exameId, ciclo), ...resto });

  por(...JANEIRO_PARA_EXAME["j27-enem"], { nome: "Enem 2026", data: RESULTADO_ENEM, quando: dia(RESULTADO_ENEM), titulo: "Notas do Enem", onde: ONDE_RESULTADO.enem });
  for (const [chave, r] of Object.entries(RESULTADOS_2027)) {
    if (chave.startsWith("j27-fgv")) continue; // vêm da lista de cursos, abaixo
    const d = dataDaVez(r.lista);
    por(...JANEIRO_PARA_EXAME[chave], { nome: semAno(r.nome), data: d?.data ?? "", quando: d ? dia(d.data, d.estimada) : "sem dia certo", titulo: d?.titulo ?? r.semDia ?? "", onde: r.onde });
  }
  for (const c of CURSOS_FGV) {
    const data = resultadoFgv(c);
    por(c.id, CICLO_FGV, {
      nome: `FGV ${c.nome} (${c.cidade === "Rio de Janeiro" ? "Rio" : c.cidade})`, data, quando: dia(data, true), titulo: "Resultado pelo Enem",
      onde: { url: `https://vestibular.fgv.br/resultados?nid=${c.nid}`, como: "Na página de resultados do curso, no site da FGV" },
    });
  }

  // o que você marcou em outros ciclos, e os vestibulares com status de inscrito
  const vistos = new Set(out.map((x) => `${x.exameId}|${x.ciclo}`));
  const mostrados = new Set(out.filter((x) => x.feita).map((x) => x.exameId));
  const catalogo = [...EXAMES, ...estado.examesCustom];
  const extra = (exameId: string, ciclo: string) => {
    const e = catalogo.find((x) => x.id === exameId);
    if (!e || vistos.has(`${exameId}|${ciclo}`)) return;
    vistos.add(`${exameId}|${ciclo}`);
    mostrados.add(exameId);
    const r = resultadoDe(exameId, ciclo);
    const meu = estado.acompanhamentos[exameId]?.eventos.filter((x) => x.tipo === "resultado") ?? [];
    const d = /2028|calendário/.test(ciclo) ? dataDaVez(meu.map((x) => ({ data: x.data, titulo: x.titulo, estimada: !x.confirmada }))) : undefined;
    const data = d?.data ?? r?.data ?? "";
    out.push({ exameId, ciclo, feita: true, nome: e.nome, data, quando: data ? dia(data, d?.estimada ?? r?.estimada) : "sem dia certo", titulo: d?.titulo ?? ciclo, onde: r?.onde ?? (e.site ? { url: e.site, como: "No site do vestibular" } : undefined) });
  };
  for (const [k, v] of Object.entries(estado.inscricoesFeitas ?? {})) if (v) extra(k.slice(0, k.indexOf("|")), k.slice(k.indexOf("|") + 1));
  for (const id of Object.keys(estado.acompanhamentos)) if (!mostrados.has(id) && inscricaoFeita(estado, id, "Ingresso 2028")) extra(id, "Ingresso 2028");

  const hoje = hojeISO();
  const peso = (x: MinhaInscricao) => (!x.data ? 1 : x.data < hoje ? 2 : 0);
  return out.sort((a, b) => peso(a) - peso(b) || a.data.localeCompare(b.data) || a.nome.localeCompare(b.nome));
}
