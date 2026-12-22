"use client";

import Link from "next/link";
import type { EventoComExame } from "@/lib/dominio";
import { TIPOS_EVENTO } from "@/lib/dominio";
import { DIAS, MESES, parseISO, relativo } from "@/lib/format";
import { Badge, cx } from "./ui";

export function DataBloco({ iso, cor }: { iso: string; cor?: string }) {
  const d = parseISO(iso);
  return (
    <div className="relative grid w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface-2 py-1.5 text-center">
      {cor && <span className="absolute inset-x-0 top-0 h-1" style={{ background: cor }} />}
      <span className="text-[10.5px] font-semibold uppercase text-ink-3">{MESES[d.getMonth()]}</span>
      <span className="font-display tnum text-[19px] font-semibold leading-none text-ink">{d.getDate()}</span>
      <span className="text-[10.5px] text-ink-3">{DIAS[d.getDay()]}</span>
    </div>
  );
}

export function EventoLinha({ ev, compacto, href }: { ev: EventoComExame; compacto?: boolean; href?: string }) {
  const tipo = TIPOS_EVENTO[ev.tipo];
  return (
    <Link
      href={href ?? ev.url ?? `/vestibulares/?id=${encodeURIComponent(ev.exameId)}`}
      className={cx("flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-surface-2", compacto && "py-1.5")}
    >
      <DataBloco iso={ev.data} cor={ev.cor} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold text-ink">{ev.exameNome}</p>
        <p className="truncate text-[13px] text-ink-2">
          {ev.titulo}
          {ev.hora && <span className="tnum text-ink-3"> · {ev.hora}</span>}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge tom={tipo.tom}>{tipo.rotulo}</Badge>
        <span className="tnum text-[12px] text-ink-3">
          {relativo(ev.data)}
          {!ev.confirmada && " · estimada"}
        </span>
      </div>
    </Link>
  );
}
