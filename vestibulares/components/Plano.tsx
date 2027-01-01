"use client";

import { useState, type ReactNode } from "react";
import { mediaEnem } from "@/lib/dominio";
import { dataCurta, hojeISO, numero } from "@/lib/format";
import { RESULTADO_ENEM } from "@/lib/janeiro";
import { CURSOS_SITE } from "@/lib/cursos";
import { type ItemPlano, type TipoPlano, PRIORIDADES, ordenar, sugerir, trocarOpcao } from "@/lib/plano";
import { atualizar } from "@/lib/store";
import type { AppState, NotasEnem } from "@/lib/types";
import { SeloRuf, definirOpcao } from "./DuasOpcoes";
import { IconCheck, IconStar } from "./icons";
import { NotasCard } from "./NotasCard";
import { avisar } from "./Toasts";
import { Badge, Button, Card, CardHeader, Chip, Select, Vazio, cx } from "./ui";

const sinal = (v: number) => `${v > 0 ? "+" : ""}${numero(v, 1)}`;

/** Resumo da nota usada no plano, com o lembrete de refazer a conta quando a nota oficial sair. */
export function NotaDoPlano({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const [trocar, setTrocar] = useState(false);
  const media = mediaEnem(notas);
  const saiu = hojeISO() >= RESULTADO_ENEM;
  if (media == null) return null;
  return (
    <>
    <p className="mb-4 rounded-2xl bg-surface-2 px-4 py-3 text-[13.5px] leading-relaxed text-ink-2">
      Contas feitas com a sua média de <b className="tnum text-ink">{numero(media, 1)}</b>.{" "}
      {saiu
        ? "A nota oficial do Enem 2026 já saiu: confira se é ela que está aqui."
        : `A nota oficial do Enem 2026 sai em ${dataCurta(RESULTADO_ENEM)}. Nesse dia, troque a nota e revise o plano.`}{" "}
      <button type="button" aria-expanded={trocar} onClick={() => setTrocar(!trocar)} className="font-medium text-accent-text underline">{trocar ? "Fechar" : "Trocar a nota"}</button>
    </p>
    {trocar && <div className="mb-4 expande"><div><NotasCard estado={estado} notas={notas} /></div></div>}
    </>
  );
}

export interface Etapa {
  quando: string;
  titulo: string;
  texto: string;
  /** Dia em que a etapa acaba (YYYY-MM-DD): depois dele, aparece como feita. */
  ate?: string;
  estimada?: boolean;
}

/** O que fazer e quando, do que dá para adiantar hoje até a matrícula. */
export function Etapas({ titulo, sub, etapas }: { titulo: string; sub?: string; etapas: Etapa[] }) {
  const hoje = hojeISO();
  return (
    <Card className="mt-4">
      <CardHeader titulo={titulo} sub={sub} />
      <ol className="space-y-4">
        {etapas.map((e, i) => {
          const passou = !!e.ate && e.ate < hoje;
          return (
            <li key={e.titulo} className={cx("flex gap-3", passou && "opacity-55")}>
              <span className="tnum mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-accent-soft text-[13px] font-bold text-accent-text">{passou ? <IconCheck size={14} /> : i + 1}</span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-semibold text-ink-3">{e.quando}{e.estimada && <Badge tom="alerta">estimada</Badge>}</p>
                <p className="text-[15px] font-semibold text-ink">{e.titulo}</p>
                <p className="text-[13.5px] leading-relaxed text-ink-2">{e.texto}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function CartaoSugestao({ item, n, texto }: { item: ItemPlano | null; n: 1 | 2; texto: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 p-3.5">
      <p className="text-[12px] font-semibold text-ink-3">{n}ª opção: {texto}</p>
      {item ? (
        <>
          <p className="mt-0.5 text-[14.5px] font-semibold leading-snug text-ink"><span className="text-accent-text">{item.sigla}</span> · {item.curso}</p>
          <p className="text-[12.5px] text-ink-3">{item.local} · {item.turno}</p>
          <SeloRuf i={item} />
          {item.margem != null && <p className="tnum mt-1 text-[12.5px] text-ink-2">Folga de {sinal(item.margem)} · chance {item.ch.rotulo.toLowerCase()}</p>}
        </>
      ) : <p className="mt-1 text-[13px] text-ink-3">Nenhum curso com folga suficiente nesses filtros.</p>}
    </div>
  );
}

function Sugestao({ tipo, itens, opcoes }: { tipo: TipoPlano; itens: ItemPlano[]; opcoes: string[] }) {
  const [a, b] = sugerir(itens);
  const igual = (a?.id ?? "") === (opcoes[0] ?? "") && (b?.id ?? "") === (opcoes[1] ?? "");
  const temEscolha = opcoes.some(Boolean);
  const usar = () => {
    if (temEscolha && !window.confirm("Trocar as opções que você já escolheu pela sugestão?")) return;
    atualizar((s) => {
      s[tipo === "sisu" ? "opcoesSisu" : "opcoesProuni"] = [];
      if (a) trocarOpcao(s, tipo, a.id, 0);
      if (b) trocarOpcao(s, tipo, b.id, 1);
    });
    avisar("Sugestão colocada nas suas opções", "estrela");
  };
  return (
    <Card className="mb-4">
      <CardHeader
        titulo="Sugestão pela sua nota"
        sub={tipo === "sisu"
          ? "Começa por Eng. de Computação e de Software e escolhe a universidade mais bem colocada no RUF 2025. Segue os filtros da lista."
          : "Começa por Eng. de Computação e de Software e escolhe a mais concorrida em que você tem folga. Segue os filtros da lista."}
        acao={(a || b) && (igual ? <Badge tom="sucesso">É a sua escolha</Badge> : <Button tamanho="sm" variante="primario" onClick={usar}>Usar esta sugestão</Button>)}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <CartaoSugestao item={a} n={1} texto="a melhor com chance boa" />
        <CartaoSugestao item={b} n={2} texto="a mais segura" />
      </div>
    </Card>
  );
}

function LinhaPlano({ tipo, i, opcoes, fav, onFav, detalhe }: { tipo: TipoPlano; i: ItemPlano; opcoes: string[]; fav: boolean; onFav: () => void; detalhe?: (i: ItemPlano) => ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const nome = <><span className="text-accent-text">{i.sigla}</span> · {i.curso}</>;
  return (
    <li className="py-3 pl-1.5 pr-4">
      <div className="flex gap-2">
      <button type="button" onClick={onFav} aria-pressed={fav} aria-label={`${fav ? "Desmarcar" : "Marcar"} ${i.sigla}, ${i.curso}`} className={cx("grid size-9 shrink-0 place-items-center transition", fav ? "text-warn" : "text-ink-3 hover:text-warn")}>
        <IconStar size={17} filled={fav} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-center md:gap-4">
        <div className="min-w-0 flex-1">
          {detalhe ? <button type="button" aria-expanded={aberto} onClick={() => setAberto(!aberto)} className="toque block text-left text-[14.5px] font-semibold leading-snug text-ink hover:underline">{nome} <span aria-hidden className={cx("inline-block text-[11px] text-ink-3 transition", aberto && "rotate-180")}>▾</span></button> : <p className="text-[14.5px] font-semibold leading-snug text-ink">{nome}</p>}
          <p className="text-[12.5px] text-ink-3">{i.local} · {i.turno}</p>
          <SeloRuf i={i} />
          {i.obs && <p className="mt-1 text-[12px] leading-snug text-ink-3">{i.obs}</p>}
          {i.faltas.length > 0 && <p className="text-[12px] text-danger">Abaixo do mínimo: {i.faltas.join(", ")}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="tnum text-[13px] text-ink-2">
            {i.corte == null ? "Ainda sem corte" : <>{i.corteNome} <b className="text-ink">{numero(i.corte, i.corte % 1 ? 1 : 0)}</b></>}
            {i.sua != null && tipo === "sisu" && <> · você {numero(i.sua, 1)}</>}
          </span>
          {i.margem != null && <Badge tom={i.ch.tom}>{i.ch.rotulo} ({sinal(i.margem)})</Badge>}
          <span className="ml-auto flex shrink-0 gap-1.5">
            {([0, 1] as const).map((n) => {
              const marcado = opcoes[n] === i.id;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => definirOpcao(tipo, i.id, n)}
                  aria-pressed={marcado}
                  aria-label={`${marcado ? "Tirar" : "Pôr"} ${i.sigla}, ${i.curso}, ${marcado ? "da" : "na"} ${n + 1}ª opção`}
                  className={cx("h-8 rounded-full px-3 text-[12.5px] font-semibold transition active:scale-95", marcado ? "bg-ink text-surface" : "border border-line-strong text-ink-2 hover:bg-surface-2")}
                >
                  {n + 1}ª
                </button>
              );
            })}
          </span>
        </div>
      </div>
      </div>
      {aberto && detalhe && <div className="expande ml-2.5 mt-3"><div className="rounded-2xl bg-surface-2 p-4">{detalhe(i)}</div></div>}
    </li>
  );
}

const POR_GRUPO = 8;

function GrupoPlano({ titulo, itens, linha }: { titulo: ReactNode; itens: ItemPlano[]; linha: (i: ItemPlano) => ReactNode }) {
  const [limite, setLimite] = useState(POR_GRUPO);
  return (
    <section className="mb-5">
      <h2 className="mb-2 px-1 text-[14px] leading-snug text-ink-2">{titulo} <span className="tnum text-ink-3">({itens.length})</span></h2>
      {itens.length ? (
        <Card padded={false} className="overflow-hidden"><ul className="divide-y divide-line">{itens.slice(0, limite).map(linha)}</ul></Card>
      ) : <p className="px-1 text-[13px] text-ink-3">Nenhum curso com esses filtros.</p>}
      {itens.length > limite && <div className="mt-3 flex justify-center"><Button tamanho="sm" onClick={() => setLimite((x) => x + 20)}>Mostrar mais ({itens.length - limite})</Button></div>}
    </section>
  );
}

/** Sugestão automática e a lista de cursos por prioridade, da menor folga para a maior. */
export function EscolherOpcoes({ tipo, itens, opcoes, favoritos, onFav, ufInicial = "", detalhe, extra }: {
  tipo: TipoPlano; itens: ItemPlano[]; opcoes: string[]; favoritos: string[]; onFav: (id: string) => void; ufInicial?: string; /** Ficha que abre embaixo do curso. */ detalhe?: (i: ItemPlano) => ReactNode;
  /** Cursos fora das prioridades que também entram no plano, em um grupo só deles. */
  extra?: { titulo: string; ids: string[] };
}) {
  const [uf, setUf] = useState(ufInicial);
  const [noite, setNoite] = useState(false);
  const [capital, setCapital] = useState(false);
  const [passo, setPasso] = useState(false);
  const [marcados, setMarcados] = useState(false);
  const ehExtra = (i: ItemPlano) => !!extra?.ids.includes(i.id);
  const doPlano = itens.filter((i) => ehExtra(i) || PRIORIDADES.some((p) => (p.cursos as string[]).includes(i.area)));
  const ufs = [...new Set(doPlano.map((i) => i.uf))].sort();
  const base = doPlano.filter((i) => (!uf || i.uf === uf) && (!noite || i.turno === "Noturno") && (!capital || i.capital));
  const lista = base.filter((i) => (!passo || (i.margem != null && i.margem >= 0 && !i.faltas.length)) && (!marcados || favoritos.includes(i.id))).sort(ordenar);
  const temNota = itens.some((i) => i.sua != null);
  const nMarcados = doPlano.filter((i) => favoritos.includes(i.id)).length;
  return (
    <>
      {temNota && <Sugestao tipo={tipo} itens={base.filter((i) => !ehExtra(i))} opcoes={opcoes} />}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select aria-label="Estado" value={uf} onChange={(e) => setUf(e.target.value)} className="h-9 w-auto! text-[13px]">
          <option value="">Todos os estados</option>
          {ufs.map((u) => <option key={u} value={u}>{u}</option>)}
        </Select>
        <Chip ativo={capital} onClick={() => setCapital(!capital)}>Só capitais</Chip>
        <Chip ativo={noite} onClick={() => setNoite(!noite)}>À noite</Chip>
        {temNota && <Chip ativo={passo} onClick={() => setPasso(!passo)}>Só onde eu passo</Chip>}
        <Chip ativo={marcados} onClick={() => setMarcados(!marcados)}>★ Marcados ({nMarcados})</Chip>
      </div>
      {marcados && !nMarcados ? (
        <Vazio icone={<IconStar size={28} />} titulo="Nada marcado ainda" texto="Toque na estrela dos cursos que estão na disputa para comparar só eles aqui." />
      ) : [...(extra ? [{ titulo: "Também no plano", nome: extra.titulo, serve: ehExtra }] : []), ...PRIORIDADES.map((p) => ({
        titulo: p.titulo, nome: p.cursos.map((c) => CURSOS_SITE[c]).join(", ").replace(/, ([^,]*)$/, " e $1"), serve: (i: ItemPlano) => (p.cursos as string[]).includes(i.area),
      }))].map((p) => (
        <GrupoPlano
          key={p.titulo}
          titulo={<><b className="text-ink">{p.titulo}</b> · {p.nome}</>}
          itens={lista.filter(p.serve)}
          linha={(i) => <LinhaPlano key={i.id} tipo={tipo} i={i} opcoes={opcoes} fav={favoritos.includes(i.id)} onFav={() => onFav(i.id)} detalhe={detalhe} />}
        />
      ))}
    </>
  );
}
