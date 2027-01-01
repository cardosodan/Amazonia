"use client";

import { NotasCard } from "../NotasCard";
import { Matricula } from "../Matricula";
import { DuasOpcoes, definirOpcao } from "../DuasOpcoes";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFiltro, useFiltroLista, useFiltroSim } from "@/lib/filtroUrl";
import { atualizar, useEstado } from "@/lib/store";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { normalizar, numero } from "@/lib/format";
import {
  AREAS as AREAS_SITE, AREAS_NOTAS, type BaseSisu, type CursoOficial, atendeMinimos, carregarBase, chance, comparar, concorrenciaAC, corteAC, notaPonderada,
  notasCompletas, porFolga, tendencia,
} from "@/lib/sisu";
import { carregarOutros } from "@/lib/outros";
import { itemSisu } from "@/lib/plano";
import type { NotasEnem } from "@/lib/types";
import { GraficoBarras, GraficoLinhas } from "../charts";
import { IconAlert, IconInfo, IconSearch, IconStar } from "../icons";
import { Escolher, type OpcaoEscolha } from "../Escolher";
import { avisar } from "../Toasts";
import { Onde } from "../Onde";
import { useCursosExtras } from "@/lib/planoExtra";
import { Pesos } from "../Pesos";
import {
  Aviso, Badge, Button, Card, CardHeader, Carregando, Chip, Input, PageHeader, Painel, Segmented, Select, Stat, Vazio, cx,
} from "../ui";

type Aba = "explorar" | "favoritos" | "panorama";
type Ordem = "margem" | "corte-desc" | "corte-asc" | "concorrencia" | "tendencia" | "pesos" | "nome";

const REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];
const PAGINA = 40;

function fmtNota(v: number | null | undefined) {
  return v == null ? "—" : numero(v, 1);
}

