"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AREAS_OUTROS } from "@/lib/areasOutros";
import { copiar } from "@/lib/compartilhar";
import { useFiltro, useFiltroLista, useFiltroSim } from "@/lib/filtroUrl";
import { normalizar, numero } from "@/lib/format";
import { agrupar, FONTES, ORDENS, ordenarGrupos, ordenarLinhas, passa, QUASE, REGIOES, type Fonte, type GrupoOutro, type LinhaOutro, type OrdemOutros } from "@/lib/outros";
import type { BaseSisu } from "@/lib/sisu";
import type { NotasEnem } from "@/lib/types";
import { DetalheOutro } from "./DetalheOutro";
import { Escolher, type OpcaoEscolha } from "./Escolher";
import { IconCopy, IconSearch, IconX } from "./icons";
import { LinhaItem, sinal } from "./LinhaOutro";
import { EtiquetaRuf } from "./TagRuf";
import { Badge, Button, Card, Chip, cx, Input, Segmented, Select, Vazio } from "./ui";

type Como = "curso" | "fac" | "lista";
type Ver = "passo" | "quase" | "todos";
/** Nomes curtos, para os botões caberem em uma linha no celular. */
const CURTO: Record<Fonte, string> = { sisu: "Sisu", usp: "USP", p100: "ProUni 100%", p50: "50%" };
const POR_VEZ = 25;
const LINHAS = 8;

