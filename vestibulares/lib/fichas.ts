import { BOLSAS, type Isencao } from "@/data/bolsas";
import { chamadosEm2026, CICLO_FGV, CURSOS_FGV, type CursoFgv } from "@/data/fgv";
import { FICHAS, type AceitaEnem, type IsencaoFicha } from "@/data/fichas";
import { FORA_DO_SISU } from "@/data/foraSisu";
import { INSTITUICOES } from "@/data/instituicoes";
import { isencao } from "./bolsas";
import { DEPOIS_DA_INSCRICAO, DEPOIS_FGV } from "./depoisDaInscricao";
import { exameDe, mostraTaxa, notasDoSisu } from "./dominio";
import { isencaoAprovada } from "./feitas";
import { dataCurta, dinheiro, fechou, hojeISO, horaDeManaus } from "./format";
import { JANEIRO_PARA_EXAME, RESULTADOS_2027 } from "./janeiro";
import type { MinhaInscricao } from "./minhasInscricoes";
import { notaPonderada } from "./sisu";
import type { AppState, Janela } from "./types";

export interface DataFicha { data: string; titulo: string; estimada?: boolean }

export interface Ficha {
  enem?: { aceita: AceitaEnem; vale: string };
  campos: [rotulo: string, valor: string][];
  isencao?: Omit<Isencao, "tem"> & { tem: IsencaoFicha["tem"]; encerrada: boolean; /** Você marcou que foi aprovada. */ aprovada?: boolean; paraVoce?: string };
  /** Cursos da FGV: sua média com os pesos do curso (null = faltam notas) e como fica perto do mínimo. */
  media?: { valor: number | null; texto: string; abaixo: boolean };
  datas: DataFicha[];
  /** O que vale a pena saber: avisos e dicas do processo. */
  saber: string[];
  inscricao?: { rotulo: string; url: string };
  acompanhar?: string;
  /** Mostra o botão “Isenção aprovada”: inscrição feita, com pedido de isenção. */
  pedeIsencao?: boolean;
  /** id da faculdade em data/bolsas.ts. */
  bolsa?: string;
  situacao?: string;
  janela?: Janela;
}

const PESOS = ["Linguagens", "Humanas", "Natureza", "Matemática", "Redação"];
const NACIONAIS = ["sisu", "enem", "prouni", "fies"];
const ano = (d: string) => (d.startsWith("2027") ? "" : ` ${d.slice(0, 4)}`);
const dia = (d: string) => `${dataCurta(d)}${ano(d)}`;

/** Chave do processo de 2027, se for um deles. */
const chaveDe = (exameId: string, ciclo: string) =>
  Object.keys(JANEIRO_PARA_EXAME).find((k) => JANEIRO_PARA_EXAME[k][0] === exameId && JANEIRO_PARA_EXAME[k][1] === ciclo);

/** Aceita o Enem 2026? Só dos processos com entrada em 2027. */
export function aceitaEnem(exameId: string, ciclo: string): Ficha["enem"] {
  const fgv = ciclo === CICLO_FGV ? CURSOS_FGV.find((c) => c.id === exameId) : undefined;
  if (fgv) return { aceita: "sim", vale: `${fgv.desde} a 2026${fgv.ingles ? ", só com a prova de inglês" : ""}` };
  const f = FICHAS[chaveDe(exameId, ciclo) ?? ""];
  return f && { aceita: f.enem, vale: f.vale };
}

/** O perfil pode estar por preencher: um "não" aqui enganaria, e a regra já está escrita logo abaixo. */
const respostaPositiva = (r: ReturnType<typeof isencao>) => (r && r.resposta !== "nao" ? r.texto : undefined);

function situacao(j?: Pick<Janela, "ini" | "fim" | "fechaEm" | "confirmada">): string | undefined {
  if (!j) return undefined;
  if (fechou(j)) return "Inscrição encerrada";
  if (j.ini && j.ini > hojeISO()) return `Abre em ${j.confirmada ? "" : "~"}${dia(j.ini)}`;
  return `Aberta até ${dia(j.fim)}${j.fechaEm ? `, às ${horaDeManaus(j.fechaEm)}` : ""}`;
}