/** `outros`: modo azul, com os cursos fora do foco (sem as 2 opções do Sisu, que são do modo verde). */
export function Sisu({ outros = false }: { outros?: boolean } = {}) {
  const extras = useCursosExtras();
  const estado = useEstado();
  const [base, setBase] = useState<BaseSisu | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aba, setAba] = useFiltro<Aba>("aba", "explorar", ["explorar", "favoritos", "panorama"]);
  useSearchParams(); // acompanha o endereço quando a busca rápida abre esta mesma página
  // a busca rápida (Ctrl+K) abre esta página já filtrada: /sisu/?q=ufrgs civil
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [areas, setAreas] = useFiltroLista("area");
  const [regioes, setRegioes] = useFiltroLista("regiao");
  const [uf, setUf] = useFiltro<string>("uf", "");
  const [facs, setFacs] = useFiltroLista("fac");
  const [cidades, setCidades] = useFiltroLista("cidade");
  const [turno, setTurno] = useFiltro<string>("turno", "");
  const [grau, setGrau] = useFiltro<string>("grau", "");
  const [cat, setCat] = useFiltro<string>("tipo", "");
  const [atuais, setAtuais] = useFiltroSim("atuais", true);
  const [soAlcance, setSoAlcanco] = useFiltroSim("alcance");
  const [ordem, setOrdem] = useFiltro<Ordem>("ordem", "margem", ["margem", "corte-desc", "corte-asc", "concorrencia", "tendencia", "pesos", "nome"]);
  const [limite, setLimite] = useState(PAGINA);
  /** No celular os filtros ficam recolhidos para a lista aparecer logo. */
  const [verFiltros, setVerFiltros] = useState(false);
  const [aberto, setAberto] = useState<CursoOficial | null>(null);

  useEffect(() => {
    (outros ? carregarOutros : carregarBase)().then(setBase).catch((e) => setErro(String(e)));
  }, [outros]);

  const notas = estado ? notasDoSisu(estado) : null;
  const temNotas = !!notas && notasCompletas(notas);

  const linhas = useMemo(() => {
    if (!base || !notas) return [];
    return base.cursos.map((c) => {
      const corte = corteAC(c);
      const { sua, margem } = comparar(notas, c);
      return { c, corte, sua, margem, conc: concorrenciaAC(c), tend: tendencia(c), ch: chance(margem), min: atendeMinimos(notas, c) };
    });
  }, [base, notas]);

  const ultimoAno = base?.anos[base.anos.length - 1] ?? 2026;

  const filtradas = useMemo(() => {
    const q = normalizar(busca);
    const termos = q.split(/\s+/).filter(Boolean);
    const out = linhas.filter(({ c, margem }) => {
      if (atuais && c.ult !== ultimoAno && !c.v27) return false;
      if (areas.length && !areas.includes(c.area)) return false;
      if (regioes.length && !regioes.includes(c.reg)) return false;
      if (uf && c.uf !== uf) return false;
      if (facs.length && !facs.includes(c.ies)) return false;
      if (cidades.length && !cidades.includes(`${c.cidade} – ${c.uf}`)) return false;
      if (turno && c.turno !== turno) return false;
      if (grau && c.grau !== grau) return false;
      if (cat && c.cat !== cat) return false;
      if (soAlcance && (margem == null || margem < -15)) return false;
      if (termos.length) {
        const alvo = normalizar(`${c.curso} ${c.ies} ${c.iesNome} ${c.cidade} ${c.uf} ${c.campus}`);
        if (!termos.every((t) => alvo.includes(t))) return false;
      }
      return true;
    });
    const cmp: Record<Ordem, (a: (typeof out)[0], b: (typeof out)[0]) => number> = {
      margem: (a, b) => porFolga({ ...a, ok: a.min.ok }, { ...b, ok: b.min.ok }),
      "corte-desc": (a, b) => (b.corte ?? 0) - (a.corte ?? 0),
      "corte-asc": (a, b) => (a.corte ?? 9999) - (b.corte ?? 9999),
      concorrencia: (a, b) => (b.conc ?? 0) - (a.conc ?? 0),
      tendencia: (a, b) => (b.tend?.porAno ?? -999) - (a.tend?.porAno ?? -999),
      // a média simples é a mesma para todos, então a maior ponderada é a dos pesos que mais ajudam
      pesos: (a, b) => (b.sua ?? 0) - (a.sua ?? 0) || (b.margem ?? -999) - (a.margem ?? -999),
      nome: (a, b) => a.c.curso.localeCompare(b.c.curso) || a.c.ies.localeCompare(b.c.ies),
    };
    const ord = (ordem === "margem" || ordem === "pesos") && !temNotas ? "corte-desc" : ordem;
    return out.sort(cmp[ord]);
  }, [linhas, busca, areas, regioes, uf, facs, cidades, turno, grau, cat, atuais, soAlcance, ordem, temNotas, ultimoAno]);

  if (!estado || !notas) return <Carregando />;

  const ufs = base ? [...new Set(base.cursos.map((c) => c.uf))].sort() : [];
  const favoritos = new Set(estado.sisu.favoritos);
  const areasDaBase = base?.areas ?? AREAS_SITE;
  const alternarFav = (id: number) => {
    const k = String(id);
    const tinha = estado.sisu.favoritos.includes(k);
    atualizar((s) => {
      s.sisu.favoritos = s.sisu.favoritos.includes(k) ? s.sisu.favoritos.filter((x) => x !== k) : [...s.sisu.favoritos, k];
    });
    avisar(tinha ? "Removido da sua lista" : "Salvo na sua lista do Sisu", tinha ? "info" : "estrela");
  };

  const nFiltros = areas.length + regioes.length + facs.length + cidades.length + [uf, turno, grau, cat, soAlcance, !atuais].filter(Boolean).length;
  const limparFiltros = () => { setAreas([]); setRegioes([]); setUf(""); setFacs([]); setCidades([]); setTurno(""); setGrau(""); setCat(""); setSoAlcanco(false); setAtuais(true); setLimite(PAGINA); };
  const classeFiltro = verFiltros ? "" : "max-md:hidden";

  const resetPagina = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setLimite(PAGINA); };

  return (
    <>
      <PageHeader
        kicker="Pesquisar"
        titulo={outros ? "Sisu: todos os outros cursos" : "Sisu: engenharias e tecnologia"}
        sub={
          base
            ? `${base.cursos.filter((c) => c.ult === ultimoAno).length.toLocaleString("pt-BR")} cursos ofertados no Sisu ${ultimoAno}, com pesos oficiais e histórico de notas de corte, vagas e inscritos de ${base.anos[0]} a ${ultimoAno}.`
            : "Carregando a base oficial do Sisu…"
        }
        acao={!outros && <Link href="/plano-sisu/" className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface">Escolher meus 2 cursos</Link>}
      />

      <NotasCard estado={estado} notas={notas} />

      <div className="mt-5 mb-4">
        <Segmented<Aba>
          valor={aba}
          onChange={setAba}
          opcoes={[
            { valor: "explorar", rotulo: "Explorar cursos" },
            { valor: "favoritos", rotulo: `Minha lista (${base ? base.cursos.filter((c) => favoritos.has(String(c.id))).length : 0})` },
            { valor: "panorama", rotulo: "Panorama da concorrência" },
          ]}
        />
      </div>

      {erro && <Aviso tom="perigo" icone={<IconAlert size={16} />}>Não consegui carregar a base do Sisu ({erro}). Recarregue a página.</Aviso>}
      {!base && !erro && <div className="skeleton h-96" />}

      {base && aba === "explorar" && (
        <>
          <Card className="mb-4">
            <div className="grid gap-3 md:grid-cols-[1.4fr_repeat(4,1fr)]">
              <div className="relative">
                <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
                <Input value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(PAGINA); }} placeholder={`Curso, universidade ou cidade (ex.: ${outros ? "direito" : "computação"} ufrj)`} className="pl-9" aria-label="Buscar curso" />
              </div>
              <Select aria-label="Estado" className={classeFiltro} value={uf} onChange={(e) => resetPagina(setUf)(e.target.value)}>
                <option value="">Todos os estados</option>
                {ufs.map((u) => <option key={u} value={u}>{u}</option>)}
              </Select>
              <Select aria-label="Turno" className={classeFiltro} value={turno} onChange={(e) => resetPagina(setTurno)(e.target.value)}>
                <option value="">Todos os turnos</option>
                {["Integral", "Matutino", "Vespertino", "Noturno", ...(outros ? [] : ["EaD"])].map((t) => <option key={t}>{t}</option>)}
              </Select>
              <Select aria-label="Grau" className={classeFiltro} value={grau} onChange={(e) => resetPagina(setGrau)(e.target.value)}>
                <option value="">Todos os graus</option>
                <option value="Bacharelado">Bacharelado</option>
                {outros && <option value="Licenciatura">Licenciatura</option>}
                {outros && <option value="Tecnológico">Tecnólogo</option>}
                <option value="Área Básica de Ingresso (ABI)">Área básica (ABI)</option>
              </Select>
              <Select aria-label="Ordenar" value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
                <option value="margem" disabled={!temNotas}>Menor folga primeiro</option>
                <option value="corte-desc">Maior nota de corte</option>
                <option value="corte-asc">Menor nota de corte</option>
                <option value="concorrencia">Mais candidatos/vaga</option>
                <option value="tendencia">Corte subindo mais rápido</option>
                <option value="pesos" disabled={!temNotas}>Pesos que mais te ajudam</option>
                <option value="nome">Nome do curso</option>
              </Select>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:w-1/2">
              <Escolher rotulo="Faculdade" todos="Todas" valores={facs} onChange={resetPagina(setFacs)} opcoes={() => contar(linhas.filter(({ c }) => (!uf || c.uf === uf) && (!cidades.length || cidades.includes(`${c.cidade} – ${c.uf}`))), (c) => c.ies, (c) => c.iesNome, temNotas)} />
              <Escolher rotulo="Cidade" todos="Todas" valores={cidades} onChange={resetPagina(setCidades)} opcoes={() => contar(linhas.filter(({ c }) => (!uf || c.uf === uf) && (!facs.length || facs.includes(c.ies))), (c) => `${c.cidade} – ${c.uf}`, undefined, temNotas)} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 md:hidden">
              <Button tamanho="sm" onClick={() => setVerFiltros((v) => !v)} aria-expanded={verFiltros}>{verFiltros ? "Esconder filtros" : `Filtros${nFiltros ? ` (${nFiltros})` : ""}`}</Button>
              {nFiltros > 0 && <button type="button" onClick={limparFiltros} className="min-h-8 text-[13px] font-medium text-accent-text">Limpar</button>}
            </div>
            <div className={cx("mt-3 flex flex-wrap gap-1.5", classeFiltro)}>
              {Object.entries(areasDaBase).map(([k, v]) => (
                <Chip key={k} ativo={areas.includes(k)} onClick={() => resetPagina(setAreas)(areas.includes(k) ? areas.filter((x) => x !== k) : [...areas, k])}>{v}</Chip>
              ))}
            </div>
            <div className={cx("mt-2 flex flex-wrap items-center gap-1.5", classeFiltro)}>
              {REGIOES.map((r) => (
                <Chip key={r} ativo={regioes.includes(r)} onClick={() => resetPagina(setRegioes)(regioes.includes(r) ? regioes.filter((x) => x !== r) : [...regioes, r])}>{r}</Chip>
              ))}
              <span className="mx-1 h-5 w-px bg-line" />
              <Select aria-label="Tipo de instituição" value={cat} onChange={(e) => resetPagina(setCat)(e.target.value)} className="h-8 w-auto! text-[13px]">
                <option value="">Federal e estadual</option>
                <option value="Pública Federal">Federais</option>
                <option value="Pública Estadual">Estaduais</option>
                <option value="Pública Municipal">Municipais</option>
              </Select>
              <Chip ativo={soAlcance} onClick={() => resetPagina(setSoAlcanco)(!soAlcance)}>Ao meu alcance (≥ −15)</Chip>
              <Chip ativo={!atuais} onClick={() => resetPagina(setAtuais)(!atuais)}>Incluir cursos fora do Sisu {ultimoAno}</Chip>
              {nFiltros > 0 && <button type="button" onClick={limparFiltros} className="px-2 text-[13px] font-medium text-accent-text hover:underline max-md:hidden">Limpar filtros</button>}
            </div>
          </Card>

          <div className="mb-2 flex items-center justify-between gap-4 px-1 text-[13px] text-ink-3">
            <span className="shrink-0">{filtradas.length.toLocaleString("pt-BR")} {filtradas.length === 1 ? "curso" : "cursos"}</span>
            <span>Nota de corte = ampla concorrência, chamada regular {ultimoAno}</span>
          </div>
          {!!base.termos27?.length && (
            <p className="mb-3 px-1 text-[12.5px] leading-relaxed text-ink-3">
              Pesos, mínimos e vagas já de <b>2027</b>, conferidos no termo de adesão: {base.termos27.map((s) => ({ UNB: "UnB", UFPEL: "UFPel", UFSCAR: "UFSCar", UNIFESP: "Unifesp" })[s] ?? s).join(", ")}. As outras ainda mostram {ultimoAno}, até o MEC publicar a planilha de 2027.
            </p>
          )}

          {filtradas.length === 0 ? (
            <Vazio titulo="Nenhum curso com esses filtros" texto="Tente remover algum filtro ou buscar outro termo." />
          ) : (
            <Card padded={false} className="divide-y divide-line overflow-hidden">
              {filtradas.slice(0, limite).map((l) => (
                <LinhaCurso key={l.c.id} l={l} fav={favoritos.has(String(l.c.id))} onFav={() => alternarFav(l.c.id)} onAbrir={() => setAberto(l.c)} temNotas={temNotas} ano={ultimoAno} media={ordem === "pesos" ? mediaEnem(notas) : null} />
              ))}
            </Card>
          )}
          {filtradas.length > limite && (
            <div className="mt-4 flex justify-center">
              <Button onClick={() => setLimite((x) => x + PAGINA)}>Mostrar mais ({(filtradas.length - limite).toLocaleString("pt-BR")} restantes)</Button>
            </div>
          )}
        </>
      )}

      {base && aba === "favoritos" && (
        <>
          {!outros && <DuasOpcoes tipo="sisu" itens={[...base.cursos, ...extras].map((c) => itemSisu(c, notas))} opcoes={estado.opcoesSisu ?? []} parciais={estado.parciaisSisu ?? {}} onAbrir={(i) => setAberto([...base.cursos, ...extras].find((c) => String(c.id) === i.id) ?? null)} vazio={(n) => <>Na tabela abaixo, toque em <b className="text-ink-2">{n}ª</b> no curso que você quer aqui.</>} />}
          <Favoritos linhas={linhas.filter((l) => favoritos.has(String(l.c.id)))} anos={base.anos} onAbrir={setAberto} onFav={alternarFav} temNotas={temNotas} opcoes={outros ? null : estado.opcoesSisu ?? []} />
          {!outros && <Matricula estado={estado} />}
        </>
      )}

      {base && aba === "panorama" && <Panorama base={base} linhas={linhas} temNotas={temNotas} onAbrir={setAberto} />}

      {base && (
        <p className="mt-6 text-[12px] leading-relaxed text-ink-3">
          Fonte: {base.fonte} Base gerada em {base.geradoEm}. As notas de corte são as do fim da chamada regular de cada edição. Cortes passados não garantem o corte futuro.
        </p>
      )}

      <Painel aberto={!!aberto} onFechar={() => setAberto(null)} titulo={aberto ? `${aberto.curso} · ${aberto.ies}` : ""}>
        {aberto && base && (
          <DetalheCurso c={aberto} base={base} notas={notas} fav={favoritos.has(String(aberto.id))} onFav={() => alternarFav(aberto.id)} />
        )}
      </Painel>
    </>
  );
}

