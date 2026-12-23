"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useEstado } from "@/lib/store";
import { TIPOS_EVENTO, eventosComJaneiro, exameDe, type EventoComExame } from "@/lib/dominio";
import { MESES_LONGOS, fechou, hojeISO, parseISO, toISO } from "@/lib/format";
import { baixarArquivo, gerarICS } from "@/lib/ics";
import type { TipoEvento } from "@/lib/types";
import { EventoLinha } from "../EventoLinha";
import { IconChevronLeft, IconChevronRight, IconDownload } from "../icons";
import { Button, Card, Carregando, Chip, PageHeader, Segmented, Vazio, cx } from "../ui";

type Visao = "mes" | "agenda";
const TAREFAS = "tarefas";

export function Calendario() {
  const estado = useEstado();
  const [visao, setVisao] = useState<Visao>("mes");
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { ano: d.getFullYear(), mes: d.getMonth() };
  });
  const [ocultos, setOcultos] = useState<string[]>([]);
  const [tipos, setTipos] = useState<TipoEvento[]>([]);
  const [diaSel, setDiaSel] = useState<string | null>(null);

  const eventos = useMemo(() => {
    if (!estado) return [];
    // tarefas com data (criadas no Painel) também aparecem no calendário
    const tarefas: EventoComExame[] = estado.tarefas
      .filter((t) => t.data && !t.feito)
      .map((t) => ({ id: `tarefa-${t.id}`, tipo: "outro", titulo: t.texto, data: t.data!, confirmada: true, exameId: TAREFAS, exameNome: "Tarefa", cor: "var(--ink-2)" }));
    return [...eventosComJaneiro(estado), ...tarefas].sort((a, b) => a.data.localeCompare(b.data));
  }, [estado]);
  if (!estado) return <Carregando />;

  const filtrados = eventos.filter((e) => !ocultos.includes(e.exameId) && (tipos.length === 0 || tipos.includes(e.tipo)));
  const hoje = hojeISO();
  const jaFoi = (e: EventoComExame) => fechou({ fim: e.data, fechaEm: e.fechaEm });

  const primeiro = new Date(cursor.ano, cursor.mes, 1);
  const inicio = new Date(primeiro);
  inicio.setDate(1 - primeiro.getDay());
  const dias: string[] = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return toISO(d);
  });
  const porDia = new Map<string, EventoComExame[]>();
  for (const e of filtrados) porDia.set(e.data, [...(porDia.get(e.data) ?? []), e]);

  const mover = (delta: number) =>
    setCursor((c) => {
      const d = new Date(c.ano, c.mes + delta, 1);
      return { ano: d.getFullYear(), mes: d.getMonth() };
    });

  const agendaPorMes = new Map<string, EventoComExame[]>();
  for (const e of filtrados.filter((x) => !jaFoi(x))) {
    const k = e.data.slice(0, 7);
    agendaPorMes.set(k, [...(agendaPorMes.get(k) ?? []), e]);
  }

  const eventosDia = diaSel ? porDia.get(diaSel) ?? [] : [];
  const chaveMes = `${cursor.ano}-${String(cursor.mes + 1).padStart(2, "0")}`;
  const doMesAtual = filtrados.filter((e) => e.data.startsWith(chaveMes));
  const passadas = doMesAtual.filter(jaFoi);
  const futuras = doMesAtual.filter((e) => !jaFoi(e));
  // só quem tem data no que está na tela; os escondidos ficam, para dar para mostrar de novo
  const naTela = eventos.filter((e) => ocultos.includes(e.exameId) || (visao === "mes" ? e.data.startsWith(chaveMes) : !jaFoi(e)));
  const exames = [...new Map(naTela.map((e) => [e.exameId, e])).values()];
  const linha = (e: EventoComExame) => <EventoLinha key={e.id} ev={e} compacto href={e.exameId === TAREFAS ? "/" : undefined} />;
  const proximoDepois = filtrados.find((e) => e.data.slice(0, 7) > chaveMes && !jaFoi(e));
  const irPara = (iso: string) => { const d = parseISO(iso); setCursor({ ano: d.getFullYear(), mes: d.getMonth() }); setDiaSel(iso); };

  return (
    <>
      <PageHeader
        kicker="Planejar"
        titulo="Calendário"
        sub="Todas as datas dos vestibulares que você acompanha. Datas tracejadas ainda são estimadas."
        acao={
          <Button onClick={() => baixarArquivo("vestibulares-rumo-2027.ics", gerarICS(filtrados), "text/calendar;charset=utf-8")}>
            <IconDownload size={16} /> Exportar para Google Agenda (.ics)
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented<Visao> valor={visao} onChange={setVisao} opcoes={[{ valor: "mes", rotulo: "Mês" }, { valor: "agenda", rotulo: "Agenda" }]} />
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((t) => (
            <Chip key={t} ativo={tipos.includes(t)} onClick={() => setTipos((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>
              {TIPOS_EVENTO[t].rotulo}
            </Chip>
          ))}
        </div>
      </div>

      {visao === "mes" ? (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Card padded={false} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-display text-[18px] font-semibold capitalize">{MESES_LONGOS[cursor.mes]} {cursor.ano}</h2>
              <div className="flex gap-1">
                <Button tamanho="sm" variante="fantasma" aria-label="Mês anterior" onClick={() => mover(-1)}><IconChevronLeft /></Button>
                <Button tamanho="sm" variante="fantasma" onClick={() => { const d = new Date(); setCursor({ ano: d.getFullYear(), mes: d.getMonth() }); }}>Hoje</Button>
                <Button tamanho="sm" variante="fantasma" aria-label="Próximo mês" onClick={() => mover(1)}><IconChevronRight /></Button>
              </div>
            </div>
            <div className="grid grid-cols-7 border-b border-line bg-surface-2 text-center text-[12px] font-semibold text-ink-3">
              {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {dias.map((iso) => {
                const d = parseISO(iso);
                const doMes = d.getMonth() === cursor.mes;
                const evs = porDia.get(iso) ?? [];
                const sel = diaSel === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setDiaSel(sel ? null : iso)}
                    className={cx(
                      "min-h-[92px] border-b border-r border-line p-1.5 text-left align-top transition hover:bg-surface-2 [&:nth-child(7n)]:border-r-0",
                      !doMes && "bg-surface-2/50",
                      sel && "bg-accent-soft/60",
                    )}
                    aria-label={`${d.getDate()} de ${MESES_LONGOS[d.getMonth()]}: ${evs.length} eventos`}
                  >
                    <span
                      className={cx(
                        "tnum inline-grid size-6 place-items-center rounded-full text-[12.5px]",
                        iso === hoje ? "bg-accent font-semibold text-accent-ink" : doMes ? "text-ink" : "text-ink-3",
                      )}
                    >
                      {d.getDate()}
                    </span>
                    <div className="mt-0.5 space-y-0.5">
                      {evs.slice(0, 3).map((e) => (
                        <div
                          key={e.id}
                          className={cx("truncate rounded px-1 py-px text-[11px] font-medium leading-tight", !e.confirmada && "border border-dashed")}
                          style={{ background: `color-mix(in srgb, ${e.cor} 16%, transparent)`, color: e.cor, borderColor: e.cor }}
                          title={`${e.exameNome}: ${e.titulo}`}
                        >
                          {e.tipo === "prova" ? "● " : ""}{e.exameNome}
                        </div>
                      ))}
                      {evs.length > 3 && <div className="px-1 text-[11px] text-ink-3">+{evs.length - 3}</div>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
          <Card className="xl:self-start">
            {diaSel ? (
              <>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15px] font-semibold first-letter:uppercase">
                    {parseISO(diaSel).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                  </h3>
                  <button type="button" onClick={() => setDiaSel(null)} className="text-[12.5px] font-medium text-accent-text hover:underline">Ver o mês</button>
                </div>
                {eventosDia.length ? <div className="-mx-2">{eventosDia.map(linha)}</div> : <p className="text-[13.5px] text-ink-3">Nenhum evento neste dia.</p>}
              </>
            ) : (
              <>
                <h3 className="font-display text-[15px] font-semibold capitalize">{MESES_LONGOS[cursor.mes]} {cursor.ano}</h3>
                <p className="mb-2 text-[12.5px] text-ink-3">
                  {doMesAtual.length ? `${doMesAtual.length} ${doMesAtual.length === 1 ? "data" : "datas"} neste mês. Toque num dia para ver só ele.` : "Nenhuma data neste mês."}
                </p>
                {futuras.length > 0 && <div className="-mx-2 xl:max-h-[460px] xl:overflow-y-auto">{futuras.map(linha)}</div>}
                {passadas.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer rounded-lg py-2 text-[13px] font-medium text-accent-text">Já passaram ({passadas.length})</summary>
                    <div className="-mx-2">{passadas.map(linha)}</div>
                  </details>
                )}
                {proximoDepois && (
                  <button
                    type="button"
                    onClick={() => irPara(proximoDepois.data)}
                    className="mt-2 flex w-full items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-left text-[13.5px] transition hover:bg-surface-3"
                  >
                    <span className="min-w-0">
                      <span className="block text-[11.5px] font-semibold uppercase tracking-[0.1em] text-ink-3">Próxima data</span>
                      <span className="block truncate font-medium">{proximoDepois.exameNome}: {proximoDepois.titulo}</span>
                      <span className="block text-[12.5px] text-ink-2">{parseISO(proximoDepois.data).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}</span>
                    </span>
                    <IconChevronRight size={16} className="shrink-0 text-ink-3" />
                  </button>
                )}
                <p className="mt-3 text-[12.5px] text-ink-3">Para editar datas, abra o vestibular em <Link className="text-accent-text underline" href="/vestibulares">Vestibulares</Link>.</p>
              </>
            )}
          </Card>
        </div>
      ) : agendaPorMes.size === 0 ? (
        <Vazio titulo="Sem eventos futuros" texto="Acompanhe vestibulares ou ajuste os filtros." />
      ) : (
        <div className="space-y-4">
          {[...agendaPorMes.entries()].map(([mes, evs]) => {
            const [y, m] = mes.split("-").map(Number);
            return (
              <Card key={mes}>
                <h2 className="font-display mb-2 text-[17px] font-semibold capitalize">{MESES_LONGOS[m - 1]} {y} <span className="text-[13px] font-normal text-ink-3">· {evs.length} eventos</span></h2>
                <div className="-mx-2">{evs.map((e) => <EventoLinha key={e.id} ev={e} href={e.exameId === TAREFAS ? "/" : undefined} />)}</div>
              </Card>
            );
          })}
        </div>
      )}

      {exames.length > 0 && (
        <section className="mt-5">
          <h2 className="text-[13.5px] font-semibold text-ink">{visao === "mes" ? "Vestibulares deste mês" : "Vestibulares na agenda"}</h2>
          <p className="text-[12.5px] text-ink-3">Toque em um para esconder ou mostrar as datas dele.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {exames.map((e) => {
              const off = ocultos.includes(e.exameId);
              return (
                <button
                  key={e.exameId}
                  type="button"
                  onClick={() => setOcultos((x) => (off ? x.filter((y) => y !== e.exameId) : [...x, e.exameId]))}
                  className={cx("flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3 text-left text-[13px] transition hover:bg-surface-2", off ? "text-ink-3 line-through" : "bg-surface text-ink-2")}
                  aria-pressed={!off}
                >
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: off ? "var(--line-strong)" : e.cor }} />
                  {exameDe(estado, e.exameId)?.nome ?? e.exameNome}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
