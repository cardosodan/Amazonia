import type { Exame } from "@/lib/types";
import { cx, linkSeguro } from "./ui";

/** Como preencher a inscrição, passo por passo. Some quando não há nada cadastrado. */
export function PassoAPasso({ exame, escuro, className }: { exame?: Exame; escuro?: boolean; className?: string }) {
  if (!exame?.passoAPasso?.length) return null;
  return (
    <div className={cx("rounded-xl px-3.5 py-3 text-[13.5px] leading-relaxed", escuro ? "bg-white/[0.08] text-inv-ink" : "border border-line bg-surface text-ink-2", className)}>
      <p className={cx("font-semibold", !escuro && "text-ink")}>Passo a passo da inscrição</p>
      <ol className="mt-1.5 list-decimal space-y-1.5 pl-5">
        {exame.passoAPasso.map((p) => (
          <li key={p.texto} className="[overflow-wrap:anywhere]">
            {p.texto}
            {p.link && <> <a href={linkSeguro(p.link.url)} target="_blank" rel="noopener noreferrer" className={cx("font-medium underline underline-offset-2", !escuro && "text-accent-text")}>{p.link.nome}</a>.</>}
          </li>
        ))}
      </ol>
    </div>
  );
}
