import { IconExternal } from "./icons";
import { cx, linkSeguro } from "./ui";
import type { OndeResultado } from "@/lib/types";

/** Botão que abre a página onde o resultado é publicado. */
export function VerResultado({ onde, nome, escuro, className }: { onde: OndeResultado; nome: string; escuro?: boolean; className?: string }) {
  return (
    <a
      href={linkSeguro(onde.url)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Onde ver o resultado: ${nome}`}
      className={cx("inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-accent", escuro ? "border-white/25 hover:bg-white/[0.08]" : "border-line-strong text-ink hover:bg-surface-2", className)}
    >
      Página do resultado <IconExternal size={13} />
    </a>
  );
}

/** Quando sai, como sai e o botão, para as fichas. */
export function LinhaResultado({ quando, onde, nome, escuro, className }: { quando: string; onde: OndeResultado; nome: string; escuro?: boolean; className?: string }) {
  return (
    <div className={cx("flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl px-3.5 py-3 text-[13px] leading-relaxed", escuro ? "bg-white/[0.08]" : "border border-line bg-surface", className)}>
      <p className="min-w-0 flex-1 basis-48">
        <b className="font-semibold">Resultado{quando && ": "}</b>{quando && <span className="font-semibold">{quando.charAt(0).toLowerCase() + quando.slice(1)}</span>}
        <span className={cx("block text-[12.5px]", escuro ? "text-inv-ink-2" : "text-ink-3")}>{onde.como}.</span>
      </p>
      <VerResultado onde={onde} nome={nome} escuro={escuro} />
    </div>
  );
}
