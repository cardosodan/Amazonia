"use client";

import { useEffect, useRef, useState } from "react";
import { isencaoAprovada } from "@/lib/feitas";
import { aceitaEnem } from "@/lib/fichas";
import { naoFeitas, type NaoFeita } from "@/lib/naoFeitas";
import { inscricoesPossiveis, type MinhaInscricao } from "@/lib/minhasInscricoes";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { BotaoInscrito } from "../BotaoInscrito";
import { ENEM_2026, FichaInscricao } from "../FichaInscricao";
import { IconCheck, IconChevronRight, IconExternal } from "../icons";
import { Badge, Button, Card, CardHeader, Carregando, PageHeader, Vazio, cx, linkSeguro } from "../ui";

const chave = (x: MinhaInscricao) => `${x.exameId}|${x.ciclo}`;

/** Uma inscrição: fechada, só o essencial; tocando no nome, abre a ficha inteira ali mesmo. */
function Linha({ x, estado, marcando, prazo, aberta, setAberta }: { x: MinhaInscricao; estado: AppState; marcando?: boolean; /** Nas não feitas: o prazo, no lugar do dia do resultado. */ prazo?: NaoFeita; aberta: boolean; setAberta: (v: boolean) => void }) {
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
          {x.feita && !marcando && (
            <span className="mt-1 flex flex-wrap gap-1.5">
              <Badge tom="sucesso"><IconCheck size={12} /> Inscrição feita</Badge>
              {isencaoAprovada(estado, x.exameId, x.ciclo) && <Badge tom="sucesso"><IconCheck size={12} /> Isenção aprovada</Badge>}
            </span>
          )}
        </span>
      </button>
      {marcando ? (
        <BotaoInscrito exameId={x.exameId} ciclo={x.ciclo} nome={x.nome} curto />
      ) : prazo ? (
        prazo.url ? (
          <a href={linkSeguro(prazo.url)} target="_blank" rel="noopener noreferrer" aria-label={`${x.nome}: ${prazo.texto}. Abrir a página da inscrição`} className={cx("tnum inline-flex max-w-[45%] shrink-0 toque items-center gap-1 py-1 text-right text-[12.5px] hover:underline", prazo.urgente ? "font-semibold text-danger" : "text-ink-2 hover:text-ink")}>
            {prazo.texto} <IconExternal size={12} className="shrink-0" />
          </a>
        ) : <span className="tnum max-w-[45%] shrink-0 text-right text-[12.5px] text-ink-3">{prazo.texto}</span>
      ) : x.onde ? (
        <a
          href={linkSeguro(x.onde.url)}
          target="_blank"
          rel="noopener noreferrer"
          title={[x.titulo, x.onde.como].filter(Boolean).join(" · ")}
          aria-label={`${x.nome}: ${x.titulo || "resultado"}, ${x.quando}. Abrir a página do resultado`}
          className="tnum inline-flex max-w-[45%] shrink-0 toque items-center gap-1 py-1 text-right text-[12.5px] text-ink-3 hover:text-ink hover:underline"
        >
          {x.quando} <IconExternal size={12} className="shrink-0" />
        </a>
      ) : (
        <span className="tnum max-w-[45%] shrink-0 text-right text-[12.5px] text-ink-3">{x.quando}</span>
      )}
    </li>
  );
}

const GRUPOS = [["aberta", "Abertas agora"], ["abre", "Ainda vão abrir"], ["encerrada", "Já encerradas"]] as const;

export function MinhasInscricoes() {
  const estado = useEstado();
  const [marcando, setMarcando] = useState(false);
  // ficha aberta → a parte da página em que ela foi aberta: marcar ou desmarcar só muda a linha de lugar ao fechar
  const [abertas, setAbertas] = useState<Record<string, "feita" | "falta">>({});
  const [verEncerradas, setVerEncerradas] = useState(false);
  if (!estado) return <Carregando />;
  const todas = inscricoesPossiveis(estado);
  const minhas = todas.filter((x) => x.feita);
  const lista = marcando ? [...todas].sort((a, b) => a.nome.localeCompare(b.nome)) : todas.filter((x) => (abertas[chave(x)] ?? (x.feita ? "feita" : "falta")) === "feita");
  const faltam = marcando ? [] : naoFeitas(estado, todas.filter((x) => !lista.includes(x)));
  const abrir = (k: string, onde: "feita" | "falta") => (v: boolean) => setAbertas((l) => (v ? { ...l, [k]: onde } : Object.fromEntries(Object.entries(l).filter(([c]) => c !== k))));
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
              return <Linha key={k} x={x} estado={estado} marcando={marcando} aberta={k in abertas} setAberta={abrir(k, "feita")} />;
            })}
          </ul>
        </Card>
      )}
      {faltam.length > 0 && (
        <Card className="mt-6">
          <CardHeader titulo="Inscrições não feitas" sub="Para entrar em 2027. A que fecha antes vem primeiro, e “~” é data estimada." />
          {GRUPOS.map(([g, titulo]) => {
            const l = faltam.filter((y) => y.grupo === g);
            if (!l.length) return null;
            const fechadas = g === "encerrada";
            return (
              <section key={g} className="mt-5 first-of-type:mt-0">
                <h3 className="flex items-center justify-between gap-3 border-b border-line pb-2 text-[14px] font-semibold text-ink">
                  <span>{titulo} <span className="tnum font-medium text-ink-3">({l.length})</span></span>
                  {fechadas && <Button tamanho="sm" aria-expanded={verEncerradas} aria-controls="encerradas" onClick={() => setVerEncerradas((v) => !v)}>{verEncerradas ? "Esconder" : "Mostrar"}</Button>}
                </h3>
                {fechadas && (
                  <p className="mt-2 text-[13px] text-ink-3">
                    {verEncerradas ? "Já se inscreveu em alguma? Abra o nome e toque em “Já fiz a inscrição”." : `${l.map((y) => y.x.nome).join(", ")}. Já se inscreveu em alguma? Toque em “Mostrar” para marcar.`}
                  </p>
                )}
                {(!fechadas || verEncerradas) && (
                  <ul id={fechadas ? "encerradas" : undefined} className="divide-y divide-line">
                    {l.map((y) => {
                      const k = chave(y.x);
                      return <Linha key={k} x={y.x} estado={estado} prazo={y} aberta={k in abertas} setAberta={abrir(k, "falta")} />;
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </Card>
      )}
    </>
  );
}
