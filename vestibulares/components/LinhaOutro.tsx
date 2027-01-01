"use client";

import { numero } from "@/lib/format";
import { FONTES, type LinhaOutro } from "@/lib/outros";
import { chance } from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import { IconStar } from "./icons";
import { Onde } from "./Onde";
import { Pesos } from "./Pesos";
import { EtiquetaRuf } from "./TagRuf";
import { avisar } from "./Toasts";
import { Badge, cx } from "./ui";

export const sinal = (v: number) => `${v >= 0 ? "+" : ""}${numero(v, 1)}`;

export function alternarSalvo(id: string) {
  let tinha = false;
  atualizar((s) => {
    tinha = s.sisu.favoritos.includes(id);
    s.sisu.favoritos = tinha ? s.sisu.favoritos.filter((x) => x !== id) : [...s.sisu.favoritos, id];
  });
  avisar(tinha ? "Removido da sua lista" : "Salvo na sua lista", tinha ? "info" : "estrela");
}

export function useSalvos(): string[] {
  return useEstado()?.sisu.favoritos ?? [];
}

/** Uma oferta na lista, no mesmo desenho das notas de corte do modo verde. Tocar abre os detalhes. */
export function LinhaItem({ l, titulo, onAbrir }: { l: LinhaOutro; /** O que vem em destaque. */ titulo: "curso" | "fac" | "ambos"; onAbrir: (l: LinhaOutro) => void }) {
  const salvo = useSalvos().includes(l.id);
  const num = "tnum text-[14px] font-semibold text-ink";
  return (
    <div className="flex items-stretch gap-1 transition hover:bg-surface-2/60">
      <button type="button" onClick={() => alternarSalvo(l.id)} aria-label={salvo ? "Remover da minha lista" : "Adicionar à minha lista"} aria-pressed={salvo} className={cx("px-3 transition", salvo ? "text-warn" : "text-ink-3 hover:text-warn")}>
        <IconStar size={17} filled={salvo} />
      </button>
      <button type="button" onClick={() => onAbrir(l)} className="grid min-w-0 flex-1 gap-2 py-3 pr-4 text-left md:grid-cols-[1fr_auto] md:items-center">
        <span className="block min-w-0">
          <span className="block text-[14.5px] font-semibold leading-snug text-ink">
            {titulo !== "curso" && <span className="text-accent-text">{l.ies}</span>}
            {titulo === "ambos" && " · "}
            {titulo === "fac" ? l.curso !== l.base && <span className="font-medium text-ink-2"> · {l.curso}</span> : l.curso}
          </span>
          <span className="block text-[12.5px] leading-snug text-ink-3">
            {titulo !== "curso" && !l.publica && l.iesNome !== l.ies && <>{l.iesNome} · </>}
            <Onde cidade={l.cidade} uf={l.uf} /> · {l.turno}{l.grau && ` · ${l.grau === "Tecnológico" ? "Tecnólogo" : l.grau.startsWith("Área") ? "ABI" : l.grau}`}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge tom={l.fonte === "sisu" ? "acento" : l.fonte === "usp" ? "info" : "roxo"}>{FONTES[l.fonte]}</Badge>
            {titulo !== "curso" && <EtiquetaRuf ruf={l.ruf} />}
            {l.pesos && <Pesos p={l.pesos} />}
          </span>
        </span>
        <span className="grid grid-cols-4 items-start gap-3 text-right md:w-[400px]">
          <span><span className="block whitespace-nowrap text-[11px] text-ink-3">{l.rotuloCorte}</span><span className={num}>{numero(l.corte, 1)}</span></span>
          <span><span className="block text-[11px] text-ink-3">Sua nota</span><span className={num}>{l.sua != null ? numero(l.sua, 1) : "—"}</span></span>
          <span>
            <span className="block text-[11px] text-ink-3">Margem</span>
            {l.margem != null ? <span className={cx("tnum block text-[14px] font-semibold", l.margem >= 0 ? "text-success" : "text-danger")}>{sinal(l.margem)}</span> : <span className="text-ink-3">—</span>}
            {!l.ok && <span className="block text-[10.5px] leading-tight text-danger">abaixo do mínimo</span>}
          </span>
          {l.fonte === "sisu"
            ? <span><span className="block text-[11px] text-ink-3">Cand./vaga</span><span className="tnum text-[14px] text-ink-2">{l.concorrencia != null ? numero(l.concorrencia, 1) : "—"}</span></span>
            : <span><span className="block text-[11px] text-ink-3">Chance</span><span className="block text-[13px] leading-snug text-ink-2">{l.ok ? chance(l.margem).rotulo : "—"}</span></span>}
        </span>
      </button>
    </div>
  );
}