type Linha = {
  c: CursoOficial;
  corte: number | null;
  sua: number | null;
  margem: number | null;
  conc: number | null;
  tend: { porAno: number; n: number } | null;
  ch: ReturnType<typeof chance>;
  min: { ok: boolean; faltas: string[] };
};

/** Opções de um filtro com lista, com quantos cursos cada uma tem. */
function contar(ls: Linha[], chave: (c: CursoOficial) => string, sub: ((c: CursoOficial) => string) | undefined, temNotas: boolean): OpcaoEscolha[] {
  const m = new Map<string, OpcaoEscolha>();
  for (const l of ls) {
    const k = chave(l.c);
    const o = m.get(k) ?? { valor: k, rotulo: k, sub: sub?.(l.c), n: 0, passa: temNotas ? 0 : undefined };
    o.n++;
    if (temNotas && l.margem != null && l.margem >= 0 && l.min.ok) o.passa!++;
    m.set(k, o);
  }
  return [...m.values()].sort((a, b) => a.rotulo.localeCompare(b.rotulo));
}

function Tendencia({ t }: { t: Linha["tend"] }) {
  if (!t) return <span className="text-ink-3">—</span>;
  const v = t.porAno;
  const cls = v > 3 ? "text-danger" : v < -3 ? "text-success" : "text-ink-3";
  return <span className={cx("tnum", cls)} title="Tendência linear da nota de corte (ampla concorrência)">{v > 0 ? "▲" : v < 0 ? "▼" : "■"} {numero(Math.abs(v), 1)}/ano</span>;
}

