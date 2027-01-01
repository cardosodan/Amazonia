import type { Instituicao } from "@/data/instituicoes";
import { RUF_PARTICULARES, rufDe } from "@/data/ruf";
import { cx } from "./ui";

interface Tag { top: boolean; texto: string; dica: string }

const FORA: Tag = { top: false, texto: "Fora do top 50", dica: "Não está entre as 50 universidades públicas mais bem colocadas no RUF 2025" };

/** Públicas que não são universidades e, por isso, não entram no ranking. */
const PUBLICAS_SEM_RUF = ["fatec", "impatech", "ilum"];

/** Situação de uma faculdade no RUF 2025 (null para as do exterior). */
function tagDe(i: Instituicao): Tag | null {
  if (i.tipo === "internacional") return null;
  const p = rufDe(i.id);
  if (p) return { top: true, texto: `RUF #${p.publica}`, dica: `RUF 2025: ${p.publica}ª entre as públicas, ${p.geral}ª no geral` };
  if (i.tipo !== "privada" && !PUBLICAS_SEM_RUF.includes(i.id)) return FORA;
  const g = RUF_PARTICULARES[i.sigla];
  if (!g) return { top: false, texto: "Não entra no RUF", dica: "O RUF só avalia universidades" };
  return g <= 50 ? { top: true, texto: `RUF #${g} geral`, dica: `RUF 2025: ${g}ª entre todas as universidades` } : { top: false, texto: "Fora do top 50", dica: `RUF 2025: ${g}ª entre todas as universidades` };
}

function Etiqueta({ t, className }: { t: Tag; className?: string }) {
  return (
    <span title={t.dica} className={cx("tnum inline-block whitespace-nowrap rounded-full px-2 py-px text-[11px] font-semibold", t.top ? "bg-inv text-inv-ink" : "border border-line-strong text-ink-3", className)}>
      {t.texto}
    </span>
  );
}

/** Etiqueta do RUF 2025 de uma faculdade: aparece sempre, esteja ou não no top 50. */
export function TagRuf({ inst, className }: { inst: Instituicao; className?: string }) {
  const t = tagDe(inst);
  return t && <Etiqueta t={t} className={className} />;
}

/** A mesma etiqueta com o texto pronto (modo azul); nada quando não temos a posição. */
export function EtiquetaRuf({ ruf }: { ruf: { top: boolean; texto: string } | null }) {
  return ruf && <Etiqueta t={{ ...ruf, dica: ruf.top ? "Posição no RUF 2025" : ruf.texto.startsWith("Não") ? "O RUF só avalia universidades" : FORA.dica }} />;
}

/** A mesma etiqueta para as públicas do Sisu, a partir da posição entre as públicas. */
export function TagRufPublica({ posicao }: { posicao: number | undefined }) {
  return <Etiqueta t={posicao ? { top: true, texto: `RUF #${posicao}`, dica: "Posição entre as universidades públicas no RUF 2025" } : FORA} />;
}
