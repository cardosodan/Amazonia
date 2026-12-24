import type { Acompanhamento, Exame, Janela } from "./types";
import type { Tom } from "./dominio";
import { dataCurta, diasAte, fechou, MESES, parseISO } from "./format";

export type TipoSituacao = "aberta" | "breve" | "futura" | "encerrada" | "sem-data";

export interface Situacao {
  tipo: TipoSituacao;
  rotulo: string;
  detalhe?: string;
  tom: Tom;
  ordem: number;
  janela?: Janela;
}

const ORDEM: Record<TipoSituacao, number> = { aberta: 0, breve: 1, futura: 2, encerrada: 3, "sem-data": 4 };
/** "Em breve" = abre nos próximos N dias. */
export const DIAS_BREVE = 45;

function mesAno(iso: string) {
  const d = parseISO(iso);
  return `${MESES[d.getMonth()]}/${d.getFullYear()}`;
}

/**
 * Todas as janelas de inscrição conhecidas de um processo: as publicadas do
 * ciclo atual (`exame.janelas`) e a do ciclo-alvo, montada a partir dos eventos
 * (do seu acompanhamento, se você editou as datas, ou do catálogo).
 */
export function janelasDe(exame: Exame, acomp?: Acompanhamento): Janela[] {
  const out: Janela[] = [...(exame.janelas ?? [])];
  const evs = acomp?.eventos ?? exame.eventos.map((e) => ({ ...e, confirmada: false }));
  const fim = evs.find((e) => e.tipo === "inscricao-fim");
  const ini = evs.find((e) => e.tipo === "inscricao-inicio");
  if (fim) {
    out.push({
      ciclo: exame.custom ? "Seu calendário" : "Ingresso 2028",
      ini: ini?.data,
      fim: fim.data,
      confirmada: !!fim.confirmada && (!ini || !!ini.confirmada),
      obs: exame.custom ? undefined : fim.confirmada ? undefined : "Estimativa pelo padrão dos anos anteriores.",
    });
  }
  return out.sort((a, b) => a.fim.localeCompare(b.fim));
}

export function situacao(janelas: Janela[], hoje = new Date(), semData?: string): Situacao {
  // já dá para fazer alguma coisa: aparece logo depois das abertas
  if (!janelas.length && semData) return { tipo: "sem-data", rotulo: semData, tom: "info", ordem: ORDEM.aberta + 0.5 };
  if (!janelas.length) return { tipo: "sem-data", rotulo: "Consulte o site", tom: "neutro", ordem: ORDEM["sem-data"] };

  const aberta = janelas.find((j) => !fechou(j, hoje) && (j.ini ? diasAte(j.ini, hoje) <= 0 : j.confirmada));
  if (aberta) {
    const resta = diasAte(aberta.fim, hoje);
    return {
      tipo: "aberta",
      // sem edital, a data é só a do ano anterior: não dá para dizer que já abriu
      rotulo: !aberta.confirmada ? `Confira se abriu · até ${dataCurta(aberta.fim)} (estimado)` : resta === 0 ? "Aberta · fecha hoje" : `Aberta · até ${dataCurta(aberta.fim)}`,
      detalhe: resta === 0 ? "Último dia" : `Faltam ${resta} dia${resta > 1 ? "s" : ""}`,
      tom: resta <= 5 ? "perigo" : "sucesso",
      ordem: ORDEM.aberta,
      janela: aberta,
    };
  }

  const futura = janelas.find((j) => diasAte(j.ini ?? j.fim, hoje) > 0);
  if (futura) {
    const ref = futura.ini ?? futura.fim;
    const n = diasAte(ref, hoje);
    const est = futura.confirmada ? "" : " (estimada)";
    if (n <= DIAS_BREVE) {
      return {
        tipo: "breve",
        rotulo: futura.ini ? `Abre em ${n} dia${n > 1 ? "s" : ""}` : `Prazo em ${n} dias`,
        detalhe: `${futura.ini ? dataCurta(futura.ini) : "até " + dataCurta(futura.fim)}${est}`,
        tom: "alerta",
        ordem: ORDEM.breve,
        janela: futura,
      };
    }
    return {
      tipo: "futura",
      rotulo: futura.ini ? `Abre em ${mesAno(futura.ini)}` : `Até ${mesAno(futura.fim)}`,
      detalhe: futura.confirmada ? "Data confirmada" : "Data estimada",
      tom: "neutro",
      ordem: ORDEM.futura,
      janela: futura,
    };
  }

  // a que fechou por último: pode haver outra, sem data de abertura, que ainda nem chegou
  const ultima = janelas.filter((j) => fechou(j, hoje)).at(-1) ?? janelas[janelas.length - 1];
  return { tipo: "encerrada", rotulo: "Encerrada", detalhe: `Fechou em ${dataCurta(ultima.fim)}`, tom: "neutro", ordem: ORDEM.encerrada, janela: ultima };
}

/** A situação "mais urgente" entre vários processos. */
export function melhorSituacao(s: Situacao[]): Situacao {
  return [...s].sort((a, b) => a.ordem - b.ordem || (a.janela?.ini ?? a.janela?.fim ?? "").localeCompare(b.janela?.ini ?? b.janela?.fim ?? ""))[0]
    ?? { tipo: "sem-data", rotulo: "Consulte o site", tom: "neutro", ordem: ORDEM["sem-data"] };
}
