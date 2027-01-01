"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FONTE_ENEM_USP_2025, FONTE_ENEM_USP_2026, FONTE_ENEM_USP_2026_C3, RESOLUCAO_ENEM_USP_2027 } from "@/data/enemUsp";
import { FONTE_PROUNI } from "@/data/prouniCortes";
import { AREAS_OUTROS } from "@/lib/areasOutros";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { normalizar, numero } from "@/lib/format";
import { agrupar, carregarOutros, carregarProuni, carregarUsp, FAMOSOS, FONTES, linhasProuni, linhasSisu, linhasUsp, ordenarGrupos, ordenarLinhas, passa, type BaseProuni, type CursoUsp, type Fonte, type LinhaOutro } from "@/lib/outros";
import { AREAS_NOTAS, notasCompletas, type BaseSisu } from "@/lib/sisu";
import { useEstado } from "@/lib/store";
import type { AppState, NotasEnem } from "@/lib/types";
import { DetalheOutro } from "../DetalheOutro";
import { ExplorarOutros } from "../ExplorarOutros";
import { IconStar } from "../icons";
import { LinhaItem, sinal, useSalvos } from "../LinhaOutro";
import { NotasCard } from "../NotasCard";
import { EtiquetaRuf } from "../TagRuf";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, cx, PageHeader, Stat, Vazio } from "../ui";

const TODAS: Fonte[] = ["sisu", "usp", "p100", "p50"];

interface Dados { linhas: LinhaOutro[]; base: BaseSisu | null; notas: NotasEnem; completas: boolean; estado: AppState }

/** Carrega só as bases pedidas e compara tudo com a nota. */
function useDados(fontes: Fonte[]) {
  const estado = useEstado();
  const [sisu, setSisu] = useState<BaseSisu | null>(null);
  const [usp, setUsp] = useState<CursoUsp[] | null>(null);
  const [prouni, setProuni] = useState<BaseProuni | null>(null);
  const [erro, setErro] = useState(false);
  const cs = fontes.includes("sisu"), cu = fontes.includes("usp"), cp = fontes.includes("p100");
  useEffect(() => {
    const falhou = () => setErro(true);
    if (cs) carregarOutros().then(setSisu).catch(falhou);
    if (cu) carregarUsp().then(setUsp).catch(falhou);
    if (cp) carregarProuni().then(setProuni).catch(falhou);
  }, [cs, cu, cp]);
  const pronto = (!cs || !!sisu) && (!cu || !!usp) && (!cp || !!prouni);
  const notas = estado ? notasDoSisu(estado) : null;
  const linhas = useMemo(
    () => (pronto && notas ? [...(sisu ? linhasSisu(sisu, notas) : []), ...(usp ? linhasUsp(usp, notas) : []), ...(prouni ? linhasProuni(prouni, notas) : [])] : []),
    [pronto, sisu, usp, prouni, notas],
  );
  const dados: Dados | null = estado && notas && pronto ? { linhas, base: sisu, notas, completas: notasCompletas(notas), estado } : null;
  return { dados, erro, estado, notas };
}

/** As notas em uma linha só, para a lista aparecer logo. Sem notas, mostra o quadro inteiro. */
function NotasCurtas({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const [aberto, setAberto] = useState<boolean | null>(null);
  const completas = notasCompletas(notas);
  // quem ainda está digitando não perde o quadro no último número
  const mostrar = aberto ?? !completas;
  if (mostrar) {
    return (
      <div className="mb-4" onFocus={() => { if (aberto == null) setAberto(true); }}>
        <NotasCard estado={estado} notas={notas} />
        {completas && <div className="mt-2 text-right"><Button tamanho="sm" onClick={() => setAberto(false)}>Pronto, ver cursos</Button></div>}
      </div>
    );
  }
  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-[20px] border border-line bg-surface px-4 py-2.5 shadow-card">
      <p className="min-w-0 text-[12.5px] leading-relaxed text-ink-3">
        <b className="font-display tnum mr-2 text-[17px] text-ink">Média {numero(mediaEnem(notas), 1)}</b>
        <span className="tnum">{AREAS_NOTAS.map((a) => `${a.curto} ${numero(notas[a.chave], 0)}`).join(" · ")}</span>
      </p>
      <Button tamanho="sm" className="shrink-0" onClick={() => setAberto(true)}>Mudar</Button>
    </div>
  );
}

