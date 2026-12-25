import { fichaDe } from "./fichas";
import { dataCurta, diasAte, fechou, hojeISO } from "./format";
import type { MinhaInscricao } from "./minhasInscricoes";
import type { AppState } from "./types";

export interface NaoFeita {
  x: MinhaInscricao;
  grupo: "aberta" | "abre" | "encerrada";
  /** "até 08 jan", "abre ~19 jan", "fechou 06 out". */
  texto: string;
  /** Fecha em até 5 dias. */
  urgente: boolean;
  /** Página da inscrição, só enquanto está aberta. */
  url?: string;
  ordem: string;
}

const dia = (d: string) => `${dataCurta(d)}${d.startsWith("2027") ? "" : ` ${d.slice(0, 4)}`}`;
/** Saiu do site: fica só a data do resultado, para quem já se inscreveu. */
const SEM_CONVITE = ["prouems"];
const GRUPO = { aberta: 0, abre: 1, encerrada: 2 };

/** O que ainda não está marcado como feito: abertas (menor folga primeiro), as que vão abrir e as que já fecharam. */
export function naoFeitas(estado: AppState, lista: MinhaInscricao[]): NaoFeita[] {
  return lista.filter((x) => !SEM_CONVITE.includes(x.exameId)).map((x): NaoFeita => {
    const f = fichaDe(estado, x);
    const j = f.janela;
    if (!j) return { x, grupo: "abre", texto: "sem data", urgente: false, ordem: "9" };
    const til = j.confirmada ? "" : "~";
    if (fechou(j)) return { x, grupo: "encerrada", texto: `fechou ${til}${dia(j.fim)}`, urgente: false, ordem: j.fim };
    if (j.ini && j.ini > hojeISO()) return { x, grupo: "abre", texto: `abre ${til}${dia(j.ini)}`, urgente: false, ordem: j.ini };
    return { x, grupo: "aberta", texto: `até ${til}${dia(j.fim)}`, urgente: diasAte(j.fim) <= 5, url: f.inscricao?.url, ordem: j.fechaEm ?? j.fim };
  }).sort((a, b) => GRUPO[a.grupo] - GRUPO[b.grupo] || (a.grupo === "encerrada" ? b.ordem.localeCompare(a.ordem) : a.ordem.localeCompare(b.ordem)) || a.x.nome.localeCompare(b.x.nome));
}
