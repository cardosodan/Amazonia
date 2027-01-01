import Link from "next/link";
import { numero } from "@/lib/format";
import { type CursoOficial, atendeMinimos, corteAC, notaPonderada } from "@/lib/sisu";
import { ehExtra } from "@/lib/planoExtra";
import type { NotasEnem } from "@/lib/types";
import { Pesos } from "./Pesos";

/** Resumo do curso dentro do Plano Sisu: pesos, vagas e os últimos cortes. O resto fica no simulador. */
export function CursoNoPlano({ c, notas }: { c?: CursoOficial; notas: NotasEnem }) {
  if (!c) return null;
  const sua = notaPonderada(notas, c.pesos);
  const sua26 = c.p26 ? notaPonderada(notas, c.p26) : null;
  const cortes = Object.keys(c.h).map(Number).sort((a, b) => b - a).filter((a) => corteAC(c, a) != null).slice(0, 4);
  const ampla = c.v27?.[3] ?? c.h["2026"]?.[2];
  const { faltas } = atendeMinimos(notas, c);
  return (
    <div className="space-y-3 text-[13px] text-ink-2">
      <p>{c.iesNome} · {c.campus}, {c.cidade} – {c.uf}</p>
      <Pesos p={c.pesos} rotulo={`Pesos ${c.pesosAno}`} />
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:grid-cols-3">
        <div><dt className="text-[12px] text-ink-3">Sua nota com os pesos {c.p26 ? "de 2027" : ""}</dt><dd className="tnum font-semibold text-ink">{sua != null ? numero(sua, 1) : "—"}</dd></div>
        {ampla != null && <div><dt className="text-[12px] text-ink-3">Vagas de ampla {c.v27?.[3] != null ? 2027 : 2026}</dt><dd className="tnum font-semibold text-ink">{ampla}</dd></div>}
        {cortes.map((a) => <div key={a}><dt className="text-[12px] text-ink-3">Corte {a}</dt><dd className="tnum font-semibold text-ink">{numero(corteAC(c, a), 1)}</dd></div>)}
      </dl>
      {c.p26 && <p className="text-[12.5px]">Os pesos mudaram de 2026 para 2027. A folga compara o corte com a sua nota nos pesos de 2026{sua26 != null ? ` (${numero(sua26, 1)})` : ""}, porque foi assim que ele foi calculado.</p>}
      {faltas.length > 0 && <p className="text-danger">Abaixo do mínimo: {faltas.join(", ")}</p>}
      <Link href={`${ehExtra(c.id) ? "/outros-cursos/notas-de-corte/" : "/sisu/"}?q=${encodeURIComponent(`${c.ies} ${c.curso}`)}`} className="inline-flex min-h-8 items-center font-medium text-accent-text underline underline-offset-2">Ver tudo no simulador</Link>
    </div>
  );
}
