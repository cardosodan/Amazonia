import type { Exame } from "@/lib/types";
import { cx } from "./ui";

/** O que conferir antes de pagar a taxa. Some quando não há nada cadastrado. */
export function AntesDePagar({ exame, escuro, className }: { exame?: Exame; escuro?: boolean; className?: string }) {
  if (!exame?.antesDePagar?.length) return null;
  return (
    <div className={cx("rounded-xl px-3.5 py-3 text-[13px] leading-relaxed", escuro ? "bg-white/[0.08] text-inv-ink" : "bg-warn-soft text-warn", className)}>
      <p className="font-semibold">Antes de pagar</p>
      <ul className="mt-1 list-disc space-y-1 pl-4">
        {exame.antesDePagar.map((x) => <li key={x} className="[overflow-wrap:anywhere]">{x}</li>)}
      </ul>
    </div>
  );
}