function LinhaCurso({ l, fav, onFav, onAbrir, temNotas, ano, media }: { l: Linha; fav: boolean; onFav: () => void; onAbrir: () => void; temNotas: boolean; ano: number; /** Média simples, para mostrar o efeito dos pesos (só nessa ordenação). */ media?: number | null }) {
  const { c } = l;
  return (
    <div className="flex items-stretch gap-1 transition hover:bg-surface-2/60">
      <button type="button" onClick={onFav} aria-label={fav ? "Remover da minha lista" : "Adicionar à minha lista"} aria-pressed={fav} className={cx("px-3 transition", fav ? "text-warn" : "text-ink-3 hover:text-warn")}>
        <IconStar size={17} filled={fav} />
      </button>
      <button type="button" onClick={onAbrir} className="grid min-w-0 flex-1 gap-2 py-3 pr-4 text-left md:grid-cols-[1fr_auto] md:items-center">
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-semibold text-ink">
            <span className="text-accent-text">{c.ies}</span> · {c.curso}
          </p>
          <p className="text-[12.5px] leading-snug text-ink-3">
            <Onde cidade={c.cidade} uf={c.uf} /> · {c.turno} · {c.grau === "Tecnológico" ? "Tecnólogo" : c.grau}
            {c.ult != null && c.ult !== ano && <span className="text-warn"> · último Sisu: {c.ult}</span>}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Pesos p={c.pesos} />
            {c.ult == null && <span className="text-[12px] text-warn">Novo no Sisu 2027{c.v27?.[3] != null && `: ${c.v27[3]} ${c.v27[3] === 1 ? "vaga" : "vagas"} de ampla`}</span>}
            {l.sua != null && media != null && <span className="tnum text-[12px] font-semibold text-accent-text">pesos: {l.sua >= media ? "+" : ""}{numero(l.sua - media, 1)}</span>}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 text-right md:w-[400px]">
          <div><p className="text-[11px] text-ink-3" title={c.ref?.nome}>{c.ult ? `Corte ${c.ult}` : c.ref ? "Ref. 2026" : "Corte"}</p><p className="tnum text-[14px] font-semibold text-ink">{fmtNota(l.corte ?? c.ref?.valor ?? null)}</p></div>
          <div><p className="text-[11px] text-ink-3">Sua nota</p><p className="tnum text-[14px] font-semibold text-ink">{fmtNota(l.sua)}</p></div>
          <div>
            <p className="text-[11px] text-ink-3">Margem</p>
            {temNotas && l.margem != null ? (
              <div className="flex flex-col items-end">
                <span className={cx("tnum text-[14px] font-semibold", l.margem >= 0 ? "text-success" : "text-danger")}>{l.margem > 0 ? "+" : ""}{numero(l.margem, 1)}</span>
                {!l.min.ok && <span className="text-[10.5px] text-danger" title={l.min.faltas.join(", ")}>abaixo do mínimo</span>}
              </div>
            ) : <p className="text-ink-3">—</p>}
          </div>
          <div><p className="text-[11px] text-ink-3">Cand./vaga</p><p className="tnum text-[14px] text-ink-2">{l.conc != null ? numero(l.conc, 1) : "—"}</p></div>
        </div>
      </button>
    </div>
  );
}

/**
 * Quantos pontos faltam para chegar ao corte, área por área: como a média é
 * ponderada, cada ponto numa área vale peso/soma dos pesos na média.
 */
