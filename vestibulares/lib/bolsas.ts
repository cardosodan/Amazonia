import type { BolsasDaFaculdade, Isencao, Nota, TipoBolsa } from "@/data/bolsas";
import { mediaEnem, notasDoSisu } from "./dominio";
import { dinheiro, fechou, hojeISO } from "./format";
import { rendaEmSM } from "./plano";
import type { AppState, Perfil } from "./types";

export type Resposta = "sim" | "depende" | "falta" | "nao";
export interface Veredito { resposta: Resposta; motivo: string; /** Não dá para se inscrever hoje: já fechou ou ainda não abriu. */ fechada: boolean }

function escolaServe(regra: TipoBolsa["escola"], escola: Perfil["escola"]) {
  if (!regra || escola === "publica") return true;
  if (regra === "publica") return false;
  return escola === "privada-bolsa-integral" || (regra === "publica-ou-qualquer-bolsa" && escola === "privada-bolsa-parcial");
}

/** Dá para esta pessoa disputar a bolsa? Usa escola, renda e nota do perfil. */
export function possoPedir(t: TipoBolsa, estado: AppState): Veredito {
  const p = estado.perfil;
  const r = t.regra ?? {};
  const fechada = !!t.aindaNao || (!!t.fim && fechou({ fim: t.fim, fechaEm: t.fechaEm }));
  const v = (resposta: Resposta, motivo: string): Veredito => ({ resposta, motivo, fechada });
  if (r.nao) return v("nao", r.nao);
  if (r.regiao && !p.cidadeOrigem.includes(r.regiao)) return v("nao", `É só para quem mora e fez o médio na região de ${r.regiao}.`);
  if (!escolaServe(t.escola, p.escola)) return v("nao", t.escola === "publica" ? "Pede o médio em escola pública." : "Pede o médio em escola pública ou em particular com bolsa.");

  const partes: string[] = [];
  let falta = false;
  let analise = false;
  const sm = rendaEmSM(p);
  const reais = (n: number) => dinheiro(n * p.salarioMinimo);
  const teto = r.faixas?.[r.faixas.length - 1][0];
  if (r.faixas && teto != null) {
    if (sm == null) {
      falta = true;
      partes.push(`${r.rendaMin ? `Com renda de ${reais(r.rendaMin)} a ${reais(teto)} por pessoa da casa.` : `Com renda por pessoa da casa de até ${r.faixas.map(([ate, valor]) => `${reais(ate)}: ${valor}`).join(". Até ")}.`}${r.acima ? ` ${r.acima}` : ""}`);
    } else if (r.rendaMin && sm <= r.rendaMin) return v("nao", `É para renda acima de ${reais(r.rendaMin)} por pessoa.`);
    else if (sm > teto) {
      if (!r.acima) return v("nao", `A renda passa do teto de ${reais(teto)} por pessoa.`);
      analise = true;
      partes.push(r.acima);
    } else partes.push(`Pela sua renda, a bolsa é de ${r.faixas.find(([ate]) => sm <= ate)![1]}.`);
  }
  if (r.rendaFamiliarMax && p.rendaFamiliar != null && p.rendaFamiliar > r.rendaFamiliarMax) return v("nao", `A renda da família passa de ${dinheiro(r.rendaFamiliarMax)}.`);

  const media = mediaEnem(notasDoSisu(estado));
  if (r.enemMin) {
    const sua = media?.toFixed(1).replace(".", ",");
    if (media == null) partes.push(`Pelo Enem, pede média de ${r.enemMin}.`);
    else if (media < r.enemMin) {
      if (t.via === "enem") return v("nao", `Sua média no Enem (${sua}) não chega ao mínimo de ${r.enemMin}.`);
      partes.push(`Pelo Enem, sua média (${sua}) não chega ao mínimo de ${r.enemMin}: só pela prova.`);
    } else {
      const faixa = r.degraus?.find(([de]) => media >= de)?.[1];
      partes.push(faixa ? `Com a sua média (${sua}), a bolsa é de ${faixa}.` : `Sua média (${sua}) passa do mínimo de ${r.enemMin}.`);
    }
  }
  if (r.depende) partes.push(r.depende);
  if (falta) return v("falta", partes.join(" "));
  if (r.depende || analise) return v("depende", partes.join(" "));
  return v("sim", partes.join(" ") || "Não tem exigência de renda nem de escola. Vale a colocação.");
}

