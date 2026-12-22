import { AREAS_NOTAS } from "@/lib/sisu";
import { cx } from "./ui";

/** Peso de cada prova, na ordem LC, CH, CN, MT, redação. O maior fica em destaque. */
export function Pesos({ p, rotulo, className }: { p: readonly number[]; /** Texto antes dos pesos, ex.: "Pesos 2027". */ rotulo?: string; className?: string }) {
  const max = Math.max(...p);
  const iguais = p.every((x) => x === max);
  return (
    <span className={cx("inline-flex flex-wrap items-center gap-1 font-normal", className)}>
      {rotulo && <span className="mr-0.5 text-[11.5px] text-ink-3">{rotulo}</span>}
      {AREAS_NOTAS.map((a, i) => {
        const peso = p[i].toLocaleString("pt-BR", { maximumFractionDigits: 2 });
        return (
          <span key={a.chave} title={`${a.rotulo}: peso ${peso}`} className={cx("tnum whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px]", p[i] === max && !iguais ? "bg-accent-soft font-semibold text-accent-text" : "bg-surface-2 text-ink-3")}>
            {a.curto} {peso}
          </span>
        );
      })}
    </span>
  );
}
