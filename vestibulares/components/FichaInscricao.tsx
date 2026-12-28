"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import type { AceitaEnem } from "@/data/fichas";
import { fichaDe, type Ficha } from "@/lib/fichas";
import { dataCurta, hojeISO } from "@/lib/format";
import type { MinhaInscricao } from "@/lib/minhasInscricoes";
import type { AppState } from "@/lib/types";
import { Bolsas } from "./Bolsas";
import { BotaoInscrito, BotaoIsencao } from "./BotaoInscrito";
import { IconExternal, IconX } from "./icons";
import { Badge, LinkButton, cx } from "./ui";
import { LinhaResultado } from "./VerResultado";

export const ENEM_2026: Record<AceitaEnem, { rotulo: string; tom: "sucesso" | "alerta" | "perigo" | "neutro" }> = {
  sim: { rotulo: "Aceita o Enem 2026", tom: "sucesso" },
  deve: { rotulo: "Deve aceitar o Enem 2026", tom: "alerta" },
  nao: { rotulo: "Não aceita o Enem 2026", tom: "perigo" },
  "sem-enem": { rotulo: "Não usa a nota do Enem", tom: "neutro" },
};

const ISENCAO = {
  sim: { rotulo: "Tem", tom: "sucesso" },
  desconto: { rotulo: "Só desconto", tom: "alerta" },
  gratis: { rotulo: "Já é grátis", tom: "sucesso" },
  nao: { rotulo: "Não tem", tom: "perigo" },
  "sem-dado": { rotulo: "Não conferimos", tom: "neutro" },
} as const;