function QuantoFalta({ falta, pesos, notas, corte }: { falta: number; pesos: number[]; notas: NotasEnem; corte: number | null }) {
  const soma = pesos.reduce((s, p) => s + p, 0);
  const opcoes = AREAS_NOTAS.map((a, i) => {
    const atual = notas[a.chave] ?? 0;
    const precisa = pesos[i] > 0 ? (falta * soma) / pesos[i] : Infinity;
    return { rotulo: a.rotulo, curto: a.curto, precisa, possivel: atual + precisa <= 1000 };
  }).sort((a, b) => a.precisa - b.precisa);
  const max = Math.max(...opcoes.filter((o) => o.possivel).map((o) => o.precisa), falta);
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="font-display text-[15px] font-semibold">Quanto falta para o corte</h3>
      <p className="mt-0.5 text-[13px] text-ink-3">
        Faltam <b className="tnum text-ink">{numero(falta, 1)}</b> pontos na média ponderada{corte != null ? ` para chegar a ${numero(corte, 1)}` : ""}. Dá para chegar lá subindo uma área só, ou um pouco de tudo:
      </p>
      <ul className="mt-3 space-y-2">
        <li className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-[13px] sm:grid-cols-[minmax(0,10rem)_1fr_auto]">
          <span className="font-semibold text-ink">Em todas as áreas</span>
          <span className="h-2 overflow-hidden rounded-full bg-surface-2"><span className="cresce block h-full rounded-full bg-accent" style={{ width: `${(falta / max) * 100}%` }} /></span>
          <span className="tnum font-semibold text-ink">+{numero(falta, 0)} em cada</span>
        </li>
        {opcoes.map((o) => (
          <li key={o.rotulo} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-[13px] sm:grid-cols-[minmax(0,10rem)_1fr_auto]">
            <span className="truncate text-ink-2">Só em <span className="sm:hidden">{o.curto}</span><span className="max-sm:hidden">{o.rotulo}</span></span>
            <span className="h-2 overflow-hidden rounded-full bg-surface-2">
              {o.possivel && <span className="cresce block h-full rounded-full bg-[var(--series-1)]" style={{ width: `${(o.precisa / max) * 100}%` }} />}
            </span>
            <span className={cx("tnum", o.possivel ? "text-ink" : "text-ink-3")}>{o.possivel ? `+${numero(o.precisa, 0)}` : "passaria de 1000"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] text-ink-3">Conta com o corte do último Sisu. O corte do próximo pode subir ou descer.</p>
    </section>
  );
}

export function DetalheCurso({ c, base, notas, fav, onFav }: { c: CursoOficial; base: BaseSisu; notas: NotasEnem; fav: boolean; onFav: () => void }) {
  const anos = base.anos.filter((a) => c.h[String(a)]);
  const { sua, corte, margem } = comparar(notas, c);
  const mudouPeso = !!c.p26 && c.ult === 2026;
  const sua27 = mudouPeso ? notaPonderada(notas, c.pesos) : null;
  const ch = chance(margem);
  const ac26 = c.h["2026"]?.[2];
  const ac27 = c.v27?.[3];
  const menosVagas = ac26 != null && ac27 != null && ac27 < ac26;
  const t = tendencia(c);
  const minimos = atendeMinimos(notas, c);
  const somaPesos = c.pesos.reduce((s, p) => s + p, 0);
  const cortes = anos.map((a) => c.h[String(a)][3]);
  const concs = anos.map((a) => { const l = c.h[String(a)]; return l[2] ? l[4] / l[2] : null; });
  const projecao = t && corte != null && c.ult != null ? corte + t.porAno * (2028 - c.ult) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[14px] text-ink-2">{c.iesNome}</p>
          <p className="text-[13px] text-ink-3">{c.campus} · <Onde cidade={c.cidade} uf={c.uf} /> · {c.cat}</p>
          <p className="text-[13px] text-ink-3">{c.grau} · {c.turno}{c.semestres ? ` · ${c.semestres} semestres` : ""} · código e-MEC {c.id % 1_000_000_000}</p>
        </div>
        <Button variante={fav ? "secundario" : "primario"} tamanho="sm" onClick={onFav}>
          <IconStar size={15} filled={fav} /> {fav ? "Na minha lista" : "Adicionar à lista"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat rotulo={c.ult ? `Corte AC ${c.ult}` : c.ref ? `Corte do ${c.ref.nome}` : "Corte AC"} valor={fmtNota(corte)} />
        <Stat rotulo={mudouPeso ? "Sua nota (pesos de 2026)" : "Sua nota ponderada"} valor={fmtNota(sua)} detalhe={sua27 != null ? `${fmtNota(sua27)} com os de 2027` : undefined} />
        <Stat rotulo="Margem" valor={margem != null ? `${margem > 0 ? "+" : ""}${numero(margem, 1)}` : "—"} detalhe={margem != null ? <Badge tom={ch.tom}>Chance {ch.rotulo.toLowerCase()}</Badge> : "digite suas notas"} />
        <Stat rotulo="Candidatos por vaga (AC)" valor={concorrenciaAC(c) != null ? numero(concorrenciaAC(c), 1) : "—"} />
      </div>

      {c.v27 && c.v27[0] != null && (
        <Aviso tom={menosVagas || !c.ult || c.p26 ? "alerta" : "info"}>
          <b>Sisu 2027:</b> {c.v27[0]} vagas{ac27 != null ? `, ${ac27} de ampla concorrência` : ""}{c.v27[1] && c.v27[2] ? ` (${c.v27[1]} no 1º semestre e ${c.v27[2]} no 2º)` : ""}.
          {menosVagas && ` Em 2026 eram ${ac26} de ampla: com menos vagas, o corte pode subir.`}
          {!c.ult && c.ref && ` Este curso não estava no Sisu 2026. A referência é o corte do ${c.ref.nome}${c.ref.nome.startsWith("Sisu") ? ", quando as engenharias do câmpus tinham entrada única e a redação pesava menos" : ", a seleção própria da universidade com os mesmos pesos"}. Com poucas vagas de ampla, o corte do Sisu tende a ser mais alto.`}
          {!c.ult && !c.ref && " Este curso não estava no Sisu 2026, então ainda não tem nota de corte."}
          {c.p26 && c.ult === 2026 && ` Os pesos mudaram: em 2026 eram ${c.p26.map((p, i) => `${AREAS_NOTAS[i].curto} ${numero(p, 0)}`).join(", ")}, e o corte de 2026 foi calculado com eles. Por isso a margem usa a sua nota com os pesos de 2026. Trate como aproximada.`}
        </Aviso>
      )}

      {!minimos.ok && (
        <Aviso tom="perigo" icone={<IconAlert size={16} />}>Atenção: suas notas não atingem os mínimos deste curso ({minimos.faltas.join(", ")}). Mesmo acima do corte, a inscrição seria indeferida.</Aviso>
      )}

      <section className="rounded-2xl border border-line bg-surface p-4">
        <h3 className="font-display mb-3 text-[15px] font-semibold">Pesos oficiais (Sisu {c.pesosAno}) e sua conta</h3>
        <div className="overflow-x-auto">
          <table className="tabela-cards w-full text-[13.5px] tabela-justa">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="pb-2 font-medium">Área</th>
                <th className="pb-2 text-right font-medium">Peso</th>
                <th className="pb-2 text-right font-medium">Nota mínima</th>
                <th className="pb-2 text-right font-medium">Sua nota</th>
                <th className="pb-2 text-right font-medium">Contribuição</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {AREAS_NOTAS.map((a, i) => {
                const n = notas[a.chave];
                return (
                  <tr key={a.chave} className="border-t border-line">
                    <td className="py-1.5">{a.rotulo}</td>
                    <td data-label="Peso" className="py-1.5 text-right font-semibold">{numero(c.pesos[i], c.pesos[i] % 1 ? 1 : 0)}</td>
                    <td data-label="Mínima" className="py-1.5 text-right text-ink-2">{c.min[i] || "—"}</td>
                    <td data-label="Sua nota" className={cx("py-1.5 text-right", n != null && c.min[i] && n < c.min[i] ? "text-danger" : "")}>{fmtNota(n)}</td>
                    <td data-label="Contribuição" className="py-1.5 text-right text-ink-2">{n != null ? numero((n * c.pesos[i]) / somaPesos, 1) : "—"}</td>
                  </tr>
                );
              })}
              <tr className="border-t border-line-strong font-semibold">
                <td className="py-1.5">Média ponderada</td>
                <td data-label="Soma dos pesos" className="py-1.5 text-right">{numero(somaPesos, somaPesos % 1 ? 1 : 0)}</td>
                <td data-label="Mínima" className="py-1.5 text-right text-ink-2">{c.min[5] ? `média ≥ ${c.min[5]}` : "—"}</td>
                <td className="max-sm:hidden" />
                <td data-label="Sua média" className="py-1.5 text-right">{fmtNota(sua)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {margem != null && margem < 0 && <QuantoFalta falta={-margem} pesos={c.pesos} notas={notas} corte={corte} />}

      {anos.length > 0 && <section className="rounded-2xl border border-line bg-surface p-4">
        <h3 className="font-display text-[15px] font-semibold">Nota de corte da ampla concorrência, {anos[0]}–{anos[anos.length - 1]}</h3>
        {t && (
          <p className="mt-0.5 text-[13px] text-ink-3">
            Tendência: {t.porAno >= 0 ? "+" : ""}{numero(t.porAno, 1)} pontos/ano ({t.n} edições).
            {projecao != null && <> Se a tendência continuar, o corte do Sisu 2028 ficaria perto de <strong className="text-ink">{numero(projecao, 0)}</strong>. É só uma extrapolação, não uma previsão.</>}
          </p>
        )}
        <div className="mt-3">
          <GraficoLinhas
            rotulosX={anos.map(String)}
            series={[{ nome: "Corte AC", cor: "var(--series-1)", valores: cortes }]}
            rotuloAcessivel={`Nota de corte da ampla concorrência de ${c.curso} na ${c.ies} por ano`}
          />
        </div>
        <h3 className="font-display mt-5 text-[15px] font-semibold">Candidatos por vaga (ampla concorrência)</h3>
        <div className="mt-2">
          <GraficoBarras rotulosX={anos.map(String)} valores={concs} rotuloAcessivel={`Candidatos por vaga de ${c.curso} na ${c.ies} por ano`} />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="tabela-cards w-full text-[13px] tabela-justa">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="pb-2 font-medium">Ano</th>
                <th className="pb-2 text-right font-medium">Vagas (total)</th>
                <th className="pb-2 text-right font-medium">Inscrições (total)</th>
                <th className="pb-2 text-right font-medium">Vagas AC</th>
                <th className="pb-2 text-right font-medium">Inscrições AC</th>
                <th className="pb-2 text-right font-medium">Cand./vaga AC</th>
                <th className="pb-2 text-right font-medium">Corte AC</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {[...anos].reverse().map((a) => {
                const l = c.h[String(a)];
                return (
                  <tr key={a} className="border-t border-line">
                    <td className="py-1.5 font-medium">{a}</td>
                    <td data-label="Vagas" className="py-1.5 text-right">{l[0]}</td>
                    <td data-label="Inscrições" className="py-1.5 text-right">{l[1].toLocaleString("pt-BR")}</td>
                    <td data-label="Vagas AC" className="py-1.5 text-right">{l[2]}</td>
                    <td data-label="Inscrições AC" className="py-1.5 text-right">{l[4].toLocaleString("pt-BR")}</td>
                    <td data-label="Cand./vaga AC" className="py-1.5 text-right">{l[2] ? numero(l[4] / l[2], 1) : "—"}</td>
                    <td data-label="Corte AC" className="py-1.5 text-right font-semibold">{fmtNota(l[3])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] text-ink-3">Até 2023 havia duas edições por ano. Aqui aparece só a 1ª, que é a principal. A partir de 2024 a edição passou a ser única.</p>
      </section>}

      {c.m && c.m.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-display mb-1 text-[15px] font-semibold">Todas as modalidades no Sisu {c.ult}</h3>
          <p className="mb-3 text-[13px] text-ink-3">Cotas da Lei 12.711 e ações afirmativas da própria instituição. Bônus regional, quando existe, aparece em %.</p>
          <div className="overflow-x-auto">
            <table className="tabela-cards w-full text-[13px] tabela-justa">
              <thead>
                <tr className="text-left text-[12px] text-ink-3">
                  <th className="pb-2 font-medium">Modalidade</th>
                  <th className="pb-2 text-right font-medium">Vagas</th>
                  <th className="pb-2 text-right font-medium">Inscrições</th>
                  <th className="pb-2 text-right font-medium">Cand./vaga</th>
                  <th className="pb-2 text-right font-medium">Corte</th>
                </tr>
              </thead>
              <tbody className="tnum">
                {c.m.map((m, i) => (
                  <tr key={i} className="border-t border-line align-top">
                    <td className="py-1.5 pr-3 text-ink-2 sm:max-w-[340px]">
                      {base.mods[m[0]]}
                      {m[4] ? <Badge tom="info" className="ml-1">bônus {m[4]}%</Badge> : null}
                    </td>
                    <td data-label="Vagas" className="py-1.5 pl-3 text-right">{m[1]}</td>
                    <td data-label="Inscrições" className="py-1.5 pl-3 text-right">{m[3].toLocaleString("pt-BR")}</td>
                    <td data-label="Cand./vaga" className="py-1.5 pl-3 text-right">{m[1] ? numero(m[3] / m[1], 1) : "—"}</td>
                    <td data-label="Corte" className="py-1.5 pl-3 text-right font-semibold">{m[2] != null ? numero(m[2], 2) : <span className="font-normal text-ink-3">sem corte</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[12px] text-ink-3">&quot;Sem corte&quot; significa que sobraram vagas ou não houve inscritos naquela modalidade.</p>
        </section>
      )}
    </div>
  );
}

function Favoritos({ linhas, anos, onAbrir, onFav, temNotas, opcoes }: { linhas: Linha[]; anos: number[]; onAbrir: (c: CursoOficial) => void; onFav: (id: number) => void; temNotas: boolean; /** 1ª e 2ª opção do Sisu; null = sem os botões. */ opcoes: string[] | null }) {
  if (!linhas.length) {
    return <Vazio icone={<IconStar size={28} />} titulo="Sua lista está vazia" texto="Na aba Explorar, toque na estrela dos cursos que te interessam para comparar lado a lado aqui." />;
  }
  const ordenadas = [...linhas].sort((a, b) => (temNotas ? porFolga({ ...a, ok: a.min.ok }, { ...b, ok: b.min.ok }) : (b.corte ?? 0) - (a.corte ?? 0)));
  const ultimos = anos.slice(-5);
  return (
    <Card padded={false} className="overflow-x-auto">
      <table className="tabela-cards w-full min-w-[860px] text-[13.5px]">
        <thead className="bg-surface-2 text-left text-[12px] text-ink-3">
          <tr>
            <th className="px-4 py-2.5 font-medium">Curso</th>
            {ultimos.map((a) => <th key={a} className="px-2 py-2.5 text-right font-medium">Corte {a}</th>)}
            <th className="px-2 py-2.5 text-right font-medium">Tendência</th>
            <th className="px-2 py-2.5 text-right font-medium">Cand./vaga</th>
            <th className="px-2 py-2.5 text-right font-medium">Sua nota</th>
            <th className="px-4 py-2.5 text-right font-medium">Chance</th>
          </tr>
        </thead>
        <tbody className="tnum">
          {ordenadas.map((l) => (
            <tr key={l.c.id} className="border-t border-line hover:bg-surface-2/60">
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => onFav(l.c.id)} className="text-warn" aria-label="Remover da lista"><IconStar size={15} filled /></button>
                  <button type="button" onClick={() => onAbrir(l.c)} className="min-w-0 text-left">
                    <p className="font-semibold text-ink hover:underline"><span className="text-accent-text">{l.c.ies}</span> · {l.c.curso}</p>
                    <p className="text-[12px] text-ink-3"><Onde cidade={l.c.cidade} uf={l.c.uf} /> · {l.c.turno}{l.c.ref && ` · corte do ${l.c.ref.nome}: ${numero(l.c.ref.valor, 1)}`}</p>
                  </button>
                  {opcoes && <span className="ml-auto flex shrink-0 gap-1">
                    {([0, 1] as const).map((n) => {
                      const marcado = opcoes[n] === String(l.c.id);
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => definirOpcao("sisu", String(l.c.id), n)}
                          aria-pressed={marcado}
                          aria-label={`${marcado ? "Desmarcar" : "Marcar"} como ${n + 1}ª opção do Sisu`}
                          className={cx("h-7 rounded-full px-2.5 text-[12px] font-semibold transition active:scale-95", marcado ? "bg-ink text-surface" : "border border-line-strong text-ink-2 hover:bg-surface-2")}
                        >
                          {n + 1}ª
                        </button>
                      );
                    })}
                  </span>}
                </div>
              </td>
              {ultimos.map((a) => <td key={a} data-label={`Corte ${a}`} className="px-2 py-2.5 text-right text-ink-2">{fmtNota(l.c.h[String(a)]?.[3])}</td>)}
              <td data-label="Tendência" className="px-2 py-2.5 text-right"><Tendencia t={l.tend} /></td>
              <td data-label="Cand./vaga" className="px-2 py-2.5 text-right text-ink-2">{l.conc != null ? numero(l.conc, 1) : "—"}</td>
              <td data-label="Sua nota" className="px-2 py-2.5 text-right font-semibold">{fmtNota(l.sua)}</td>
              <td data-label="Chance" data-full className="px-4 py-2.5 text-right">
                {temNotas ? <Badge tom={l.ch.tom}>{l.ch.rotulo}{l.margem != null ? ` (${l.margem > 0 ? "+" : ""}${numero(l.margem, 0)})` : ""}</Badge> : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {opcoes && <p className="px-4 py-3 text-[12px] text-ink-3">Toque em 1ª ou 2ª para montar as suas 2 opções do Sisu. Uma boa estratégia é combinar uma opção de sonho com uma de chance alta.</p>}
    </Card>
  );
}

function mediana(v: number[]) {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function Panorama({ base, linhas, temNotas, onAbrir }: { base: BaseSisu; linhas: Linha[]; temNotas: boolean; onAbrir: (c: CursoOficial) => void }) {
  const AREAS = base.areas ?? AREAS_SITE;
  const [area, setArea] = useState(base.areas ? Object.keys(base.areas)[0] : "cc");
  const ultimo = base.anos[base.anos.length - 1];
  const daArea = base.cursos.filter((c) => c.area === area);

  const porAno = base.anos.map((a) => {
    const cortes = daArea.map((c) => c.h[String(a)]?.[3]).filter((x): x is number => x != null);
    let insc = 0, vagas = 0;
    for (const c of daArea) { const l = c.h[String(a)]; if (l) { insc += l[4]; vagas += l[2]; } }
    return { a, med: mediana(cortes), conc: vagas ? insc / vagas : null, n: cortes.length };
  });

  const resumoAreas = Object.entries(AREAS).map(([k, v]) => {
    const ls = linhas.filter((l) => l.c.area === k && l.c.ult === ultimo);
    const cortes = ls.map((l) => l.corte).filter((x): x is number => x != null);
    const alcance = ls.filter((l) => l.margem != null && l.margem >= 0 && l.min.ok).length;
    const pond = ls.map((l) => l.sua).filter((x): x is number => x != null);
    return { k, v, n: ls.length, med: mediana(cortes), alcance, pond: pond.length ? pond.reduce((s, x) => s + x, 0) / pond.length : null };
  }).filter((r) => r.n > 0);

  const top = linhas.filter((l) => l.c.ult === ultimo && l.c.area === area && l.conc != null).sort((a, b) => (b.conc ?? 0) - (a.conc ?? 0)).slice(0, 8);
  const maisDificeis = linhas.filter((l) => l.c.ult === ultimo && l.c.area === area && l.corte != null).sort((a, b) => (b.corte ?? 0) - (a.corte ?? 0)).slice(0, 8);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader titulo="Por área" sub={temNotas ? "Quantos cursos estão ao seu alcance hoje (margem ≥ 0 e mínimos atendidos) e quanto sua nota rende com os pesos de cada área." : "Digite suas notas acima para ver quantos cursos estão ao seu alcance em cada área."} />
        <div className="overflow-x-auto">
          <table className="tabela-cards w-full min-w-[620px] text-[13.5px] tabela-justa">
            <thead className="text-left text-[12px] text-ink-3">
              <tr>
                <th className="pb-2 font-medium">Área</th>
                <th className="pb-2 text-right font-medium">Cursos no Sisu {ultimo}</th>
                <th className="pb-2 text-right font-medium">Corte mediano (AC)</th>
                <th className="pb-2 text-right font-medium">Sua nota média nos pesos da área</th>
                <th className="pb-2 text-right font-medium">Ao seu alcance</th>
              </tr>
            </thead>
            <tbody className="tnum">
              {resumoAreas.map((r) => (
                <tr key={r.k} className="border-t border-line">
                  <td className="py-2"><button type="button" className={cx("text-left hover:underline", r.k === area && "font-semibold text-accent-text")} onClick={() => setArea(r.k)}>{r.v}</button></td>
                  <td data-label={`Cursos ${ultimo}`} className="py-2 text-right">{r.n}</td>
                  <td data-label="Corte mediano" className="py-2 text-right">{fmtNota(r.med)}</td>
                  <td data-label="Sua nota (pesos)" className="py-2 text-right">{fmtNota(r.pond)}</td>
                  <td data-label="Ao alcance" className="py-2 text-right font-semibold">{temNotas ? `${r.alcance} (${Math.round((r.alcance / r.n) * 100)}%)` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {Object.entries(AREAS).map(([k, v]) => <Chip key={k} ativo={area === k} onClick={() => setArea(k)}>{v}</Chip>)}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo={`${AREAS[area]}: corte mediano por ano`} sub="Mediana das notas de corte da ampla concorrência entre todos os cursos da área" />
          <GraficoLinhas
            rotulosX={porAno.map((p) => String(p.a))}
            series={[{ nome: "Corte mediano", cor: "var(--series-1)", valores: porAno.map((p) => p.med) }]}
            rotuloAcessivel={`Nota de corte mediana de ${AREAS[area]} por ano`}
          />
        </Card>
        <Card>
          <CardHeader titulo={`${AREAS[area]}: candidatos por vaga`} sub="Total de inscrições na ampla concorrência ÷ vagas da ampla concorrência" />
          <GraficoBarras rotulosX={porAno.map((p) => String(p.a))} valores={porAno.map((p) => p.conc)} cor="var(--series-2)" rotuloAcessivel={`Candidatos por vaga em ${AREAS[area]} por ano`} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo="Maiores notas de corte" sub={`Sisu ${ultimo}, ampla concorrência`} />
          <Ranking linhas={maisDificeis} valor={(l) => fmtNota(l.corte)} onAbrir={onAbrir} />
        </Card>
        <Card>
          <CardHeader titulo="Mais concorridos" sub={`Candidatos por vaga, Sisu ${ultimo}`} />
          <Ranking linhas={top} valor={(l) => `${numero(l.conc, 1)}×`} onAbrir={onAbrir} />
        </Card>
      </div>

      <Aviso icone={<IconInfo size={16} />}>
        Como ler candidatos por vaga: cada candidato pode se inscrever em 2 opções e trocar de curso todo dia durante a inscrição, então o número inclui muita gente sem chance real. Compare cursos entre si e com os anos anteriores, e use a nota de corte como referência principal.
      </Aviso>
    </div>
  );
}

function Ranking({ linhas, valor, onAbrir }: { linhas: Linha[]; valor: (l: Linha) => string; onAbrir: (c: CursoOficial) => void }) {
  return (
    <ol className="space-y-1">
      {linhas.map((l, i) => (
        <li key={l.c.id}>
          <button type="button" onClick={() => onAbrir(l.c)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-surface-2">
            <span className="tnum w-5 text-right text-[12px] text-ink-3">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium text-ink"><span className="text-accent-text">{l.c.ies}</span> · {l.c.curso}</span>
              <span className="block text-[12px] leading-snug text-ink-3"><Onde cidade={l.c.cidade} uf={l.c.uf} /> · {l.c.turno}</span>
            </span>
            <span className="tnum text-[14px] font-semibold text-ink">{valor(l)}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
