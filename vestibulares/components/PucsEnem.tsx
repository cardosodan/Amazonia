import Link from "next/link";
import { PUCS_ENEM_2026 } from "@/data/pucs";
import { IconChevronRight, IconExternal } from "./icons";
import { Badge } from "./ui";

const ISENCAO = {
  gratis: { rotulo: "Grátis para todos", tom: "sucesso" },
  nao: { rotulo: "Sem isenção", tom: "neutro" },
  "sem-dado": { rotulo: "Isenção: não achamos", tom: "alerta" },
} as const;

/** Resumo de todas as PUCs: quando aceitam o Enem 2026, taxa, isenção e resultado. */
export function PucsEnem({ aberto }: { aberto: boolean }) {
  return (
    <details key={String(aberto)} open={aberto} className="group mb-5 rounded-[22px] border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-[22px] p-4 focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[15.5px] font-semibold text-ink">PUCs com o Enem 2026</span>
          <span className="block text-[13px] text-ink-3">Quando cada uma aceita, quanto custa e se tem isenção</span>
        </span>
        <IconChevronRight size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-90" />
      </summary>
      <ul className="divide-y divide-line border-t border-line px-4">
        {PUCS_ENEM_2026.map((p) => (
          <li key={p.nome} className="py-3.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link href={`/inscricoes/?q=puc&f=${p.id}`} scroll={false} className="text-[15px] font-semibold text-ink underline-offset-2 hover:underline">{p.nome}</Link>
              <span className="text-[13px] text-ink-3">{p.cidade}</span>
              <Badge tom={ISENCAO[p.isencao].tom}>{ISENCAO[p.isencao].rotulo}</Badge>
              {p.estimada && <Badge tom="alerta">Data estimada</Badge>}
            </div>
            <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-[13.5px] sm:grid-cols-3">
              {([["Com o Enem 2026", p.quando], ["Taxa", p.taxa], ["Resultado", p.resultado]] as const).map(([r, v]) => (
                <div key={r} className="flex gap-1.5 sm:block">
                  <dt className="shrink-0 text-ink-3 max-sm:after:content-[':']">{r}</dt>
                  <dd className="font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{p.obs}</p>
            <a href={p.link.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1.5 text-[13.5px] font-semibold text-accent-text hover:underline">
              <IconExternal size={14} /> {p.link.rotulo}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