/** Busca, filtros e resultados de todos os outros cursos. Os filtros ficam no endereço. */
export function ExplorarOutros({ linhas, fontes, como: comoPadrao, completas, base, notas }: {
  linhas: LinhaOutro[];
  /** De onde vêm as notas nesta página; a bolsa de 50% só entra quando é marcada. */
  fontes: Fonte[];
  como: Como;
  completas: boolean;
  base: BaseSisu | null;
  notas: NotasEnem;
}) {
  useSearchParams(); // acompanha o endereço quando um link abre esta página já filtrada
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [fonte, setFonte] = useFiltroLista<Fonte>("fonte");
  const [fac, setFac] = useFiltroLista("fac");
  const [curso, setCurso] = useFiltroLista("curso");
  const [uf, setUf] = useFiltroLista("uf");
  const [cidade, setCidade] = useFiltroLista("cidade");
  const [area, setArea] = useFiltroLista("area");
  const [regiao, setRegiao] = useFiltroLista("regiao");
  const [turno, setTurno] = useFiltro<string>("turno", "");
  const [grau, setGrau] = useFiltro<string>("grau", "");
  const [cat, setCat] = useFiltro<string>("tipo", "");
  const [capitais, setCapitais] = useFiltroSim("capitais");
  const [top50, setTop50] = useFiltroSim("top50");
  const [conhecidas, setConhecidas] = useFiltroSim("conhecidas");
  const [ver, setVer] = useFiltro<Ver>("ver", "passo", ["passo", "quase", "todos"]);
  const [como, setComo] = useFiltro<Como>("como", comoPadrao, ["curso", "fac", "lista"]);
  const [ordem, setOrdem] = useFiltro<OrdemOutros>("ordem", "folga", Object.keys(ORDENS) as OrdemOutros[]);
  const [limite, setLimite] = useState(POR_VEZ);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [maisFiltros, setMaisFiltros] = useState(false);
  const [aberto, setAberto] = useState<LinhaOutro | null>(null);

  const q = normalizar(busca);
  /** Cada filtro em separado, para as listas de opções ignorarem só o próprio. */
  const testes = useMemo(() => {
    const termos = q.split(/\s+/).filter(Boolean);
    const padrao = fontes.filter((f) => f !== "p50");
    const t: Record<string, (l: LinhaOutro) => boolean> = {
      fonte: (l) => (fonte.length ? fonte : padrao).includes(l.fonte),
    };
    if (termos.length) t.q = (l) => termos.every((x) => l.alvo.includes(x));
    if (fac.length) t.fac = (l) => fac.includes(l.fac);
    if (curso.length) t.curso = (l) => curso.includes(l.chaveCurso);
    if (uf.length) t.uf = (l) => uf.includes(l.uf);
    if (cidade.length) t.cidade = (l) => cidade.includes(`${l.cidade} – ${l.uf}`);
    if (area.length) t.area = (l) => area.includes(l.area);
    if (regiao.length) t.regiao = (l) => regiao.includes(l.regiao);
    if (turno) t.turno = (l) => l.turno === turno;
    if (grau) t.grau = (l) => l.grau === grau;
    if (cat) t.cat = (l) => l.cat === cat;
    if (capitais) t.capitais = (l) => l.capital;
    if (top50) t.top50 = (l) => !!l.ruf?.top;
    if (conhecidas) t.conhecidas = (l) => l.publica || l.conhecida;
    return t;
  }, [q, fontes, fonte, fac, curso, uf, cidade, area, regiao, turno, grau, cat, capitais, top50, conhecidas]);
  const filtrar = (menos?: string) => { const fs = Object.entries(testes).filter(([k]) => k !== menos).map(([, f]) => f); return linhas.filter((l) => fs.every((f) => f(l))); };
  const filtradas = useMemo(() => { const fs = Object.values(testes); return linhas.filter((l) => fs.every((f) => f(l))); }, [linhas, testes]);

  const passam = useMemo(() => filtradas.filter(passa), [filtradas]);
  const quase = useMemo(() => filtradas.filter((l) => l.ok && l.margem != null && l.margem < 0 && l.margem >= -QUASE), [filtradas]);
  const verReal: Ver = completas ? ver : "todos";
  const visiveis = verReal === "passo" ? passam : verReal === "quase" ? quase : filtradas;
  // sem nenhum aprovado, mostra os mais próximos em vez de uma tela vazia
  const proximos = verReal !== "todos" && visiveis.length === 0 && filtradas.length > 0;
  const mostradas = proximos ? filtradas : visiveis;

  const grupos = useMemo(() => (como === "lista" ? [] : ordenarGrupos(agrupar(mostradas, como), ordem)), [mostradas, como, ordem]);
  const totais = useMemo(() => {
    const m = new Map<string, number>();
    if (como !== "lista") for (const l of filtradas) { const k = como === "curso" ? l.chaveCurso : l.fac; m.set(k, (m.get(k) ?? 0) + 1); }
    return m;
  }, [filtradas, como]);
  const lista = useMemo(() => (como === "lista" ? ordenarLinhas(mostradas, ordem) : []), [mostradas, como, ordem]);
  const nCursos = useMemo(() => new Set(passam.map((l) => l.chaveCurso)).size, [passam]);
  const nFacs = useMemo(() => new Set(passam.map((l) => l.fac)).size, [passam]);

  const mudar = <T,>(f: (v: T) => void) => (v: T) => { f(v); setLimite(POR_VEZ); };
  const alternar = (ls: string[], x: string) => (ls.includes(x) ? ls.filter((y) => y !== x) : [...ls, x]);
  const limpar = () => {
    setBusca(""); setFonte([]); setFac([]); setCurso([]); setUf([]); setCidade([]); setArea([]); setRegiao([]); setTurno(""); setGrau(""); setCat("");
    setCapitais(false); setTop50(false); setConhecidas(false); setLimite(POR_VEZ);
  };

  /** Opções de uma lista, com quantos cursos cada uma tem e em quantos a pessoa passa. */
  const opcoesDe = (filtro: string, chave: (l: LinhaOutro) => string, rotulo: (l: LinhaOutro) => string, sub?: (l: LinhaOutro) => string | undefined) => (): OpcaoEscolha[] => {
    const m = new Map<string, OpcaoEscolha>();
    for (const l of filtrar(filtro)) {
      const k = chave(l);
      const o = m.get(k) ?? { valor: k, rotulo: rotulo(l), sub: sub?.(l), n: 0, passa: completas ? 0 : undefined };
      o.n++;
      if (completas && passa(l)) o.passa!++;
      m.set(k, o);
    }
    return [...m.values()].sort((a, b) => a.rotulo.localeCompare(b.rotulo));
  };
  const nomeCurso = (k: string) => linhas.find((l) => l.chaveCurso === k)?.base ?? k;
  const nomeFac = (k: string) => linhas.find((l) => l.fac === k)?.ies ?? k;
  const unicos = useMemo(() => {
    const u = (f: (l: LinhaOutro) => string | undefined) => [...new Set(linhas.map(f))].filter((x): x is string => !!x).sort();
    return { turno: u((l) => l.turno), grau: u((l) => l.grau), cat: u((l) => l.cat), areas: new Set(linhas.map((l) => l.area)) };
  }, [linhas]);

  const marcados: { texto: string; tirar: () => void }[] = [
    ...fac.map((x) => ({ texto: nomeFac(x), tirar: () => setFac(fac.filter((y) => y !== x)) })),
    ...curso.map((x) => ({ texto: nomeCurso(x), tirar: () => setCurso(curso.filter((y) => y !== x)) })),
    ...uf.map((x) => ({ texto: x, tirar: () => setUf(uf.filter((y) => y !== x)) })),
    ...cidade.map((x) => ({ texto: x, tirar: () => setCidade(cidade.filter((y) => y !== x)) })),
    ...area.map((x) => ({ texto: AREAS_OUTROS[x] ?? x, tirar: () => setArea(area.filter((y) => y !== x)) })),
    ...regiao.map((x) => ({ texto: x, tirar: () => setRegiao(regiao.filter((y) => y !== x)) })),
    ...(turno ? [{ texto: turno, tirar: () => setTurno("") }] : []),
    ...(grau ? [{ texto: grau, tirar: () => setGrau("") }] : []),
    ...(cat ? [{ texto: cat, tirar: () => setCat("") }] : []),
    ...(capitais ? [{ texto: "Só capitais", tirar: () => setCapitais(false) }] : []),
    ...(top50 ? [{ texto: "Top 50 do RUF", tirar: () => setTop50(false) }] : []),
    ...(conhecidas ? [{ texto: "Mais conhecidas", tirar: () => setConhecidas(false) }] : []),
  ];
  const nEscondidos = area.length + regiao.length + [turno, grau, cat, top50, capitais].filter(Boolean).length;
  const spCapital = "São Paulo – SP";

  const irPara = (o: { curso?: string; fac?: string }) => {
    limpar();
    if (o.curso) { setCurso([o.curso]); setComo("fac"); }
    if (o.fac) { setFac([o.fac]); setComo("curso"); }
    setVer("todos");
    setAberto(null);
    window.scrollTo({ top: 0 });
  };
  const copiarLista = () => {
    const vistos = new Set<string>();
    const top = [...passam].sort((a, b) => b.corte - a.corte).filter((l) => { const k = `${l.fac}|${l.curso}|${l.cidade}`; return !vistos.has(k) && !!vistos.add(k); });
    copiar([
      "Outros cursos em que eu passaria:", "",
      ...top.slice(0, 40).map((l) => `• ${l.curso} · ${l.ies} (${l.cidade}, ${FONTES[l.fonte]}) ${sinal(l.margem ?? 0)}`),
      ...(top.length > 40 ? [`…e mais ${top.length - 40}.`] : []),
    ].join("\n"), "Lista copiada. É só colar no WhatsApp.");
  };
  const total = como === "lista" ? lista.length : grupos.length;
  const unidade = como === "lista" ? "opções" : como === "curso" ? "cursos" : "faculdades";

  return (
    <div>
      <Card className="mb-4">
        {fontes.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {fontes.map((f) => {
              const ligadas = fonte.length ? fonte : fontes.filter((x) => x !== "p50");
              const sim = ligadas.includes(f);
              return <Chip key={f} ativo={sim} onClick={() => { const n = sim ? ligadas.filter((x) => x !== f) : [...ligadas, f]; mudar(setFonte)(n); }}>{fontes.length > 2 ? CURTO[f] : FONTES[f]}</Chip>;
            })}
          </div>
        )}
        <div className="relative">
          <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input type="search" aria-label="Procurar" placeholder="Curso, faculdade ou cidade" value={busca} onChange={(e) => mudar(setBusca)(e.target.value)} className="pl-9" />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
          {fontes.some((f) => f !== "usp") && <Escolher rotulo="Faculdade" todos="Todas" valores={fac} onChange={mudar(setFac)} nomeDe={nomeFac} opcoes={opcoesDe("fac", (l) => l.fac, (l) => l.ies, (l) => (l.iesNome !== l.ies ? l.iesNome : undefined))} />}
          <Escolher rotulo="Curso" todos="Todos" valores={curso} onChange={mudar(setCurso)} nomeDe={nomeCurso} opcoes={opcoesDe("curso", (l) => l.chaveCurso, (l) => l.base)} />
          {fontes.some((f) => f !== "usp") && <Escolher rotulo="Estado" todos="Todos" valores={uf} onChange={mudar(setUf)} opcoes={opcoesDe("uf", (l) => l.uf, (l) => l.uf, (l) => l.regiao)} />}
          <Escolher rotulo="Cidade" todos="Todas" valores={cidade} onChange={mudar(setCidade)} opcoes={opcoesDe("cidade", (l) => `${l.cidade} – ${l.uf}`, (l) => `${l.cidade} – ${l.uf}`)} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Chip ativo={cidade.includes(spCapital)} onClick={() => mudar(setCidade)(alternar(cidade, spCapital))}>SP capital</Chip>
          {fontes.includes("p100") && <Chip ativo={conhecidas} onClick={() => mudar(setConhecidas)(!conhecidas)}>Conhecidas</Chip>}
          <Button tamanho="sm" className="h-9!" onClick={() => setMaisFiltros((v) => !v)} aria-expanded={maisFiltros}>{maisFiltros ? "Menos" : `+ Filtros${nEscondidos ? ` (${nEscondidos})` : ""}`}</Button>
        </div>
        {maisFiltros && (
          <div className="mt-3 space-y-3 border-t border-line pt-3">
            <Grupinho titulo="Área">{Object.entries(AREAS_OUTROS).filter(([k]) => unicos.areas.has(k)).map(([k, v]) => <Chip key={k} ativo={area.includes(k)} onClick={() => mudar(setArea)(alternar(area, k))}>{v}</Chip>)}</Grupinho>
            {fontes.some((f) => f !== "usp") && (
              <Grupinho titulo="Região">
                {REGIOES.map((r) => <Chip key={r} ativo={regiao.includes(r)} onClick={() => mudar(setRegiao)(alternar(regiao, r))}>{r}</Chip>)}
                <Chip ativo={capitais} onClick={() => mudar(setCapitais)(!capitais)}>Só capitais</Chip>
                <Chip ativo={top50} onClick={() => mudar(setTop50)(!top50)}>Top 50 do RUF</Chip>
              </Grupinho>
            )}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Select aria-label="Turno" value={turno} onChange={(e) => mudar(setTurno)(e.target.value)}><option value="">Todos os turnos</option>{unicos.turno.map((t) => <option key={t}>{t}</option>)}</Select>
              {unicos.grau.length > 1 && <Select aria-label="Grau" value={grau} onChange={(e) => mudar(setGrau)(e.target.value)}><option value="">Todos os graus</option>{unicos.grau.map((t) => <option key={t}>{t}</option>)}</Select>}
              {unicos.cat.length > 1 && <Select aria-label="Tipo de faculdade" value={cat} onChange={(e) => mudar(setCat)(e.target.value)}><option value="">Públicas e particulares</option>{unicos.cat.map((t) => <option key={t}>{t}</option>)}</Select>}
            </div>
          </div>
        )}
        {marcados.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
            {marcados.map((m) => (
              <button key={m.texto} type="button" onClick={() => { m.tirar(); setLimite(POR_VEZ); }} aria-label={`Tirar filtro ${m.texto}`} className="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-left text-[12.5px] font-medium leading-tight text-accent-text">
                <span className="min-w-0">{m.texto}</span> <IconX size={13} className="shrink-0" />
              </button>
            ))}
            <button type="button" onClick={limpar} className="min-h-8 px-2 text-[13px] font-medium text-ink-2 underline">Limpar tudo</button>
          </div>
        )}
      </Card>

      <div className="mb-3 grid gap-2 md:flex md:flex-wrap md:items-center md:justify-between">
        {completas && (
          <Segmented<Ver> className="max-md:w-full max-md:[&>button]:px-2" valor={ver} onChange={mudar(setVer)} opcoes={[
            { valor: "passo", rotulo: <>Passo <span className="tnum opacity-70">{passam.length.toLocaleString("pt-BR")}</span></> },
            { valor: "quase", rotulo: <>Quase <span className="tnum opacity-70">{quase.length.toLocaleString("pt-BR")}</span></> },
            { valor: "todos", rotulo: <>Todos <span className="tnum opacity-70">{filtradas.length.toLocaleString("pt-BR")}</span></> },
          ]} />
        )}
        <div className="grid grid-cols-2 gap-2 md:flex">
          <Select aria-label="Mostrar por" value={como} onChange={(e) => mudar(setComo)(e.target.value as Como)} className="md:w-auto!">
            <option value="curso">Por curso</option>
            <option value="fac">Por faculdade</option>
            <option value="lista">Lista corrida</option>
          </Select>
          <Select aria-label="Ordenar" value={ordem} onChange={(e) => mudar(setOrdem)(e.target.value as OrdemOutros)} className="md:w-auto!">
            {(Object.keys(ORDENS) as OrdemOutros[]).filter((o) => (o !== "opcoes" || como !== "lista") && (o !== "concorrencia" || fontes.includes("sisu"))).map((o) => <option key={o} value={o}>{ORDENS[o]}</option>)}
          </Select>
        </div>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-[13px] text-ink-3">
        <span>{total.toLocaleString("pt-BR")} {unidade}{completas && passam.length > 0 && ` · você passa em ${nCursos.toLocaleString("pt-BR")} cursos de ${nFacs.toLocaleString("pt-BR")} faculdades`}</span>
        {completas && passam.length > 0 && <button type="button" onClick={copiarLista} className="inline-flex min-h-8 items-center gap-1 font-medium text-accent-text"><IconCopy size={13} /> Copiar lista</button>}
      </div>

      {proximos && <p className="mb-3 px-1 text-[13.5px] text-ink-2">{verReal === "passo" ? "Com essas notas e esses filtros, ainda não dá para passar em nenhum." : `Nenhum a até ${QUASE} pontos do corte.`} Estes são os que estão mais perto:</p>}
      {filtradas.length === 0 && <Vazio titulo="Nada com esses filtros" texto="Tire algum filtro ou procure por outro nome." acao={<Button onClick={limpar}>Limpar filtros</Button>} />}

      {como === "lista" && lista.length > 0 && (
        <Card padded={false} className="divide-y divide-line overflow-hidden">
          {lista.slice(0, limite).map((l) => <LinhaItem key={l.id} l={l} titulo="ambos" onAbrir={setAberto} />)}
        </Card>
      )}
      {como !== "lista" && (
        <ul className="space-y-2.5">
          {grupos.slice(0, limite).map((g) => (
            <Grupo key={g.chave} g={g} por={como} total={totais.get(g.chave) ?? g.linhas.length} completas={completas} ordem={ordem}
              // com um curso ou uma faculdade só, já abre
              aberto={abertos.has(g.chave) !== (grupos.length === 1)}
              onAlternar={() => setAbertos((s) => { const n = new Set(s); if (n.has(g.chave)) n.delete(g.chave); else n.add(g.chave); return n; })} onAbrir={setAberto} />
          ))}
        </ul>
      )}
      {total > limite && <div className="mt-4 flex justify-center"><Button onClick={() => setLimite((n) => n + POR_VEZ)}>Mostrar mais ({(total - limite).toLocaleString("pt-BR")} restantes)</Button></div>}

      <DetalheOutro l={aberto} base={base} notas={notas} onFechar={() => setAberto(null)} onCurso={(l) => irPara({ curso: l.chaveCurso })} onFaculdade={(l) => irPara({ fac: l.fac })} />
    </div>
  );
}