function Secao({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-4 border-t border-line pt-3.5">
      <h3 className="flex flex-wrap items-center gap-1.5 text-[14px] font-semibold text-ink">{titulo}</h3>
      <div className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

function Isencao({ i }: { i: NonNullable<Ficha["isencao"]> }) {
  const s = ISENCAO[i.tem];
  if (i.aprovada) return <Secao titulo={<>Isenção da taxa <Badge tom="sucesso">Aprovada</Badge></>}><p>Você não paga a taxa desta inscrição.</p></Secao>;
  return (
    <Secao titulo={<>Isenção da taxa <Badge tom={i.encerrada ? "neutro" : s.tom}>{i.encerrada && i.tem !== "sem-dado" ? "Prazo encerrado" : s.rotulo}</Badge></>}>
      {i.paraVoce && !i.encerrada && <p className="font-medium text-ink">{i.paraVoce}</p>}
      <p>{i.quem}</p>
      {!i.encerrada && i.passos && i.tem !== "gratis" && <ol className="mt-1.5 list-decimal space-y-1 pl-5">{i.passos.map((p) => <li key={p} className="[overflow-wrap:anywhere]">{p}</li>)}</ol>}
      {!i.encerrada && i.prazo && <p className="mt-1.5">{i.prazo}</p>}
      {!i.encerrada && i.link && i.tem !== "nao" && (
        <a href={i.link.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 text-[13px] font-semibold text-accent-text underline underline-offset-2">{i.link.nome} <IconExternal size={13} /></a>
      )}
    </Secao>
  );
}

/** Tudo sobre uma inscrição, aberto no lugar da linha: Enem 2026, taxa, isenção, datas, regra e links. */
export function FichaInscricao({ x, estado, fechar, onFechar }: {
  x: MinhaInscricao;
  estado: AppState;
  fechar?: RefObject<HTMLButtonElement | null>;
  onFechar: () => void;
}) {
  const f = fichaDe(estado, x);
  const hoje = hojeISO();
  const proxima = f.datas.find((d) => d.data >= hoje);
  return (
    <div className="expande" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onFechar(); } }}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display min-w-0 text-[21px] font-bold leading-tight tracking-[-0.02em] text-ink [overflow-wrap:anywhere]">{x.nome}</h2>
          <button ref={fechar} type="button" aria-expanded aria-label={`Fechar ${x.nome}`} onClick={onFechar} className="-mr-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full text-ink-2 transition hover:bg-surface-2 active:scale-95 focus-visible:outline-2 focus-visible:outline-accent">
            <IconX size={18} />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {f.enem && x.exameId !== "enem" && <Badge tom={ENEM_2026[f.enem.aceita].tom}>{ENEM_2026[f.enem.aceita].rotulo}</Badge>}
          {f.situacao && <Badge>{f.situacao}</Badge>}
        </div>
        <BotaoInscrito exameId={x.exameId} ciclo={x.ciclo} nome={x.nome} className="mt-3" />
        {f.pedeIsencao && <BotaoIsencao exameId={x.exameId} ciclo={x.ciclo} nome={x.nome} className="mr-2 mt-2" />}

        {f.media && (
          <div className="mt-4 rounded-2xl bg-surface-2 px-4 py-3.5">
            <p className="text-[13px] text-ink-2">Sua média neste curso</p>
            {f.media.valor != null && <p className="font-display tnum mt-0.5 text-[30px] font-bold leading-tight text-ink">{f.media.valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</p>}
            <p className={cx("mt-0.5 text-[13px] font-medium", f.media.abaixo ? "text-danger" : f.media.valor == null ? "text-ink-2" : "text-accent-text")}>{f.media.texto}</p>
            {f.media.valor == null
              ? <Link href="/sisu" className="mt-1 inline-flex min-h-9 items-center text-[13px] font-semibold text-accent-text underline underline-offset-2">Colocar notas</Link>
              : <p className="mt-1 text-[12.5px] text-ink-3">Com os pesos do curso e as notas que você colocou no site.</p>}
          </div>
        )}

        {f.campos.length > 0 && (
          <dl className="mt-3.5 space-y-2.5 text-[13.5px] leading-relaxed">
            {f.campos.map(([r, v]) => (
              <div key={r} className="[overflow-wrap:anywhere] sm:grid sm:grid-cols-[150px_1fr] sm:gap-3">
                <dt className="text-[12.5px] text-ink-3 sm:pt-px">{r}</dt>
                <dd className="tnum font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        {f.isencao && <Isencao i={f.isencao} />}

        {f.datas.length > 0 && (
          <Secao titulo="Todas as datas">
            <ul className="space-y-1.5">
              {f.datas.map((d, i) => {
                const passou = d.data < hoje;
                return (
                  <li key={`${d.data}${i}`} className={cx("grid grid-cols-[92px_1fr] gap-2", passou && "text-ink-3", d === proxima && "font-semibold text-ink")}>
                    <span className="tnum whitespace-nowrap">{d.estimada && "~"}{dataCurta(d.data)}{d.data.startsWith("2027") ? "" : ` ${d.data.slice(0, 4)}`}</span>
                    <span className="min-w-0">{d.titulo}{passou && <span className="sr-only"> (já passou)</span>}</span>
                  </li>
                );
              })}
            </ul>
            {f.datas.some((d) => d.estimada) && <p className="mt-2 text-[12.5px] text-ink-3">“~” é data estimada. Os horários são de Manaus.</p>}
          </Secao>
        )}

        {x.onde && <LinhaResultado quando={x.data ? x.quando : x.titulo} onde={x.onde} nome={x.nome} className="mt-4" />}

        {f.saber.length > 0 && (
          <Secao titulo="Bom saber">
            {f.saber.length === 1 ? <p>{f.saber[0]}</p> : <ul className="list-disc space-y-1 pl-4">{f.saber.map((t) => <li key={t}>{t}</li>)}</ul>}
          </Secao>
        )}
        {f.bolsa && <Secao titulo="Bolsa"><Bolsas id={f.bolsa} estado={estado} /></Secao>}

        <div className="mt-4 flex flex-wrap gap-2">
          {f.acompanhar && <LinkButton href={f.acompanhar} variante="primario">Acompanhar inscrição</LinkButton>}
          {f.inscricao && <LinkButton href={f.inscricao.url} variante={f.inscricao.rotulo === "Fazer a inscrição" ? "primario" : undefined}>{f.inscricao.rotulo}</LinkButton>}
        </div>
      </div>
    </div>
  );
}