function Pagina({ titulo, sub, d, children }: { titulo: string; sub: string; d: ReturnType<typeof useDados>; children: (x: Dados) => React.ReactNode }) {
  if (!d.estado || !d.notas) return <Carregando />;
  return (
    <>
      <PageHeader kicker="Fora do meu foco" titulo={titulo} sub={sub} />
      <NotasCurtas estado={d.estado} notas={d.notas} />
      {d.erro ? <Aviso tom="perigo">Não foi possível carregar os cursos. Recarregue a página.</Aviso> : d.dados ? children(d.dados) : <div className="skeleton h-96" />}
    </>
  );
}

const Nota = ({ children }: { children: React.ReactNode }) => <p className="mt-6 text-[12px] leading-relaxed text-ink-3">{children}</p>;
const Fonte = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">{children}</a>;

const notaSisu = <>Sisu: nota da última pessoa aprovada na chamada regular de 2026, em ampla concorrência (relatórios do MEC). </>;
const notaUsp = <>USP: ponto final mínimo da <Fonte href={FONTE_ENEM_USP_2026}>1ª</Fonte> e da <Fonte href={FONTE_ENEM_USP_2026_C3}>3ª chamada de 2026</Fonte> e da <Fonte href={FONTE_ENEM_USP_2025}>7ª de 2025</Fonte>, com os pesos da <Fonte href={RESOLUCAO_ENEM_USP_2027}>resolução de 2027</Fonte>. </>;
const notaProuni = <>ProUni: cortes de ampla concorrência do <Fonte href={FONTE_PROUNI}>painel oficial do MEC</Fonte>, nos cursos presenciais ofertados em 2026/1. Quando o painel só mostra 450 (a nota mínima, que não é um corte), vale o da edição indicada ao lado. </>;
const notaRegras = <>Públicas com as regras do resto do site: sem institutos federais e sem câmpus do interior fora de SP, do RJ e das 50 públicas mais bem colocadas no RUF 2025. Cortes passados não garantem o próximo.</>;

/** Busca geral, com Sisu, USP e ProUni juntos. */
export function OutrosExplorar({ como }: { como: "curso" | "fac" }) {
  const d = useDados(TODAS);
  return (
    <Pagina d={d} titulo={como === "curso" ? "Todos os outros cursos" : "Faculdades"} sub={como === "curso" ? "Sisu, USP e ProUni juntos." : "Veja o que você passaria em cada pública e em cada particular com ProUni."}>
      {(x) => <><ExplorarOutros {...x} fontes={TODAS} como={como} /><Nota>{notaSisu}{notaUsp}{notaProuni}{notaRegras}</Nota></>}
    </Pagina>
  );
}

const SO_USP: Fonte[] = ["usp"];
export function OutrosUsp() {
  const d = useDados(SO_USP);
  return (
    <Pagina d={d} titulo="USP pelo Enem" sub="Todos os outros cursos da USP na seleção própria dela, que usa a nota do Enem e não gasta o Sisu.">
      {(x) => <><ExplorarOutros {...x} fontes={SO_USP} como="lista" /><Nota>{notaUsp}A margem usa a 3ª chamada, e a nota cai a cada chamada.</Nota></>}
    </Pagina>
  );
}

const SO_PROUNI: Fonte[] = ["p100", "p50"];
export function OutrosProuni() {
  const d = useDados(SO_PROUNI);
  return (
    <Pagina d={d} titulo="ProUni nos outros cursos" sub="Todas as particulares com bolsa do ProUni em cursos presenciais, comparadas com a sua média simples.">
      {(x) => <><ExplorarOutros {...x} fontes={SO_PROUNI} como="curso" /><Nota>{notaProuni}Bolsa de 100%: renda de até 1,5 salário mínimo por pessoa; de 50%: até 3. O corte muda a cada edição.</Nota></>}
    </Pagina>
  );
}