/** A pessoa pode pedir para não pagar a taxa, ou pagar menos? null quando não há isenção para pedir. */
export function isencao(i: Isencao, p: Perfil): { resposta: Resposta; texto: string } | null {
  if (i.tem !== "sim" && i.tem !== "desconto") return null;
  const oque = i.tem === "sim" ? "isenção da taxa" : "desconto na taxa";
  if (!escolaServe(i.escola, p.escola)) return { resposta: "nao", texto: `Há ${oque}, mas não para quem fez a sua escola.` };
  if (i.rendaMax && !(i.publicaSemRenda && p.escola === "publica")) {
    const sm = rendaEmSM(p);
    const teto = dinheiro(i.rendaMax * p.salarioMinimo);
    if (sm == null) return { resposta: "falta", texto: `Você pode pedir ${oque} se a renda for de até ${teto} por pessoa.` };
    if (sm > i.rendaMax) return { resposta: "nao", texto: `Há ${oque}, mas a sua renda passa de ${teto} por pessoa.` };
  }
  const se = i.seBolsista && p.escola !== "publica" ? i.seBolsista : null;
  return { resposta: se ? "depende" : "sim", texto: `Você pode pedir ${oque}${se ? `, ${se}` : ""}.` };
}

/** Junta as bolsas que não precisam ser devolvidas pela resposta, para o resumo. */
export function paraVoce(b: BolsasDaFaculdade, estado: AppState) {
  const l = b.tipos.filter((t) => !t.devolve).map((t) => ({ t, v: possoPedir(t, estado) }));
  const nomes = (f: (v: Veredito) => boolean) => l.filter(({ v }) => f(v)).map(({ t, v }) => (v.fechada && (v.resposta === "falta" || v.resposta === "depende") ? `${t.nome} (fechada agora)` : t.nome));
  const taxas = [...new Set(l.filter(({ v }) => v.resposta !== "nao").map(({ t }) => t.pagar.taxa))];
  const comValor = taxas.filter((x) => !x.startsWith("Não"));
  return {
    agora: nomes((v) => v.resposta === "sim" && !v.fechada),
    proxima: nomes((v) => v.resposta === "sim" && v.fechada),
    falta: nomes((v) => v.resposta === "falta"),
    depende: nomes((v) => v.resposta === "depende"),
    nao: nomes((v) => v.resposta === "nao"),
    taxas: comValor.length ? comValor : taxas,
  };
}

/** Em que pé está a bolsa hoje, para esta pessoa. */
export type Momento = "agora" | "breve" | "depois" | "nao";

export function momento(b: BolsasDaFaculdade, estado: AppState): { momento: Momento; ate?: string } {
  const l = b.tipos.filter((t) => !t.devolve).map((t) => ({ t, v: possoPedir(t, estado) })).filter(({ v }) => v.resposta !== "nao");
  if (!l.length) return { momento: "nao" };
  const hoje = l.filter(({ t, v }) => !v.fechada && t.fim);
  const certas = hoje.filter(({ v }) => v.resposta !== "depende");
  const abertas = (certas.length ? certas : hoje).map(({ t }) => t.fim!).sort();
  if (abertas.length && !b.semTempo) return { momento: "agora", ate: abertas[0] };
  if (b.emBreve && (!b.emBreve.ate || b.emBreve.ate >= hojeISO())) return { momento: "breve" };
  return { momento: "depois" };
}

/** Vale a pena tentar? Muda com o momento, com a média do Enem e com o perfil. */
export function valeAPena(b: BolsasDaFaculdade, estado: AppState): { nota: Nota; motivo: string } {
  const { momento: m } = momento(b, estado);
  const v = (m === "agora" || m === "breve" ? b.vale.agora : undefined) ?? b.vale.depois;
  if (m === "nao" && b.vale.depois.nota !== "nao") return { nota: "nao", motivo: "Pelo seu perfil, você não pode pedir as bolsas daqui." };
  const principal = possoPedir(b.tipos[0], estado);
  if (v.nota !== "nao" && principal.resposta === "nao") return { nota: "nao", motivo: `A principal bolsa daqui não serve para você. ${principal.motivo}` };
  const media = mediaEnem(notasDoSisu(estado));
  return v.seMedia && media != null && media >= v.seMedia.min ? v.seMedia : v;
}
