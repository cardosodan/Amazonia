import { EXAMES } from "@/data/exames";
import { FORA_DO_SISU } from "@/data/foraSisu";
import { ONDE_RESULTADO } from "@/data/ondeResultado";
import { fechou } from "./format";
import { JANEIRO_PARA_EXAME, RESULTADOS_2027 } from "./janeiro";

/**
 * Regra do site: todo processo diz quando sai o resultado e onde ver.
 * Roda ao gerar a página de resultados: se faltar algo, a compilação para.
 */
export function conferirResultados() {
  const faltas: string[] = [];
  const doCiclo = (id: string, ciclo: string) => Object.keys(JANEIRO_PARA_EXAME).find((k) => JANEIRO_PARA_EXAME[k][0] === id && JANEIRO_PARA_EXAME[k][1] === ciclo);
  for (const e of EXAMES) {
    const onde = ONDE_RESULTADO[e.id];
    if (!onde) faltas.push(`${e.id}: falta o endereço do resultado em data/ondeResultado.ts`);
    else if (!e.eventos.some((x) => x.tipo === "resultado") && !onde.semDia) faltas.push(`${e.id}: sem data de resultado e sem "semDia"`);
    for (const j of e.janelas ?? []) {
      const chave = doCiclo(e.id, j.ciclo);
      if (!fechou(j) && !(chave && RESULTADOS_2027[chave])) faltas.push(`${e.id} (${j.ciclo}): inscrição aberta ou por abrir, sem resultado em RESULTADOS_2027`);
    }
  }
  for (const [k, r] of Object.entries(RESULTADOS_2027)) if (!r.lista.length && !r.semDia) faltas.push(`${k}: sem data e sem "semDia"`);
  for (const p of FORA_DO_SISU) for (const c of [p.ciclo, p.depois?.ciclo]) if (c && !doCiclo(p.exame, c)) faltas.push(`${p.exame} (${c}): sem chave em JANEIRO_PARA_EXAME`);
  if (faltas.length) throw new Error(`Resultado incompleto:\n${faltas.join("\n")}`);
}
