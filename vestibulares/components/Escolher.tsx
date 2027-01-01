"use client";

import { useState } from "react";
import { normalizar } from "@/lib/format";
import { IconCheck, IconSearch } from "./icons";
import { Button, cx, Input, Painel } from "./ui";

export interface OpcaoEscolha { valor: string; rotulo: string; sub?: string; /** Quantos aparecem com essa escolha. */ n: number; passa?: number }

const POR_VEZ = 60;

/** Botão que abre uma lista com busca para marcar uma ou várias opções (faculdade, curso, cidade…). */
export function Escolher({ rotulo, todos, valores, opcoes, onChange, nomeDe = (v) => v, className }: {
  rotulo: string;
  /** Texto quando nada está marcado, ex.: "Todas". */
  todos: string;
  valores: string[];
  /** Só é chamada com a lista aberta. */
  opcoes: () => OpcaoEscolha[];
  onChange: (v: string[]) => void;
  /** Nome de um valor marcado, quando é diferente do próprio valor. */
  nomeDe?: (valor: string) => string;
  className?: string;
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setAberto(true)}
        className={cx("flex h-[52px] min-w-0 flex-col justify-center rounded-2xl border px-3.5 text-left transition hover:border-ink-3", valores.length ? "border-accent bg-accent-soft" : "border-line-strong bg-surface", className)}
      >
        <span className="text-[11px] leading-tight text-ink-3">{rotulo}</span>
        <span className={cx("w-full truncate text-[14px] leading-snug", valores.length ? "font-semibold text-accent-text" : "text-ink")}>{valores.length === 0 ? todos : valores.length === 1 ? nomeDe(valores[0]) : `${valores.length} marcadas`}</span>
      </button>
      <Painel aberto={aberto} onFechar={() => setAberto(false)} titulo={rotulo} largura="max-w-md">
        {aberto && <Lista rotulo={rotulo} valores={valores} opcoes={opcoes()} onChange={onChange} onFechar={() => setAberto(false)} />}
      </Painel>
    </>
  );
}

function Lista({ rotulo, valores, opcoes, onChange, onFechar }: { rotulo: string; valores: string[]; opcoes: OpcaoEscolha[]; onChange: (v: string[]) => void; onFechar: () => void }) {
  const [q, setQ] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const termos = normalizar(q).split(/\s+/).filter(Boolean);
  const achadas = opcoes.filter((o) => { const a = normalizar(`${o.rotulo} ${o.sub ?? ""}`); return termos.every((t) => a.includes(t)); });
  // as marcadas ficam no topo enquanto não há busca
  const lista = termos.length ? achadas : [...achadas.filter((o) => valores.includes(o.valor)), ...achadas.filter((o) => !valores.includes(o.valor))];
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky -top-5 z-10 -mx-5 -mt-5 bg-bg px-5 pb-3 pt-5">
        <div className="relative">
          <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input type="search" value={q} onChange={(e) => { setQ(e.target.value); setLimite(POR_VEZ); }} placeholder="Procurar" aria-label={`Procurar: ${rotulo}`} className="pl-9" />
        </div>
      </div>
      <ul className="flex-1 divide-y divide-line">
        {lista.slice(0, limite).map((o) => {
          const sim = valores.includes(o.valor);
          return (
            <li key={o.valor}>
              <button type="button" role="checkbox" aria-checked={sim} onClick={() => onChange(sim ? valores.filter((x) => x !== o.valor) : [...valores, o.valor])} className="flex min-h-12 w-full items-center gap-3 py-2 text-left">
                <span className={cx("grid size-5 shrink-0 place-items-center rounded-md border", sim ? "border-accent bg-accent text-accent-ink" : "border-line-strong")}>{sim && <IconCheck size={13} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-medium leading-snug text-ink">{o.rotulo}</span>
                  {o.sub && <span className="block text-[12.5px] leading-snug text-ink-3">{o.sub}</span>}
                </span>
                <span className="tnum shrink-0 text-right text-[12.5px] text-ink-3">{o.passa != null && <b className={o.passa ? "text-success" : ""}>{o.passa.toLocaleString("pt-BR")} de </b>}{o.n.toLocaleString("pt-BR")}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {lista.length === 0 && <p className="py-8 text-center text-[14px] text-ink-3">Nada encontrado com esses filtros.</p>}
      {lista.length > limite && <div className="py-3 text-center"><Button tamanho="sm" onClick={() => setLimite((n) => n + 200)}>Mostrar mais ({lista.length - limite})</Button></div>}
      <div className="sticky -bottom-5 -mx-5 -mb-5 flex gap-2 border-t border-line bg-bg px-5 py-3">
        <Button className="flex-1" disabled={!valores.length} onClick={() => onChange([])}>Limpar</Button>
        <Button variante="primario" className="flex-1" onClick={onFechar}>Ver resultado</Button>
      </div>
    </div>
  );
}
