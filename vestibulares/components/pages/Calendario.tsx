"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useFiltro, useFiltroLista } from "@/lib/filtroUrl";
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
  const [visao, setVisao] = useFiltro<Visao>("visao", "mes", ["mes", "agenda"]);
  const [mesUrl, setMesUrl] = useFiltro<string>("mes", "");
  const deHoje = new Date();
  const cursor = /^20\d\d-(0[1-9]|1[0-2])$/.test(mesUrl)
    ? { ano: Number(mesUrl.slice(0, 4)), mes: Number(mesUrl.slice(5)) - 1 }
    : { ano: deHoje.getFullYear(), mes: deHoje.getMonth() };
  const [ocultos, setOcultos] = useState<string[]>([]);
  const [tipos, setTipos] = useFiltroLista<TipoEvento>("tipo");
  const [diaSel, setDiaSel] = useState<string | null>(null);
  const detalhe = useRef<HTMLDivElement>(null);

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

  const irParaMes = (d: Date) => {
    const chave = toISO(d).slice(0, 7);
    setMesUrl(chave === hoje.slice(0, 7) ? "" : chave);
  };
  const mover = (delta: number) => irParaMes(new Date(cursor.ano, cursor.mes + delta, 1));

  const agendaPorMes = new Map<string, EventoComExame[]>();
  for (const e of filtrados.filter((x) => !jaFoi(x))) {
    const k = e.data.slice(0, 7);
    agendaPorMes.set(k, [...(agendaPorMes.get(k) ?? []), e]);
  }

  /** Abre o dia. Se a lista dele ficou fora da tela (celular), rola até ela. */
  const tocarDia = (iso: string) => {
    setDiaSel(diaSel === iso ? null : iso);
    if (diaSel === iso) return;
    requestAnimationFrame(() => {
      const el = detalhe.current;
      if (!el || el.getBoundingClientRect().top < window.innerHeight - 200) return;
      el.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };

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
  const irPara = (iso: string) => { irParaMes(parseISO(iso)); setDiaSel(iso); };

  return (
    <>
      <PageHeader
        kicker="Planejar"
        titulo="Calendário"
        sub="Todas as datas dos vestibulares que você acompanha. Datas tracejadas ainda são estimadas."
        acao={
          <Button className="whitespace-nowrap" onClick={() => baixarArquivo("vestibulares-rumo-2027.ics", gerarICS(filtrados), "text/calendar;charset=utf-8")}>
            <IconDownload size={16} /> Exportar para Google Agenda (.ics)
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented<Visao> valor={visao} onChange={setVisao} opcoes={[{ valor: "mes", rotulo: "Mês" }, { valor: "agenda", rotulo: "Agenda" }]} />
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((t) => (
            <Chip key={t} ativo={tipos.includes(t)} onClick={() => setTipos(tipos.includes(t) ? tipos.filter((y) => y !== t) : [...tipos, t])}>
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
                <Button tamanho="sm" variante="fantasma" onClick={() => irParaMes(new Date())}>Hoje</Button>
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
                    onClick={() => tocarDia(iso)}
                    className={cx(
                      "flex min-h-14 min-w-0 flex-col items-center border-b border-r border-line p-1 transition sm:min-h-[92px] sm:items-stretch sm:p-1.5 sm:text-left hover:bg-surface-2 [&:nth-child(7n)]:border-r-0",
                      !doMes && "bg-surface-2/50",
                      sel && "bg-accent-soft",
                    )}
                    aria-pressed={sel}
                    aria-label={`${d.getDate()} de ${MESES_LONGOS[d.getMonth()]}: ${evs.length === 0 ? "nenhuma data" : evs.length === 1 ? "1 data" : `${evs.length} datas`}`}
                  >
                    <span
                      className={cx(
                        "tnum grid size-6 shrink-0 place-items-center rounded-full text-[12.5px]",
                        iso === hoje ? "bg-accent font-semibold text-accent-ink" : doMes ? "text-ink" : "text-ink-3",
                      )}
                    >
                      {d.getDate()}
                    </span>
                    {/* no celular não cabe o nome: um ponto por data, e a lista aparece embaixo ao tocar */}
                    {evs.length > 0 && (
                      <span className="mt-1 flex items-center justify-center gap-[3px] sm:hidden">
                        {evs.slice(0, 3).map((e) => <span key={e.id} className="size-1.5 rounded-full" style={{ background: `color-mix(in srgb, ${e.cor} 72%, var(--ink))` }} />)}
                        {evs.length > 3 && <span className="text-[10.5px] font-semibold leading-none text-ink-2">+{evs.length - 3}</span>}
                      </span>
                    )}
                    <div className="mt-0.5 space-y-0.5 max-sm:hidden">
                      {evs.slice(0, 3).map((e) => (
                        <div
                          key={e.id}
                          className={cx("truncate rounded px-1 py-px text-[11px] font-medium leading-tight", !e.confirmada && "border border-dashed")}
                          style={{ background: `color-mix(in srgb, ${e.cor} 16%, transparent)`, color: `color-mix(in srgb, ${e.cor} 45%, var(--ink))`, borderColor: e.cor }}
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
            <div ref={detalhe} />
            {diaSel ? (
              <>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15px] font-semibold first-letter:uppercase">
                    {parseISO(diaSel).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
                  </h3>
                  <button type="button" onClick={() => setDiaSel(null)} className="toque shrink-0 text-[12.5px] font-medium text-accent-text hover:underline">Ver o mês</button>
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
