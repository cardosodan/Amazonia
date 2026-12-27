"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFiltro, useFiltroLista, useFiltroSim } from "@/lib/filtroUrl";
import { atualizar, useEstado } from "@/lib/store";
import { BOLSAS } from "@/data/bolsas";
import { CUSTO_ROTULO, INSTITUICOES, TIPO_ROTULO, seloInstituicao, type Instituicao } from "@/data/instituicoes";
import { rufDe } from "@/data/ruf";
import { ACESSO_ENEM_UNB } from "@/data/unb";
import { linhasUnB } from "../UnB";
import { EXAMES_POR_ID } from "@/data/exames";
import { notasDoSisu } from "@/lib/dominio";
import { type BaseSisu, atendeMinimos, carregarBase, comparar, corteAC, notasCompletas } from "@/lib/sisu";
import type { NotasEnem } from "@/lib/types";
import { normalizar, numero } from "@/lib/format";
import { IconExternal, IconSearch, IconStar } from "../icons";
import { Badge, Button, Card, Carregando, Chip, Input, LinkButton, PageHeader, Segmented, Vazio, cx } from "../ui";
import { Bolsas } from "../Bolsas";
import { DetalheExame } from "../DetalheExame";
import { TagRuf } from "../TagRuf";

type Resumo = { n: number; min: number | null; max: number | null; top: { curso: string; corte: number; cidade: string }[] };

function resumoSisu(base: BaseSisu | null, siglas?: string[]): Resumo | null {
  if (!base || !siglas) return null;
  const ult = base.anos[base.anos.length - 1];
  const cs = base.cursos.filter((c) => siglas.includes(c.ies) && c.ult === ult);
  const cortes = cs.map((c) => ({ curso: c.curso, corte: corteAC(c), cidade: c.cidade })).filter((x): x is { curso: string; corte: number; cidade: string } => x.corte != null);
  const v = cortes.map((c) => c.corte);
  return {
    n: cs.length,
    min: v.length ? Math.min(...v) : null,
    max: v.length ? Math.max(...v) : null,
    top: cortes.sort((a, b) => b.corte - a.corte).slice(0, 3),
  };
}

/** Em quantos cursos da universidade a sua nota passa do último corte. */
function ondePassa(base: BaseSisu | null, notas: NotasEnem, siglas?: string[]): { passa: number; total: number } | null {
  if (!base || !siglas || !notasCompletas(notas)) return null;
  // a UnB entra pelo Acesso Enem 2026, mais recente que o Sisu para estes cursos
  if (siglas.includes("UNB")) {
    const ls = linhasUnB(notas);
    return { total: ls.length, passa: ls.filter((l) => (l.margem ?? -1) >= 0).length };
  }
  const ult = base.anos[base.anos.length - 1];
  const cs = base.cursos.filter((c) => siglas.includes(c.ies) && c.ult === ult && corteAC(c) != null);
  if (!cs.length) return null;
  return { total: cs.length, passa: cs.filter((c) => (comparar(notas, c).margem ?? -1) >= 0 && atendeMinimos(notas, c).ok).length };
}

/** Quantas faculdades aparecem de cada vez. */
const PAGINA = 24;

const INGRESSOS = ["Sisu", "Enem", "Vestibular próprio", "ProUni", "SAT"];

