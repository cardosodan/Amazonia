"use client";

import { useEffect, useRef, useState } from "react";
import { aceitaEnem } from "@/lib/fichas";
import { inscricoesPossiveis, type MinhaInscricao } from "@/lib/minhasInscricoes";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { BotaoInscrito } from "../BotaoInscrito";
import { ENEM_2026, FichaInscricao } from "../FichaInscricao";
import { IconCheck, IconChevronRight, IconExternal } from "../icons";
import { Badge, Button, Card, Carregando, PageHeader, Vazio, cx, linkSeguro } from "../ui";

const chave = (x: MinhaInscricao) => `${x.exameId}|${x.ciclo}`;

/** Uma inscrição: fechada, só o essencial; tocando no nome, abre a ficha inteira ali mesmo. */
function Linha({ x, estado, marcando, aberta, setAberta }: { x: MinhaInscricao; estado: AppState; marcando: boolean; aberta: boolean; setAberta: (v: boolean) => void }) {
  const botao = useRef<HTMLButtonElement>(null);
  const antes = useRef(false);
  // o foco acompanha: vai para o X ao abrir e volta para o nome ao fechar
  useEffect(() => {
    if (antes.current !== aberta) botao.current?.focus({ preventScroll: true });
    antes.current = aberta;
  }, [aberta]);

  if (aberta) {
    return (
      <li className="my-2 rounded-2xl border border-accent/60 bg-surface p-4">
        <FichaInscricao x={x} estado={estado} fechar={botao} onFechar={() => setAberta(false)} />
      </li>
    );
  }
  const enem = x.exameId === "enem" ? undefined : aceitaEnem(x.exameId, x.ciclo);
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <button
        ref={botao}
        type="button"
        aria-expanded={false}
        onClick={() => setAberta(true)}
        className="flex min-h-10 min-w-0 flex-1 items-center gap-1.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <IconChevronRight size={15} className="shrink-0 text-ink-3" />
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-snug text-ink">{x.nome}</span>
          {enem && <span className={cx("block text-[12px] leading-snug", enem.aceita === "nao" ? "text-danger" : "text-ink-3")}>{ENEM_2026[enem.aceita].rotulo}</span>}
          {x.feita && !marcando && <Badge tom="sucesso" className="mt-1"><IconCheck size={12} /> Inscrição feita</Badge>}
        </span>
      </button>
      {marcando ? (
        <BotaoInscrito exameId={x.exameId} ciclo={x.ciclo} nome={x.nome} curto />
      ) : x.onde ? (
        <a
          href={linkSeguro(x.onde.url)}
          target="_blank"
          rel="noopener noreferrer"
          title={[x.titulo, x.onde.como].filter(Boolean).join(" · ")}
          aria-label={`${x.nome}: ${x.titulo || "resultado"}, ${x.quando}. Abrir a página do resultado`}
          className="tnum inline-flex max-w-[45%] shrink-0 items-center gap-1 py-1 text-right text-[12.5px] text-ink-3 hover:text-ink hover:underline"
        >
          {x.quando} <IconExternal size={12} className="shrink-0" />
        </a>
      ) : (
        <span className="tnum max-w-[45%] shrink-0 text-right text-[12.5px] text-ink-3">{x.quando}</span>
      )}
    </li>
  );
}

export function MinhasInscricoes() {
  const estado = useEstado();
  const [marcando, setMarcando] = useState(false);
  const [abertas, setAbertas] = useState<string[]>([]);
  if (!estado) return <Carregando />;
  const todas = inscricoesPossiveis(estado);
  const minhas = todas.filter((x) => x.feita);
  const lista = marcando ? [...todas].sort((a, b) => a.nome.localeCompare(b.nome)) : todas.filter((x) => x.feita || abertas.includes(chave(x))); // desmarcou com a ficha aberta: ela só sai da lista ao fechar
  return (
    <>
      <PageHeader
        titulo="Minhas inscrições"
        sub={minhas.length ? `${minhas.length} ${minhas.length === 1 ? "inscrição feita" : "inscrições feitas"}, com o dia do resultado ao lado (“~” é estimado). Toque no nome para ver taxa, isenção e datas.` : undefined}
        acao={<Button aria-expanded={marcando} aria-controls="marcar" onClick={() => setMarcando((v) => !v)}>{marcando ? "Pronto" : "Marcar inscrições"}</Button>}
      />
      {lista.length === 0 ? (
        <Vazio
          titulo="Nenhuma inscrição marcada neste aparelho"
          texto="Marque onde você já se inscreveu para ver a lista e o dia de cada resultado."
          acao={<Button variante="primario" onClick={() => setMarcando(true)}>Marcar inscrições</Button>}
        />
      ) : (
        <Card>
          <ul id="marcar" className="-my-2 divide-y divide-line">
            {lista.map((x) => {
              const k = chave(x);
              return <Linha key={k} x={x} estado={estado} marcando={marcando} aberta={abertas.includes(k)} setAberta={(v) => setAbertas((l) => (v ? [...l, k] : l.filter((y) => y !== k)))} />;
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