function Grupinho({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return <div><p className="mb-1.5 text-[12px] font-medium text-ink-3">{titulo}</p><div className="flex flex-wrap gap-1.5">{children}</div></div>;
}

function Grupo({ g, por, total, aberto, onAlternar, completas, ordem, onAbrir }: { g: GrupoOutro; por: "curso" | "fac"; total: number; aberto: boolean; onAlternar: () => void; completas: boolean; ordem: OrdemOutros; onAbrir: (l: LinhaOutro) => void }) {
  const [limite, setLimite] = useState(LINHAS);
  const m = g.melhor;
  const cidades = [...new Set(g.linhas.map((l) => l.cidade))];
  const cortes = g.linhas.map((l) => l.corte);
  const menor = Math.min(...cortes), maior = Math.max(...cortes);
  const linhas = aberto ? ordenarLinhas(g.linhas, ordem) : [];
  return (
    <li>
      <Card padded={false} className="overflow-hidden">
        <button type="button" onClick={onAlternar} aria-expanded={aberto} className="block w-full p-4 text-left">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-display text-[16.5px] font-semibold leading-snug text-ink">{g.nome}</span>
            {por === "fac" && <EtiquetaRuf ruf={m.ruf} />}
            {por === "fac" && <Badge tom={m.publica ? "acento" : "neutro"}>{m.publica ? "Pública" : "Particular"}</Badge>}
          </span>
          {por === "fac" && m.iesNome !== g.nome && <span className="mt-0.5 block text-[13px] text-ink-2">{m.iesNome}</span>}
          <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-3">
            {por === "fac" ? `${cidades.slice(0, 3).join(", ")}${cidades.length > 3 ? ` +${cidades.length - 3}` : ""}` : `${new Set(g.linhas.map((l) => l.fac)).size.toLocaleString("pt-BR")} ${new Set(g.linhas.map((l) => l.fac)).size === 1 ? "faculdade" : "faculdades"}`}
            {" · "}{menor === maior ? `corte ${numero(menor, 0)}` : `cortes de ${numero(menor, 0)} a ${numero(maior, 0)}`}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12.5px]">
            {completas && (g.passa.length
              ? <Badge tom="sucesso">Passa em {g.passa.length.toLocaleString("pt-BR")} de {total.toLocaleString("pt-BR")}</Badge>
              : m.margem != null && m.margem >= 0 ? <Badge tom="perigo">Abaixo do mínimo</Badge> : <Badge tom="perigo">Faltam {numero(-(m.margem ?? 0), 1)}</Badge>)}
            {completas && m.margem != null && <span className="text-ink-2">{g.passa.length ? "No limite" : "Mais perto"}: {por === "curso" ? m.ies : m.curso} <b className={cx("tnum", m.margem >= 0 ? "text-success" : "text-danger")}>{sinal(m.margem)}</b></span>}
            <span className="font-medium text-accent-text">{aberto ? "Fechar" : por === "curso" ? "Ver faculdades" : "Ver cursos"}</span>
          </span>
        </button>
        {aberto && (
          <div className="divide-y divide-line border-t border-line">
            {linhas.slice(0, limite).map((l) => <LinhaItem key={l.id} l={l} titulo={por === "curso" ? "fac" : "curso"} onAbrir={onAbrir} />)}
            {linhas.length > limite && <div className="p-3 text-center"><Button tamanho="sm" variante="fantasma" onClick={() => setLimite((n) => n + 30)}>Ver mais ({(linhas.length - limite).toLocaleString("pt-BR")})</Button></div>}
          </div>
        )}
      </Card>
    </li>
  );
}
