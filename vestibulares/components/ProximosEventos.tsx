"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIAS_EVENTO, categoriaDe, compromissos, ehUrgente, type Compromisso } from "@/lib/avisos";
import { dataCurta, diasAte } from "@/lib/format";
import type { AppState } from "@/lib/types";
import { BotaoInscrito } from "./BotaoInscrito";
import { ItemExpansivel } from "./ItemExpansivel";
import { IconAlert } from "./icons";
import { Badge, Card, CardHeader, Segmented, Vazio, cx } from "./ui";

type Visao = "categorias" | "ordem";

function quando(iso: string) {
  const n = diasAte(iso);
  return n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`;
}

function Linha({ c, compacta }: { c: Compromisso; compacta?: boolean }) {
  const n = diasAte(c.data);
  const [d, m] = dataCurta(c.data).split(" ");
  return (
    <ItemExpansivel alvo={c.alvo} href={c.url} nome={c.titulo} destaque={<>{c.titulo} · {dataCurta(c.data)}</>} titulo={c.titulo} className="flex items-center gap-3 py-2" classeBotao={cx("block font-medium", compacta ? "line-clamp-2 text-[13.5px]" : "w-full truncate text-[14px]")}>
      {(clicavel) => <>
      <div className={cx("tnum w-12 shrink-0 rounded-xl py-1 text-center", n <= 7 ? "bg-danger-soft text-danger" : n <= 30 ? "bg-warn-soft text-warn" : "bg-surface-2 text-ink-2")}>
        <p className="text-[14px] font-bold leading-tight">{d}</p>
        <p className="text-[10.5px] uppercase leading-tight">{m}</p>
      </div>
      <div className="min-w-0 flex-1">
        {clicavel}
        <p className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-3">
          {quando(c.data)}
          {!c.confirmada && <Badge tom="alerta" className="!text-[11px]">estimada</Badge>}
        </p>
      </div>
      <JaFiz c={c} />
      </>}
    </ItemExpansivel>
  );
}

/** Botão de marcar a inscrição, só nas que já estão abertas. */
function JaFiz({ c, escuro }: { c: Compromisso; escuro?: boolean }) {
  const m = c.marco;
  if (!m?.alvo || m.papel !== "fecha" || !m.par || diasAte(m.par) > 0) return null;
  return <BotaoInscrito {...m.alvo} nome={m.quem} curto escuro={escuro} />;
}

/** Painel: os próximos eventos de tudo que você acompanha, por categoria ou em ordem. */
export function ProximosEventos({ estado }: { estado: AppState }) {
  const [visao, setVisao] = useState<Visao>("categorias");
  /** Categorias com a lista inteira aberta. */
  const [inteiros, setInteiros] = useState<string[]>([]);
  const todos = compromissos(estado).filter((c) => !c.marco?.feito);
  const urgentes = todos.filter((c) => ehUrgente(c)).slice(0, 4);
  const grupos = CATEGORIAS_EVENTO.map((g) => ({ ...g, itens: todos.filter((c) => categoriaDe(c) === g.id) })).filter((g) => g.itens.length);

  return (
    <Card className="mt-4">
      <CardHeader
        titulo="Próximos eventos"
        sub={`${todos.length} datas de tudo que você acompanha: vestibulares e tarefas.`}
        acao={
          <div className="flex flex-wrap items-center gap-2">
            <Segmented<Visao> valor={visao} onChange={setVisao} opcoes={[{ valor: "categorias", rotulo: "Por categoria" }, { valor: "ordem", rotulo: "Em ordem" }]} />
            <Link href="/avisos" className="toque text-[13px] font-medium text-accent-text hover:underline">Receber avisos</Link>
          </div>
        }
      />

      {todos.length === 0 ? (
        <Vazio titulo="Nada por aqui" texto="Acompanhe vestibulares para preencher seus próximos eventos." />
      ) : visao === "ordem" ? (
        <ul className="divide-y divide-line">{todos.slice(0, 14).map((c) => <Linha key={c.id} c={c} />)}</ul>
      ) : (
        <>
          {urgentes.length > 0 && (
            <div className="mb-4 rounded-2xl bg-inv p-4 text-inv-ink">
              <p className="mb-1 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-accent"><IconAlert size={14} /> Atenção agora</p>
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {urgentes.map((c) => (
                  <ItemExpansivel key={c.id} alvo={c.alvo} href={c.url} nome={c.titulo} destaque={<>{c.titulo} · {dataCurta(c.data)}</>} titulo={c.titulo} escuro className="flex items-center justify-between gap-3 border-b border-white/10 py-2 last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0" classeBotao="line-clamp-2 text-[14px] font-medium">
                    {(clicavel) => <>
                    <span className="min-w-0">
                      {clicavel}
                      <span className="tnum block text-[12.5px] text-inv-ink-2">{dataCurta(c.data)} · {quando(c.data)}</span>
                    </span>
                    <JaFiz c={c} escuro />
                    </>}
                  </ItemExpansivel>
                ))}
              </ul>
            </div>
          )}
          {/* 4 categorias ficam 2×2 (3 colunas deixariam um buraco) */}
          <div className={cx("cascata grid gap-3 md:grid-cols-2", grupos.length === 4 ? "2xl:grid-cols-4" : "xl:grid-cols-3")}>
            {grupos.map((g) => (
              <section key={g.id} className="rounded-2xl border border-line bg-surface-2/50 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15.5px] font-bold">{g.rotulo}</h3>
                  <span className="tnum text-[12px] text-ink-3">{g.itens.length}</span>
                </div>
                <p className="text-[12px] text-ink-3">{g.sub}</p>
                <ul className="mt-1 divide-y divide-line">{g.itens.slice(0, inteiros.includes(g.id) ? undefined : 4).map((c) => <Linha key={c.id} c={c} compacta />)}</ul>
                {g.itens.length > 4 && (
                  <button type="button" aria-expanded={inteiros.includes(g.id)} onClick={() => setInteiros((x) => (x.includes(g.id) ? x.filter((y) => y !== g.id) : [...x, g.id]))} className="mt-1 min-h-9 text-[12.5px] font-semibold text-accent-text">
                    {inteiros.includes(g.id) ? "Mostrar menos" : `Mostrar mais ${g.itens.length - 4}`}
                  </button>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
