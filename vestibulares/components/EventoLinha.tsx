"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { alvoDoEvento } from "@/lib/alvo";
import type { EventoComExame } from "@/lib/dominio";
import { TIPOS_EVENTO } from "@/lib/dominio";
import { useEstado } from "@/lib/store";
import { DIAS, MESES, dataCurta, parseISO, relativo } from "@/lib/format";
import { DetalheExame } from "./DetalheExame";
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

/** Uma data. Ao tocar, a ficha do vestibular abre ali mesmo; tarefas e resultados sem vestibular levam à página. */
export function EventoLinha({ ev, compacto, href }: { ev: EventoComExame; compacto?: boolean; href?: string }) {
  const estado = useEstado();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const antes = useRef(false);
  useEffect(() => {
    if (antes.current !== aberto) botao.current?.focus({ preventScroll: true });
    antes.current = aberto;
  }, [aberto]);
  const tipo = TIPOS_EVENTO[ev.tipo];
  const alvo = estado && !href ? alvoDoEvento(estado, ev.exameId) : undefined;
  const classe = cx("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent", compacto && "py-1.5");

  if (alvo && estado && aberto) {
    return (
      <div className="mx-2 my-2 rounded-2xl border border-accent/60 bg-surface p-4">
        <DetalheExame estado={estado} {...alvo} nome={ev.exameNome} destaque={<>{ev.titulo} · {dataCurta(ev.data)}{ev.hora ? `, ${ev.hora}` : ""}</>} fechar={botao} onFechar={() => setAberto(false)} />
      </div>
    );
  }
  const linha = (
    <>
      <DataBloco iso={ev.data} cor={ev.cor} />
      <span className="min-w-0 flex-1">
        <span className={cx("block text-[14px] font-semibold text-ink", compacto ? "leading-snug" : "truncate")}>{ev.exameNome}</span>
        <span className={cx("block text-[13px] text-ink-2", compacto ? "leading-snug" : "truncate")}>
          {ev.titulo}
          {ev.hora && <span className="tnum text-ink-3"> · {ev.hora}</span>}
        </span>
        {compacto && <Badge tom={tipo.tom} className="mt-1">{tipo.rotulo}</Badge>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {!compacto && <Badge tom={tipo.tom}>{tipo.rotulo}</Badge>}
        <span className="tnum text-[12px] text-ink-3">
          {relativo(ev.data)}
          {!ev.confirmada && " · estimada"}
        </span>
      </span>
    </>
  );
  return alvo
    ? <button ref={botao} type="button" aria-expanded={false} onClick={() => setAberto(true)} className={classe}>{linha}</button>
    : <Link href={href ?? ev.url ?? `/vestibulares/?id=${encodeURIComponent(ev.exameId)}`} className={classe}>{linha}</Link>;
}