/** Sua média num curso da FGV, comparada com a nota mínima. */
function mediaFgv(c: CursoFgv, estado: AppState): NonNullable<Ficha["media"]> {
  const notas = notasDoSisu(estado);
  const valor = notaPonderada(notas, c.pesos);
  if (valor == null) return { valor, texto: "Coloque suas notas do Enem para ver.", abaixo: false };
  if (c.minimo != null && valor < c.minimo) return { valor, texto: `Abaixo do mínimo de ${c.minimo}`, abaixo: true };
  if (c.minimoLC != null && notas.ling! < c.minimoLC) return { valor, texto: `Passa do mínimo de ${c.minimo}, mas Linguagens precisa de ${c.minimoLC}`, abaixo: true };
  return { valor, texto: c.minimo != null ? `Passa do mínimo de ${c.minimo}` : "Este curso não tem nota mínima", abaixo: false };
}

/** Tudo o que o site sabe sobre uma inscrição, para abrir na aba Minhas inscrições. */
export function fichaDe(estado: AppState, x: MinhaInscricao): Ficha {
  const fgv = x.ciclo === CICLO_FGV ? CURSOS_FGV.find((c) => c.id === x.exameId) : undefined;
  const chave = chaveDe(x.exameId, x.ciclo);
  const d = chave ? FICHAS[chave] : undefined;
  const exame = exameDe(estado, x.exameId) ?? (fgv ? exameDe(estado, "fgv") : undefined);
  const fora = FORA_DO_SISU.find((p) => p.exame === x.exameId && (p.ciclo === x.ciclo || p.depois?.ciclo === x.ciclo));
  const instId = fgv ? undefined : NACIONAIS.includes(x.exameId) ? undefined : INSTITUICOES.find((i) => i.exames?.includes(x.exameId))?.id;
  const bolsa = fgv
    ? ({ "fgv": "fgv-emap", "fgv-adm-sp": "fgv-eaesp", "fgv-adm-bsb": "fgv-eppg" } as Record<string, string>)[fgv.id]
    : instId && BOLSAS[instId] ? instId : undefined;

  const doCatalogo = exame?.janelas?.find((j) => j.ciclo === x.ciclo);
  const j: Janela | undefined = doCatalogo ?? (d?.fim ? { ciclo: x.ciclo, ini: d.ini, fim: d.fim, confirmada: true } : undefined);

  // isenção: a do edital público ou, nas particulares, a regra das bolsas com a resposta para o perfil
  const daBolsa = fgv ? BOLSAS["fgv-emap"].isencao : bolsa ? BOLSAS[bolsa].isencao : undefined;
  const crua: (Omit<Isencao, "tem"> & { tem: IsencaoFicha["tem"]; fim?: string }) | undefined = d?.isencao ?? (daBolsa && { ...daBolsa, fim: fgv ? "2027-01-05" : undefined });
  const aprovada = x.feita && isencaoAprovada(estado, x.exameId, x.ciclo);
  const isen = crua && {
    ...crua,
    aprovada,
    encerrada: crua.tem !== "gratis" && crua.tem !== "nao" && ((!!crua.fim && crua.fim < hojeISO()) || (!!j && fechou(j))),
    paraVoce: !d?.isencao && daBolsa ? respostaPositiva(isencao(daBolsa, estado.perfil)) : undefined,
  };

  const mostra = fgv || mostraTaxa(exame);
  const taxa = fgv ? dinheiro(fgv.taxa)
    : d?.taxa ? d.taxa
    : !mostra ? undefined
    : (d?.isencao?.tem === "gratis" ? "Grátis" : exame?.taxa == null ? undefined : exame.taxa === 0 ? "Grátis" : dinheiro(exame.taxa, exame.moeda));
  const pagar = fgv ? "2027-01-08" : d?.pagar;
  const pesos = fgv?.pesos ?? (fora && !fora.pesosRotulo ? fora.pesos : null);
  const iguais = pesos && new Set(pesos).size === 1;

  const campos: Ficha["campos"] = [];
  const por = (r: string, v?: string | null | false) => { if (v) campos.push([r, v]); };
  por("Taxa", aprovada ? "Isenção aprovada: você não paga" : taxa);
  por("Devolvem a taxa?", !aprovada && taxa !== "Grátis" && (fgv ? "Só se você pedir em até 7 dias depois de pagar" : d?.devolve));
  const enem = aceitaEnem(x.exameId, x.ciclo);
  por(enem?.aceita === "sem-enem" ? "O que vale" : "Enem que vale", enem?.vale);
  por("Como é a nota", d?.como ?? fora?.regra ?? (fgv ? null : exame?.formato));
  por("Pesos", pesos && !fora && (iguais ? "Todas as provas valem igual" : pesos.map((p, i) => (p ? `${PESOS[i]} ${p}` : "")).filter(Boolean).join(", ") + pesos.map((p, i) => (p ? "" : `. ${PESOS[i]} não conta`)).join("")));
  por("Nota mínima", fgv && (fgv.minimo ? `${fgv.minimo} de média${fgv.minimoLC ? ` e ${fgv.minimoLC} em Linguagens` : ""}` : "Não tem"));
  por("Vagas pelo Enem", fgv && `${fgv.vagas}`);
  por("Chamados pelo Enem em 2026", fgv && chamadosEm2026(fgv));
  por("Mensalidade", fgv?.mensalidade);
  por("Quem pode", exame && !fgv && exame.quemPode);

  const datas: DataFicha[] = [];
  const data = (d2: string | undefined, titulo: string, estimada?: boolean) => { if (d2) datas.push({ data: d2, titulo, estimada }); };
  const est = !!j && !j.confirmada;
  data(j?.ini, "Abre a inscrição", est);
  if (crua?.fim && !aprovada) data(crua.fim, "Último dia para pedir isenção", crua.prazo?.includes("estimada"));
  data(j?.fim, `Fecha a inscrição${j?.fechaEm ? `, às ${horaDeManaus(j.fechaEm)}` : ""}`, est);
  if (taxa && taxa !== "Grátis" && !aprovada) data(pagar, "Último dia para pagar a taxa", est);
  d?.datas?.forEach((e) => data(e.data, e.titulo, e.estimada));
  if (fgv) {
    if (!aprovada) DEPOIS_FGV.filter((e) => e.id === "isencao-resposta").forEach((e) => data(e.data, "Resposta da isenção", true));
    data(x.data, "Resultado pelo Enem", true);
  } else if (chave && RESULTADOS_2027[chave]) {
    RESULTADOS_2027[chave].lista.forEach((e) => data(e.data, e.titulo, e.estimada));
    (DEPOIS_DA_INSCRICAO[chave] ?? []).forEach((e) => data(e.data, e.titulo));
  } else if (x.data) data(x.data, x.titulo || "Resultado", x.quando.startsWith("~"));
  // vestibular de outro ciclo: as datas do seu acompanhamento
  if (!chave && !fgv) estado.acompanhamentos[x.exameId]?.eventos.filter((e) => e.data !== x.data).forEach((e) => data(e.data, e.titulo, !e.confirmada));
  datas.sort((a, b) => a.data.localeCompare(b.data));

  const direto = !fora || fora.inscricao !== fora.fonte.url;
  const url = fgv ? `https://processoseletivo.fgv.br/${fgv.codigo}/inscricao` : fora && direto ? fora.inscricao : exame?.site ?? x.onde?.url;
  const aberta = !!j && !fechou(j) && (!j.ini || j.ini <= hojeISO()) && j.confirmada;
  return {
    enem, campos, isencao: isen, datas, bolsa,
    saber: d?.aviso ? [d.aviso] : fgv ? (fgv.obs ? [fgv.obs] : []) : fora?.aviso ? [fora.aviso] : (exame?.dicas ?? []).filter((t) => !t.startsWith("Edição 2027")),
    inscricao: url ? { rotulo: aberta && !x.feita && direto ? "Fazer a inscrição" : "Site oficial", url: fgv && (x.feita || !aberta) ? "https://vestibular.fgv.br" : url } : undefined,
    acompanhar: fgv && x.feita ? `https://processoseletivo.fgv.br/${fgv.codigo}/ACOMPANHAMENTO` : undefined,
    media: fgv && mediaFgv(fgv, estado),
    pedeIsencao: !!fgv && x.feita,
    situacao: situacao(j),
    janela: j,
  };
}
