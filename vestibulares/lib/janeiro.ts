import { EXAMES } from "@/data/exames";
import { inscricaoFeita } from "./feitas";
import type { AppState, TipoEvento } from "./types";

/**
 * Datas do ingresso em 2027, para quem fez o Enem 2026: Enem-USP, Unesp-Enem,
 * PSS Enem da UFPR, Unifap, resultado do
 * Enem, Sisu 2027, ProUni 2027/1 e Acesso Enem da UnB. Alimentam o quadro "Janeiro decisivo", o
 * calendário e os avisos. As inscrições vêm de `janelas` (data/exames.ts).
 */
export const RESULTADO_ENEM = "2027-01-18";

export interface EventoJaneiro {
  id: string;
  /** Agrupa os eventos do mesmo processo (não é um id do catálogo). */
  exameId: string;
  exameNome: string;
  tipo: TipoEvento;
  titulo: string;
  data: string;
  confirmada: boolean;
  url: string;
}

function janela(id: string, ciclo: string) {
  return EXAMES.find((e) => e.id === id)?.janelas?.find((j) => j.ciclo === ciclo);
}

/** Seleções menores: só viram aviso e entram no calendário de quem acompanha, para não encher a lista de todo mundo. */
export const SO_ACOMPANHADOS = ["unifal-remanescentes", "unifesspa-enem", "ufsb-enem", "ufopa-enem", "prouems", "seletivo-uffs", "vo-unesp"];

export function eventosJaneiro(estado: AppState): EventoJaneiro[] {
  if (estado.avisos.janeiro === false) return [];
  const out: EventoJaneiro[] = [];
  const usp = janela("enem-usp", "Ingresso 2027");
  if (usp) {
    const base = { exameId: "j27-usp", exameNome: "Enem-USP 2027", confirmada: usp.confirmada, url: "/inscricoes/?f=usp" };
    out.push(
      { ...base, id: "j27-usp-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: usp.ini! },
      { ...base, id: "j27-usp-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: usp.fim },
      { ...base, id: "j27-usp-taxa", tipo: "pagamento", titulo: "Último dia para pagar a taxa", data: "2027-01-11" },
      { ...base, id: "j27-usp-res", tipo: "resultado", titulo: "1ª chamada", data: "2027-01-26" },
    );
  }
  for (const [exame, chave, nome, inst, taxa, res] of [
    ["unifap-enem", "j27-unifap", "Unifap 2027 (Enem)", "unifap", null, null],
    ["impa-tech", "j27-impa", "IMPA Tech 2027 (Enem)", "impatech", null, "2027-01-29"],
    ["unesp-enem", "j27-unesp", "Unesp-Enem 2027", "unesp", "2027-01-15", "2027-01-27"],
    ["vo-unesp", "j27-vounesp", "Unesp Olimpíadas 2027", "unesp", null, "2027-01-27"],
    ["unir-enem", "j27-unir", "UNIR 2027 (Enem)", "unir", null, "2027-02-04"],
    ["unifal-remanescentes", "j27-unifal", "Unifal 2027 (histórico escolar)", "unifal", null, "2027-02-15"],
    ["unifesspa-enem", "j27-unifesspa", "Unifesspa 2027 (Enem)", "unifesspa", null, "2027-01-29"],
    ["ufsb-enem", "j27-ufsb", "UFSB 2027 (Enem)", "ufsb", null, "2027-01-22"],
    ["ufopa-enem", "j27-ufopa", "Ufopa 2027 (Enem)", "ufopa", null, "2027-01-25"],
    ["prouems", "j27-uems", "ProUEMS 2027 (Enem)", "uems", null, "2027-01-27"],
    ["seletivo-uffs", "j27-uffs", "Seletivo UFFS 2027 (Enem)", "uffs", null, "2027-02-03"],
    ["pss-enem-ufpr", "j27-ufpr", "PSS Enem UFPR 2027", "ufpr", null, "2027-01-26"],
  ] as const) {
    const j = janela(exame, "Ingresso 2027");
    if (!j) continue;
    if (SO_ACOMPANHADOS.includes(exame) && !estado.acompanhamentos[exame] && !inscricaoFeita(estado, exame, "Ingresso 2027")) continue;
    const base = { exameId: chave, exameNome: nome, confirmada: j.confirmada, url: exame === "vo-unesp" ? "/vagas-olimpicas/" : `/inscricoes/?f=${inst}` };
    out.push(
      { ...base, id: `${chave}-ini`, tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: j.ini! },
      { ...base, id: `${chave}-fim`, tipo: "inscricao-fim", titulo: "Fim das inscrições", data: j.fim },
    );
    if (taxa) out.push({ ...base, id: `${chave}-taxa`, tipo: "pagamento", titulo: "Último dia para pagar a taxa", data: taxa });
    if (res) out.push({ ...base, id: `${chave}-res`, tipo: "resultado", titulo: chave === "j27-ufpr" ? "Resultado preliminar" : ["j27-unir", "j27-impa", "j27-unifal", "j27-unifesspa", "j27-uems", "j27-uffs"].includes(chave) ? "Resultado final" : "1ª chamada", data: res });
  }
  out.push({ id: "j27-enem-res", exameId: "j27-enem", exameNome: "Enem 2026", tipo: "resultado", titulo: "Resultado do Enem 2026", data: RESULTADO_ENEM, confirmada: true, url: "/chances/" });
  const sisu = janela("sisu", "Sisu 2027");
  if (sisu) {
    const base = { exameId: "j27-sisu", exameNome: "Sisu 2027", confirmada: sisu.confirmada, url: "/sisu/" };
    out.push(
      { ...base, id: "j27-sisu-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: sisu.ini! },
      { ...base, id: "j27-sisu-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: sisu.fim },
      { ...base, id: "j27-sisu-res", tipo: "resultado", titulo: "Resultado da chamada regular", data: "2027-01-29" },
      { ...base, id: "j27-sisu-espera", tipo: "outro", titulo: "Último dia para entrar na lista de espera", data: "2027-02-02" },
    );
  }
  const prouni = janela("prouni", "ProUni 2027/1");
  if (prouni) {
    const base = { exameId: "j27-prouni", exameNome: "ProUni 2027/1", confirmada: prouni.confirmada, url: "/prouni/" };
    out.push(
      { ...base, id: "j27-prouni-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: prouni.ini! },
      { ...base, id: "j27-prouni-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: prouni.fim },
    );
  }
  const unb = janela("acesso-enem-unb", "Ingresso 2027/2");
  if (unb) {
    const base = { exameId: "j27-unb", exameNome: "Acesso Enem UnB 2027", confirmada: unb.confirmada, url: "/chances/?inst=unb" };
    out.push(
      { ...base, id: "j27-unb-ini", tipo: "inscricao-inicio", titulo: "Abertura das inscrições", data: unb.ini! },
      { ...base, id: "j27-unb-fim", tipo: "inscricao-fim", titulo: "Fim das inscrições", data: unb.fim },
    );
  }
  return out;
}