export function Faculdades() {
  const estado = useEstado();
  const [base, setBase] = useState<BaseSisu | null>(null);
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [tipo, setTipo] = useFiltro<"todas" | Instituicao["tipo"]>("tipo", "todas", ["todas", "federal", "estadual", "privada", "internacional"]);
  const [ingresso, setIngresso] = useFiltroLista("ingresso");
  const [gratuitas, setGratuitas] = useFiltroSim("gratis");
  const [soRuf, setSoRuf] = useFiltroSim("ruf");
  const [comparar, setComparar] = useState<string[]>([]);
  /** No celular os cartões vêm resumidos; estes estão abertos. */
  const [abertas, setAbertas] = useState<string[]>([]);
  const [pagina, setPagina] = useState({ filtro: "", n: PAGINA });
  /** Faculdade com as datas da inscrição abertas no cartão. */
  const [inscricaoDe, setInscricaoDe] = useState<string | null>(null);

  useEffect(() => { carregarBase().then(setBase).catch(() => setBase(null)); }, []);

  const lista = useMemo(() => {
    const q = normalizar(busca);
    const out = INSTITUICOES.filter((i) =>
      (tipo === "todas" || i.tipo === tipo) &&
      (!gratuitas || i.custo === 0) &&
      (!soRuf || !!rufDe(i.id)) &&
      (ingresso.length === 0 || ingresso.some((g) => i.ingresso.some((x) => x.includes(g)))) &&
      (!q || normalizar(`${i.nome} ${i.sigla} ${i.cidade} ${i.uf} ${i.cursos.join(" ")}`).includes(q)),
    );
    // com o filtro do RUF, na ordem do ranking
    return soRuf ? out.sort((a, b) => rufDe(a.id)!.publica - rufDe(b.id)!.publica) : out;
  }, [busca, tipo, ingresso, gratuitas, soRuf]);

  if (!estado) return <Carregando />;
  const favs = new Set(estado.faculdadesFavoritas);
  const ult = base?.anos[base.anos.length - 1];
  const notas = notasDoSisu(estado);
  // mudou o filtro: volta para a primeira página
  const filtro = JSON.stringify([busca, tipo, ingresso, gratuitas, soRuf]);
  const limite = pagina.filtro === filtro ? pagina.n : PAGINA;
  const comp = INSTITUICOES.filter((i) => comparar.includes(i.id));

  return (
    <>
      <PageHeader
        kicker="Pesquisar"
        titulo="Faculdades de engenharia e tecnologia"
        sub="Públicas, privadas e no exterior, com formas de ingresso, custo relativo e, para as públicas no Sisu, os números oficiais do último Sisu."
      />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative md:w-80">
            <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
            <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, cidade ou curso…" className="pl-9" aria-label="Buscar faculdade" />
          </div>
          <Segmented
            valor={tipo}
            onChange={setTipo}
            opcoes={[
              { valor: "todas", rotulo: "Todas" },
              { valor: "federal", rotulo: "Federais" },
              { valor: "estadual", rotulo: "Estaduais" },
              { valor: "privada", rotulo: "Privadas" },
              { valor: "internacional", rotulo: "Exterior" },
            ]}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {INGRESSOS.map((g) => (
            <Chip key={g} ativo={ingresso.includes(g)} onClick={() => setIngresso(ingresso.includes(g) ? ingresso.filter((y) => y !== g) : [...ingresso, g])}>{g}</Chip>
          ))}
          <Chip ativo={gratuitas} onClick={() => setGratuitas(!gratuitas)}>Só gratuitas</Chip>
          <Chip ativo={soRuf} onClick={() => setSoRuf(!soRuf)}>Top 50 públicas do RUF</Chip>
        </div>
      </Card>

      {comp.length > 0 && (
        <Card className="mb-4 overflow-x-auto max-sm:p-0">
          <div className="max-sm:px-5 max-sm:pt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-[17px] font-semibold">Comparando {comp.length}</h2>
            <Button tamanho="sm" variante="fantasma" onClick={() => setComparar([])}>Limpar</Button>
          </div>
          </div>
          <table className="tabela-cards w-full min-w-[640px] text-[13.5px]">
            <tbody>
              {[
                ["Cidade", (i: Instituicao) => `${i.cidade} – ${i.uf}`],
                ["Tipo", (i: Instituicao) => TIPO_ROTULO[i.tipo]],
                ["Custo relativo", (i: Instituicao) => CUSTO_ROTULO[i.custo]],
                ["Ingresso", (i: Instituicao) => i.ingresso.join(", ")],
                ["Cursos", (i: Instituicao) => i.cursos.join(", ")],
                [`Sisu ${ult ?? ""}`, (i: Instituicao) => { const r = resumoSisu(base, i.sisu); return r && r.n ? `${r.n} cursos · corte ${numero(r.min, 0)}–${numero(r.max, 0)}` : "—"; }],
                ["Bolsas", (i: Instituicao) => i.bolsas ?? BOLSAS[i.id]?.resumo ?? "—"],
              ].map(([rot, fn]) => (
                <tr key={rot as string} className="border-t border-line align-top">
                  <th className="w-36 py-2 pr-3 text-left font-medium text-ink-3">{rot as string}</th>
                  {comp.map((i) => <td key={i.id} data-label={i.sigla} data-stack className="py-2 pr-3 text-ink">{(fn as (i: Instituicao) => string)(i)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {lista.length === 0 ? (
        <Vazio titulo="Nenhuma faculdade com esses filtros" />
      ) : (
        <div className="cascata grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {lista.slice(0, limite).map((i) => {
            const r = resumoSisu(base, i.sisu);
            const p = ondePassa(base, notas, i.sisu);
            const aberta = abertas.includes(i.id);
            /** Some no celular enquanto o cartão está resumido. */
            const so = aberta ? "" : "max-md:hidden";
            const fav = favs.has(i.id);
            const emComp = comparar.includes(i.id);
            return (
              <Card key={i.id} className="levanta flex h-full flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-semibold leading-snug">{i.nome}</p>
                    <p className="text-[13px] text-ink-3">
                      {i.cidade} – {i.uf}
                      <TagRuf inst={i} className="ml-2" />
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={fav ? "Remover dos favoritos" : "Favoritar"}
                    aria-pressed={fav}
                    onClick={() => atualizar((s) => { s.faculdadesFavoritas = fav ? s.faculdadesFavoritas.filter((x) => x !== i.id) : [...s.faculdadesFavoritas, i.id]; })}
                    className={cx("rounded-lg p-1.5", fav ? "text-warn" : "text-ink-3 hover:text-warn")}
                  >
                    <IconStar size={18} filled={fav} />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Badge tom={seloInstituicao(i).tom}>{seloInstituicao(i).rotulo}</Badge>
                  {i.tipo !== "privada" && i.tipo !== "internacional" && <Badge>{TIPO_ROTULO[i.tipo]}</Badge>}
                  <Badge>{CUSTO_ROTULO[i.custo]}</Badge>
                  {i.ingresso.map((g) => <Badge key={g} className="max-w-full !whitespace-normal">{g}</Badge>)}
                </div>
                {p && (
                  <Link href={`/chances/?inst=${i.id}`} className={cx("mt-3 inline-flex self-start rounded-full px-3 py-1 text-[12.5px] font-semibold transition active:scale-[0.97]", p.passa ? "bg-accent-soft text-accent-text" : "bg-surface-2 text-ink-2")}>
                    {p.passa ? `Você passaria em ${p.passa} de ${p.total} curso${p.total > 1 ? "s" : ""} →` : "Sua nota ainda não passa aqui →"}
                  </Link>
                )}
                <p className={cx("mt-3 text-[13.5px] text-ink-2", !aberta && "max-md:line-clamp-2")}>{i.destaque}</p>
                <p className={cx("mt-2 text-[13px] text-ink-3", so)}><span className="font-medium text-ink-2">Cursos:</span> {i.cursos.join(" · ")}</p>
                {r && r.n > 0 && (
                  <div className={cx("mt-3 rounded-xl bg-surface-2 p-3", so)}>
                    <p className="text-[12px] font-semibold text-ink-3">Sisu {ult}: {r.n} cursos de engenharia/tecnologia</p>
                    <ul className="mt-1 space-y-0.5">
                      {r.top.map((t) => (
                        <li key={t.curso + t.cidade} className="flex justify-between gap-2 text-[12.5px]">
                          <span className="truncate text-ink-2">{t.curso}</span>
                          <span className="tnum font-semibold text-ink">{numero(t.corte, 1)}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/sisu/?q=${encodeURIComponent(i.sisu![0])}`} className="mt-1.5 inline-block text-[12.5px] font-medium text-accent-text hover:underline">Ver todos no simulador →</Link>
                  </div>
                )}
                {i.id === "unb" && (
                  <div className={cx("mt-3 rounded-xl bg-surface-2 p-3", so)}>
                    <p className="text-[12px] font-semibold text-ink-3">Acesso Enem 2026: {ACESSO_ENEM_UNB.length} cursos de engenharia/tecnologia</p>
                    <ul className="mt-1 space-y-0.5">
                      {ACESSO_ENEM_UNB.slice(0, 3).map((c) => (
                        <li key={c.curso} className="flex justify-between gap-2 text-[12.5px]">
                          <span className="truncate text-ink-2">{c.curso}</span>
                          <span className="tnum font-semibold text-ink">{numero(c.corte, 1)}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/chances/?inst=unb" className="mt-1.5 inline-block text-[12.5px] font-medium text-accent-text hover:underline">Ver todos com a minha nota →</Link>
                  </div>
                )}
                {i.sisu && i.id !== "unb" && r && r.n === 0 && <p className={cx("mt-3 rounded-xl bg-surface-2 p-3 text-[12.5px] text-ink-3", so)}>Não ofertou nenhum dos seus cursos no Sisu {ult}.</p>}
                {i.bolsas && <p className={cx("mt-3 text-[12.5px] text-ink-2", so)}><span className="font-medium">Bolsas:</span> {i.bolsas}</p>}
                <Bolsas id={i.id} estado={estado} className="mt-3" />
                <button type="button" aria-expanded={aberta} aria-label={`${aberta ? "Ver menos de" : "Cursos e detalhes de"} ${i.nome}`} onClick={() => setAbertas((x) => (aberta ? x.filter((y) => y !== i.id) : [...x, i.id]))} className="mt-1 min-h-9 self-start text-[13px] font-semibold text-accent-text md:hidden">
                  {aberta ? "Ver menos" : "Cursos e detalhes"}
                </button>
                <div className={cx("mt-auto flex flex-wrap gap-2 pt-4", so)}>
                  <LinkButton href={i.site} className="h-8 px-2.5 text-[13px]"><IconExternal size={14} /> Site</LinkButton>
                  <Button tamanho="sm" variante={emComp ? "primario" : "secundario"} disabled={!emComp && comparar.length >= 3} onClick={() => setComparar((x) => (emComp ? x.filter((y) => y !== i.id) : [...x, i.id]))}>
                    {emComp ? "Comparando" : "Comparar"}
                  </Button>
                  {i.exames?.filter((e) => EXAMES_POR_ID[e]).slice(0, 1).map((e) => (
                    <button key={e} id={`inscricao-${i.id}`} type="button" aria-expanded={inscricaoDe === i.id} onClick={() => setInscricaoDe(inscricaoDe === i.id ? null : i.id)} className="inline-flex h-8 items-center rounded-xl px-2.5 text-[13px] font-medium text-accent-text hover:bg-accent-soft">
                      {inscricaoDe === i.id ? "Fechar inscrição" : "Datas e inscrição"}
                    </button>
                  ))}
                </div>
                {inscricaoDe === i.id && (() => {
                  const e = i.exames!.find((x) => EXAMES_POR_ID[x])!;
                  return <div className="mt-3 rounded-2xl border border-accent/60 p-4"><DetalheExame estado={estado} exameId={e} nome={i.sigla} onFechar={() => { document.getElementById(`inscricao-${i.id}`)?.focus({ preventScroll: true }); setInscricaoDe(null); }} /></div>;
                })()}
              </Card>
            );
          })}
        </div>
      )}
      {lista.length > limite && (
        <div className="mt-4 flex justify-center">
          <Button onClick={() => setPagina({ filtro, n: limite + PAGINA })}>Mostrar mais ({lista.length - limite} restantes)</Button>
        </div>
      )}
      <p className="mt-6 text-[12px] text-ink-3">O custo relativo ($ a $$$$) é só uma comparação entre as instituições, não um preço. Confirme mensalidades e regras de bolsa no site oficial.</p>
    </>
  );
}
