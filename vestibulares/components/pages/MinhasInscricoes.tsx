"use client";

import { useEffect, useRef, useState } from "react";
import { EXAMES_POR_ID } from "@/data/exames";
import { CURSOS_FGV } from "@/data/fgv";
import { isencaoAprovada } from "@/lib/feitas";
import { aceitaEnem } from "@/lib/fichas";
import { naoFeitas, type NaoFeita } from "@/lib/naoFeitas";
import { dataCurta, hojeISO } from "@/lib/format";
import { inscricoesPossiveis, type MinhaInscricao } from "@/lib/minhasInscricoes";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { BotaoInscrito } from "../BotaoInscrito";
import { ENEM_2026, FichaInscricao } from "../FichaInscricao";
import { IconCheck, IconChevronRight, IconExternal } from "../icons";
import { Badge, Button, Card, CardHeader, Carregando, PageHeader, Vazio, cx, linkSeguro } from "../ui";

const chave = (x: MinhaInscricao) => `${x.exameId}|${x.ciclo}`;

const FGV = new Map(CURSOS_FGV.map((c) => [c.id, c]));

type GrupoId = "mec" | "publicas" | "fgv" | "particulares" | "fora";
function grupoDe(x: MinhaInscricao): GrupoId {
  if (FGV.has(x.exameId)) return "fgv";
  if (x.exameId === "behring" || x.exameId === "pbmax") return "publicas"; // bolsas para quem entra na faculdade
  const c = EXAMES_POR_ID[x.exameId]?.categoria;
  return c === "nacional" ? "mec" : c === "privada" || c === "tecnologia" ? "particulares" : c === "internacional" ? "fora" : "publicas";
}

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
  const feita = x.feita && !marcando;
  const fgv = feita ? FGV.get(x.exameId) : undefined;
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <button
        ref={botao}
        type="button"
        aria-expanded={false}
        onClick={() => setAberta(true)}
        className="flex min-h-10 min-w-0 flex-1 items-center gap-1.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        {feita ? (
          <span className="mr-1.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text"><IconCheck size={14} /><span className="sr-only">Inscrição feita: </span></span>
        ) : <IconChevronRight size={15} className="shrink-0 text-ink-3" />}
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-snug text-ink">{fgv ? fgv.nome : x.nome}</span>
          {feita && (fgv || x.titulo) && <span className="block text-[12.5px] leading-snug text-ink-3">{fgv ? fgv.cidade : x.titulo}</span>}
          {!feita && enem && <span className={cx("block text-[12px] leading-snug", enem.aceita === "nao" ? "text-danger" : "text-ink-3")}>{ENEM_2026[enem.aceita].rotulo}</span>}
          {feita && isencaoAprovada(estado, x.exameId, x.ciclo) && <Badge tom="sucesso" className="mt-1">Isenção aprovada</Badge>}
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
          className="tnum inline-flex max-w-[45%] shrink-0 toque items-center gap-1.5 py-1 text-right text-[13.5px] font-medium text-ink-2 hover:text-ink hover:underline"
        >
          {x.quando} <IconExternal size={12} className="shrink-0" />
        </a>
      ) : (
        <span className="tnum max-w-[45%] shrink-0 text-right text-[12.5px] text-ink-3">{x.quando}</span>
      )}
    </li>
  );
}

const GRUPOS_FEITAS: [GrupoId, string][] = [["mec", "Enem, Sisu e ProUni"], ["publicas", "Públicas e gratuitas"], ["fgv", "FGV"], ["particulares", "Particulares"], ["fora", "Fora do Brasil"]];

/** As inscrições feitas, separadas por tipo. A FGV, com um curso por inscrição, começa recolhida. */
function Feitas({ lista, estado, abertas, abrir }: { lista: MinhaInscricao[]; estado: AppState; abertas: Record<string, unknown>; abrir: (k: string) => (v: boolean) => void }) {
  const [verFgv, setVerFgv] = useState(false);
  return (
    <div className="space-y-4">
      {GRUPOS_FEITAS.map(([g, titulo]) => {
        const l = lista.filter((x) => grupoDe(x) === g);
        if (!l.length) return null;
        const recolhe = g === "fgv" && l.length > 3;
        const aberto = !recolhe || verFgv;
        const isentas = l.filter((x) => isencaoAprovada(estado, x.exameId, x.ciclo)).length;
        const nome = g === "particulares" && lista.some((x) => grupoDe(x) === "fgv") ? "Outras particulares" : titulo;
        const contagem = <span className="tnum font-medium text-ink-3">({l.length})</span>;
        return (
          <Card key={g}>
            {recolhe ? (
              <h2>
                <button type="button" aria-expanded={aberto} aria-controls="lista-fgv" onClick={() => setVerFgv(!aberto)} className="-my-1 flex w-full items-center justify-between gap-3 rounded-lg py-1 text-left focus-visible:outline-2 focus-visible:outline-accent">
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-ink">{nome} {contagem}</span>
                    <span className="tnum mt-0.5 block text-[13px] font-normal leading-snug text-ink-3">
                      {isentas > 0 && `${isentas} com isenção aprovada · `}resultado {l[0].quando === l[l.length - 1].quando ? l[0].quando : `de ${l[0].quando} a ${l[l.length - 1].quando}`}
                    </span>
                  </span>
                  <IconChevronRight size={18} className={cx("shrink-0 text-ink-3 transition-transform", aberto ? "-rotate-90" : "rotate-90")} />
                </button>
              </h2>
            ) : <h2 className="text-[15px] font-semibold text-ink">{nome} {contagem}</h2>}
            {aberto && (
              <ul id={recolhe ? "lista-fgv" : undefined} className="-mb-2 mt-2 divide-y divide-line">
                {l.map((x) => <Linha key={chave(x)} x={x} estado={estado} aberta={chave(x) in abertas} setAberta={abrir(chave(x))} />)}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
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
  const proximo = minhas.filter((x) => x.data >= hojeISO()).sort((x, y) => x.data.localeCompare(y.data))[0];
  return (
    <>
      <PageHeader
        titulo="Minhas inscrições"
        sub={minhas.length ? `${minhas.length} ${minhas.length === 1 ? "inscrição feita" : "inscrições feitas"}. ${proximo ? `Próximo resultado: ${proximo.nome.replace(/ \(.*\)$/, "")}, ${proximo.quando.startsWith("~") ? "por volta de" : "em"} ${dataCurta(proximo.data)}. ` : ""}Toque no nome para ver tudo, ou na data para abrir o resultado.` : undefined}
        acao={<Button aria-expanded={marcando} aria-controls="marcar" onClick={() => setMarcando((v) => !v)}>{marcando ? "Pronto" : "Marcar inscrições"}</Button>}
      />
      {lista.length === 0 ? (
        <Vazio
          titulo="Nenhuma inscrição marcada neste aparelho"
          texto="Marque onde você já se inscreveu para ver a lista e o dia de cada resultado."
          acao={<Button variante="primario" onClick={() => setMarcando(true)}>Marcar inscrições</Button>}
        />
      ) : !marcando ? (
        <Feitas lista={lista} estado={estado} abertas={abertas} abrir={(k) => abrir(k, "feita")} />
      ) : (
        <Card>
          <ul id="marcar" className="-my-2 divide-y divide-line">
            {lista.map((x) => {
              const k = chave(x);
              return <Linha key={k} x={x} estado={estado} marcando aberta={k in abertas} setAberta={abrir(k, "feita")} />;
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