export function OutrosLista() {
  const d = useDados(TODAS);
  const salvos = useSalvos();
  const [aberto, setAberto] = useState<LinhaOutro | null>(null);
  return (
    <Pagina d={d} titulo="Minha lista" sub="Os outros cursos que você salvou com a estrela, do Sisu, da USP e do ProUni, com a menor folga primeiro.">
      {(x) => {
        const minhas = ordenarLinhas(x.linhas.filter((l) => salvos.includes(l.id)), "folga");
        if (!minhas.length) return <Vazio icone={<IconStar size={28} />} titulo="Sua lista está vazia" texto="Toque na estrela de um curso para comparar aqui." acao={<Link href="/outros-cursos/cursos/" className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface">Procurar cursos</Link>} />;
        return (
          <>
            <Card padded={false} className="divide-y divide-line overflow-hidden">{minhas.map((l) => <LinhaItem key={l.id} l={l} titulo="ambos" onAbrir={setAberto} />)}</Card>
            <DetalheOutro l={aberto} base={x.base} notas={x.notas} onFechar={() => setAberto(null)} />
          </>
        );
      }}
    </Pagina>
  );
}

// ---------------------------------------------------------------- resumo

const COLUNAS: { fonte: Fonte; rotulo: string }[] = [{ fonte: "sisu", rotulo: "Sisu" }, { fonte: "usp", rotulo: "USP" }, { fonte: "p100", rotulo: "ProUni 100%" }];

/** "3 de 96", ou quanto falta para o mais próximo. */
function Celula({ ls }: { ls: LinhaOutro[] }) {
  if (!ls.length) return <span className="text-ink-3">não tem</span>;
  const n = ls.filter(passa).length;
  if (n) return <><b className="text-success max-sm:block max-sm:text-[14.5px] max-sm:leading-tight">{n.toLocaleString("pt-BR")}</b> <span className="whitespace-nowrap text-ink-3 max-sm:block max-sm:text-[11px] max-sm:leading-tight">de {ls.length.toLocaleString("pt-BR")}</span></>;
  const m = Math.max(...ls.filter((l) => l.margem != null).map((l) => l.margem!));
  return m >= 0 ? <span className="text-danger">mínimo</span> : <span className="whitespace-nowrap text-danger">{sinal(m)}</span>;
}

function Tabela({ titulo, sub, linhas, itens }: { titulo: string; sub: string; linhas: LinhaOutro[]; itens: { nome: string; href: string; serve: (l: LinhaOutro) => boolean }[] }) {
  return (
    <Card>
      <CardHeader titulo={titulo} sub={sub} />
      <table className="w-full table-fixed text-[13px]">
        <thead><tr className="text-[11.5px] text-ink-3"><th className="w-[38%] pb-2 text-left font-medium">Toque para ver</th>{COLUNAS.map((c) => <th key={c.fonte} className="pb-2 text-right font-medium">{c.rotulo}</th>)}</tr></thead>
        <tbody className="tnum">
          {itens.map((i) => {
            const ls = linhas.filter(i.serve);
            return (
              <tr key={i.nome} className="border-t border-line">
                <td className="py-0"><Link href={i.href} className="block py-2.5 pr-1 font-medium leading-snug text-accent-text [overflow-wrap:anywhere] max-[360px]:text-[12px]">{i.nome}</Link></td>
                {COLUNAS.map((c) => <td key={c.fonte} className="py-2.5 pl-1 text-right align-middle"><Celula ls={ls.filter((l) => l.fonte === c.fonte)} /></td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

const ir = (q: string) => `/outros-cursos/cursos/?${q}`;

export function OutrosResumo() {
  const d = useDados(TODAS);
  return (
    <Pagina d={d} titulo="Outros cursos em que eu passaria" sub="Medicina, Direito, Psicologia e todos os cursos fora do seu foco, pela nota do Enem.">
      {(x) => <Resumo {...x} />}
    </Pagina>
  );
}

function Resumo({ linhas, completas, base, notas }: Dados) {
  const [aberto, setAberto] = useState<LinhaOutro | null>(null);
  const r = useMemo(() => {
    const sem50 = linhas.filter((l) => l.fonte !== "p50");
    const sim = sem50.filter(passa);
    const de = (f: Fonte) => sim.filter((l) => l.fonte === f);
    const disputado = (f: Fonte) => ordenarLinhas(de(f).filter((l) => l.publica || l.conhecida), "corte-desc")[0];
    const sp = sim.filter((l) => l.capital && l.uf === "SP");
    const publicas = ordenarGrupos(agrupar(sem50.filter((l) => l.publica && l.ruf?.top), "fac"), "ruf").slice(0, 12);
    return { sem50, sim, de, disputado, sp, publicas, uspPerto: ordenarLinhas(sem50.filter((l) => l.fonte === "usp"), "folga")[0], cursos: new Set(sim.map((l) => l.chaveCurso)).size, spCursos: ordenarGrupos(agrupar(sp, "curso"), "corte-desc").slice(0, 10) };
  }, [linhas]);
  if (!completas) return <Aviso>Digite as cinco notas acima para ver em que cursos você passaria.</Aviso>;
  const destaques = [r.disputado("sisu"), r.uspPerto, r.disputado("p100")].filter((l): l is LinhaOutro => !!l);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat rotulo="Cursos diferentes" valor={r.cursos.toLocaleString("pt-BR")} detalhe="em que você passaria" />
        <Stat rotulo="No Sisu" valor={r.de("sisu").length.toLocaleString("pt-BR")} detalhe="opções, contando cada turno" />
        <Stat rotulo="ProUni 100%" valor={r.de("p100").length.toLocaleString("pt-BR")} detalhe="opções, contando cada turno" />
        <Stat rotulo="São Paulo capital" valor={r.sp.length.toLocaleString("pt-BR")} detalhe={<Link href={ir("cidade=S%C3%A3o+Paulo+%E2%80%93+SP")} className="font-medium text-accent-text">Ver todas</Link>} />
      </div>

      <Tabela titulo="Os mais famosos" sub="Em quantas opções você passa. Em vermelho, quantos pontos faltam para a mais próxima." linhas={r.sem50}
        itens={FAMOSOS.map((nome) => ({ nome, href: ir(`curso=${encodeURIComponent(normalizar(nome))}&como=fac&ver=todos`), serve: (l) => l.chaveCurso === normalizar(nome) }))} />

      <Card padded={false} className="overflow-hidden">
        <div className="p-5 pb-0 md:p-6 md:pb-0"><CardHeader titulo="O mais disputado em que você passa" sub="No Sisu e nas particulares mais conhecidas do ProUni de 100%. Na USP, o mais perto de dar." /></div>
        <div className="divide-y divide-line border-t border-line">{destaques.map((l) => <LinhaItem key={l.id} l={l} titulo="ambos" onAbrir={setAberto} />)}</div>
      </Card>

      <Tabela titulo="Por área" sub="Toque em uma área para ver os cursos." linhas={r.sem50} itens={Object.entries(AREAS_OUTROS).map(([k, nome]) => ({ nome, href: ir(`area=${k}`), serve: (l) => l.area === k }))} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo="São Paulo capital" sub="Os cursos mais disputados em que você passaria lá." />
          <ul className="divide-y divide-line">
            {r.spCursos.map((g) => {
              const t = [...g.passa].sort((a, b) => b.corte - a.corte)[0];
              return (
                <li key={g.chave}>
                  <Link href={ir(`curso=${encodeURIComponent(g.chave)}&cidade=S%C3%A3o+Paulo+%E2%80%93+SP&como=fac`)} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0"><span className="block text-[14px] font-medium text-ink">{g.nome}</span><span className="block text-[12.5px] text-ink-3">{t.ies} · {FONTES[t.fonte]} · corte {numero(t.corte, 1)}</span></span>
                    <Badge tom="sucesso">{g.passa.length} {g.passa.length === 1 ? "opção" : "opções"}</Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <CardHeader titulo="Nas públicas mais bem colocadas" sub="Pela ordem do RUF 2025." />
          <ul className="divide-y divide-line">
            {r.publicas.map((g) => (
              <li key={g.chave}>
                <Link href={`/outros-cursos/faculdades/?fac=${encodeURIComponent(g.chave)}&ver=todos&como=curso`} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0"><span className="flex flex-wrap items-center gap-2 text-[14px] font-medium text-ink">{g.nome} <EtiquetaRuf ruf={g.melhor.ruf} /></span><span className="block text-[12.5px] text-ink-3">{g.passa.length ? "No limite" : "Mais perto"}: {g.melhor.curso} <b className={cx("tnum", (g.melhor.margem ?? 0) >= 0 ? "text-success" : "text-danger")}>{sinal(g.melhor.margem ?? 0)}</b></span></span>
                  {g.passa.length ? <Badge tom="sucesso">{g.passa.length} de {g.linhas.length}</Badge> : <Badge tom="perigo">0 de {g.linhas.length}</Badge>}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/outros-cursos/faculdades/" className="mt-3 inline-block text-[13px] font-medium text-accent-text">Ver todas as faculdades</Link>
        </Card>
      </div>
      <Nota>{notaSisu}{notaUsp}{notaProuni}{notaRegras}</Nota>
      <DetalheOutro l={aberto} base={base} notas={notas} onFechar={() => setAberto(null)} />
    </div>
  );
}
