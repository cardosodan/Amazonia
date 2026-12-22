"use client";

import { NotasCard } from "../NotasCard";
import { Matricula } from "../Matricula";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { atualizar, useEstado } from "@/lib/store";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { dataCurta, hojeISO, normalizar, numero } from "@/lib/format";
import {
  AREAS, AREAS_NOTAS, type BaseSisu, type CursoOficial, atendeMinimos, carregarBase, chance, concorrenciaAC, corteAC, notaPonderada,
  notasCompletas, porFolga, tendencia,
} from "@/lib/sisu";
import type { NotasEnem } from "@/lib/types";
import { GraficoBarras, GraficoLinhas } from "../charts";
import { IconAlert, IconInfo, IconSearch, IconStar } from "../icons";
import { avisar } from "../Toasts";
import {
  Aviso, Badge, Button, Card, CardHeader, Carregando, Chip, Input, NumberInput, PageHeader, Painel, Segmented, Select, Stat, Vazio, cx,
} from "../ui";

type Aba = "explorar" | "favoritos" | "panorama";
type Ordem = "margem" | "corte-desc" | "corte-asc" | "concorrencia" | "tendencia" | "pesos" | "nome";

const REGIOES = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];
const PAGINA = 40;

function fmtNota(v: number | null | undefined) {
  return v == null ? "—" : numero(v, 1);
}

export function Sisu() {
  const estado = useEstado();
  const [base, setBase] = useState<BaseSisu | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aba, setAba] = useState<Aba>("explorar");
  const params = useSearchParams();
  // a busca rápida (Ctrl+K) abre esta página já filtrada: /sisu/?q=ufrgs civil
  const [busca, setBusca] = useState(() => params.get("q") ?? "");
  const [areas, setAreas] = useState<string[]>([]);
  const [regioes, setRegioes] = useState<string[]>([]);
  const [uf, setUf] = useState("");
  const [turno, setTurno] = useState("");
  const [grau, setGrau] = useState("");
  const [cat, setCat] = useState("");
  const [atuais, setAtuais] = useState(true);
  const [soAlcance, setSoAlcanco] = useState(false);
  const [ordem, setOrdem] = useState<Ordem>("margem");
  const [limite, setLimite] = useState(PAGINA);
  /** No celular os filtros ficam recolhidos para a lista aparecer logo. */
  const [verFiltros, setVerFiltros] = useState(false);
  const [aberto, setAberto] = useState<CursoOficial | null>(null);

  useEffect(() => {
    carregarBase().then(setBase).catch((e) => setErro(String(e)));
  }, []);

  const notas = estado ? notasDoSisu(estado) : null;
  const temNotas = !!notas && notasCompletas(notas);

  const linhas = useMemo(() => {
    if (!base || !notas) return [];
    return base.cursos.map((c) => {
      const corte = corteAC(c);
      const sua = notaPonderada(notas, c.pesos);
      const alvo = corte ?? c.ref?.valor ?? null;
      const margem = sua != null && alvo != null ? sua - alvo : null;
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
  }, [linhas, busca, areas, regioes, uf, turno, grau, cat, atuais, soAlcance, ordem, temNotas, ultimoAno]);

  if (!estado || !notas) return <Carregando />;

  const ufs = base ? [...new Set(base.cursos.map((c) => c.uf))].sort() : [];
  const favoritos = new Set(estado.sisu.favoritos);
  const alternarFav = (id: number) => {
    const k = String(id);
    const tinha = estado.sisu.favoritos.includes(k);
    atualizar((s) => {
      s.sisu.favoritos = s.sisu.favoritos.includes(k) ? s.sisu.favoritos.filter((x) => x !== k) : [...s.sisu.favoritos, k];
    });
    avisar(tinha ? "Removido da sua lista" : "Salvo na sua lista do Sisu", tinha ? "info" : "estrela");
  };

  const nFiltros = areas.length + regioes.length + [uf, turno, grau, cat, soAlcance, !atuais].filter(Boolean).length;
  const limparFiltros = () => { setAreas([]); setRegioes([]); setUf(""); setTurno(""); setGrau(""); setCat(""); setSoAlcanco(false); setAtuais(true); setLimite(PAGINA); };
  const classeFiltro = verFiltros ? "" : "max-md:hidden";

  const resetPagina = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setLimite(PAGINA); };

  return (
    <>
      <PageHeader
        kicker="Pesquisar"
        titulo="Sisu: engenharias e tecnologia"
        sub={
          base
            ? `${base.cursos.filter((c) => c.ult === ultimoAno).length.toLocaleString("pt-BR")} cursos ofertados no Sisu ${ultimoAno}, com pesos oficiais e histórico de notas de corte, vagas e inscritos de ${base.anos[0]} a ${ultimoAno}.`
            : "Carregando a base oficial do Sisu…"
        }
      />

      <NotasCard estado={estado} notas={notas} />

      <div className="mt-5 mb-4">
        <Segmented<Aba>
          valor={aba}
          onChange={setAba}
          opcoes={[
            { valor: "explorar", rotulo: "Explorar cursos" },
            { valor: "favoritos", rotulo: `Minha lista (${estado.sisu.favoritos.length})` },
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
                <Input value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(PAGINA); }} placeholder="Curso, universidade ou cidade (ex.: computação ufrj)" className="pl-9" aria-label="Buscar curso" />
              </div>
              <Select aria-label="Estado" className={classeFiltro} value={uf} onChange={(e) => resetPagina(setUf)(e.target.value)}>
                <option value="">Todos os estados</option>
                {ufs.map((u) => <option key={u} value={u}>{u}</option>)}
              </Select>
              <Select aria-label="Turno" className={classeFiltro} value={turno} onChange={(e) => resetPagina(setTurno)(e.target.value)}>
                <option value="">Todos os turnos</option>
                {["Integral", "Matutino", "Vespertino", "Noturno", "EaD"].map((t) => <option key={t}>{t}</option>)}
              </Select>
              <Select aria-label="Grau" className={classeFiltro} value={grau} onChange={(e) => resetPagina(setGrau)(e.target.value)}>
                <option value="">Todos os graus</option>
                <option value="Bacharelado">Bacharelado</option>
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
            <div className="mt-3 flex items-center justify-between gap-3 md:hidden">
              <Button tamanho="sm" onClick={() => setVerFiltros((v) => !v)} aria-expanded={verFiltros}>{verFiltros ? "Esconder filtros" : `Filtros${nFiltros ? ` (${nFiltros})` : ""}`}</Button>
              {nFiltros > 0 && <button type="button" onClick={limparFiltros} className="min-h-8 text-[13px] font-medium text-accent-text">Limpar</button>}
            </div>
            <div className={cx("mt-3 flex flex-wrap gap-1.5", classeFiltro)}>
              {Object.entries(AREAS).map(([k, v]) => (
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
          <DuasOpcoes linhas={linhas} opcoes={estado.opcoesSisu ?? []} temNotas={temNotas} onAbrir={setAberto} parciais={estado.parciaisSisu ?? {}} />
          <Favoritos linhas={linhas.filter((l) => favoritos.has(String(l.c.id)))} anos={base.anos} onAbrir={setAberto} onFav={alternarFav} temNotas={temNotas} opcoes={estado.opcoesSisu ?? []} />
          <Matricula estado={estado} />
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

function Pesos({ p }: { p: number[] }) {
  const max = Math.max(...p);
  return (
    <span className="inline-flex gap-1">
      {AREAS_NOTAS.map((a, i) => (
        <span key={a.chave} className={cx("tnum rounded-md px-1.5 py-0.5 text-[11px]", p[i] === max ? "bg-accent-soft font-semibold text-accent-text" : "bg-surface-2 text-ink-3")} title={`${a.rotulo}: peso ${p[i]}`}>
          {a.curto} {numero(p[i], p[i] % 1 ? 1 : 0)}
        </span>
      ))}
    </span>
  );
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
          <p className="truncate text-[12.5px] text-ink-3">
            {c.cidade} – {c.uf} · {c.turno} · {c.grau === "Tecnológico" ? "Tecnólogo" : c.grau}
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

function DetalheCurso({ c, base, notas, fav, onFav }: { c: CursoOficial; base: BaseSisu; notas: NotasEnem; fav: boolean; onFav: () => void }) {
  const anos = base.anos.filter((a) => c.h[String(a)]);
  const sua = notaPonderada(notas, c.pesos);
  const corte = corteAC(c) ?? c.ref?.valor ?? null;
  const margem = sua != null && corte != null ? sua - corte : null;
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
          <p className="text-[13px] text-ink-3">{c.campus} · {c.cidade} – {c.uf} ({c.reg}) · {c.cat}</p>
          <p className="text-[13px] text-ink-3">{c.grau} · {c.turno}{c.semestres ? ` · ${c.semestres} semestres` : ""} · código e-MEC {c.id}</p>
        </div>
        <Button variante={fav ? "secundario" : "primario"} tamanho="sm" onClick={onFav}>
          <IconStar size={15} filled={fav} /> {fav ? "Na minha lista" : "Adicionar à lista"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat rotulo={c.ult ? `Corte AC ${c.ult}` : c.ref ? `Corte do ${c.ref.nome}` : "Corte AC"} valor={fmtNota(corte)} />
        <Stat rotulo="Sua nota ponderada" valor={fmtNota(sua)} />
        <Stat rotulo="Margem" valor={margem != null ? `${margem > 0 ? "+" : ""}${numero(margem, 1)}` : "—"} detalhe={margem != null ? <Badge tom={ch.tom}>Chance {ch.rotulo.toLowerCase()}</Badge> : "digite suas notas"} />
        <Stat rotulo="Candidatos por vaga (AC)" valor={concorrenciaAC(c) != null ? numero(concorrenciaAC(c), 1) : "—"} />
      </div>

      {c.v27 && c.v27[0] != null && (
        <Aviso tom={menosVagas || !c.ult || c.p26 ? "alerta" : "info"}>
          <b>Sisu 2027:</b> {c.v27[0]} vagas{ac27 != null ? `, ${ac27} de ampla concorrência` : ""}{c.v27[1] && c.v27[2] ? ` (${c.v27[1]} no 1º semestre e ${c.v27[2]} no 2º)` : ""}.
          {menosVagas && ` Em 2026 eram ${ac26} de ampla: com menos vagas, o corte pode subir.`}
          {!c.ult && c.ref && ` Este curso não estava no Sisu 2026. A referência é o corte do ${c.ref.nome}${c.ref.nome.startsWith("Sisu") ? ", quando as engenharias do câmpus tinham entrada única e a redação pesava menos" : ", a seleção própria da universidade com os mesmos pesos"}. Com poucas vagas de ampla, o corte do Sisu tende a ser mais alto.`}
          {!c.ult && !c.ref && " Este curso não estava no Sisu 2026, então ainda não tem nota de corte."}
          {c.p26 && c.ult === 2026 && ` Os pesos mudaram: em 2026 eram ${c.p26.map((p, i) => `${AREAS_NOTAS[i].curto} ${numero(p, 0)}`).join(", ")}, e o corte de 2026 foi calculado com eles. Trate a margem como aproximada.`}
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

/** Marca (ou desmarca) um curso como 1ª (n = 0) ou 2ª (n = 1) opção do Sisu. */
function definirOpcao(id: number, n: 0 | 1) {
  const k = String(id);
  let marcou = false;
  atualizar((s) => {
    const o = [...(s.opcoesSisu ?? ["", ""])];
    while (o.length < 2) o.push("");
    if (o[n] === k) o[n] = "";
    else {
      if (o[1 - n] === k) o[1 - n] = "";
      o[n] = k;
      marcou = true;
    }
    s.opcoesSisu = o;
  });
  avisar(marcou ? `Marcado como ${n + 1}ª opção` : `${n + 1}ª opção desmarcada`, marcou ? "estrela" : "info");
}

/**
 * Durante a inscrição do Sisu o MEC mostra, uma vez por dia, a nota de corte
 * parcial de cada curso. Aqui você anota esses números para ver a tendência.
 */
function Parciais({ id, sua, lista }: { id: number; sua: number | null; lista: { data: string; nota: number }[] }) {
  const [aberto, setAberto] = useState(false);
  const [valor, setValor] = useState<number | null>(null);
  const hoje = hojeISO();
  const ordenada = [...lista].sort((a, b) => a.data.localeCompare(b.data));
  const ultima = ordenada[ordenada.length - 1];
  const anotar = () => {
    if (valor == null || valor < 300 || valor > 1000) { avisar("Digite uma nota entre 300 e 1000.", "info"); return; }
    atualizar((s) => {
      const p = { ...(s.parciaisSisu ?? {}) };
      p[String(id)] = [...(p[String(id)] ?? []).filter((x) => x.data !== hoje), { data: hoje, nota: valor }];
      s.parciaisSisu = p;
    });
    setValor(null);
    avisar("Nota parcial anotada", "sucesso");
  };
  const apagar = (data: string) => atualizar((s) => {
    const p = { ...(s.parciaisSisu ?? {}) };
    p[String(id)] = (p[String(id)] ?? []).filter((x) => x.data !== data);
    s.parciaisSisu = p;
  });
  const notas = ordenada.map((x) => x.nota);
  const [mn, mx] = [Math.min(...notas), Math.max(...notas)];
  const y = (v: number) => (mx === mn ? 14 : 26 - ((v - mn) / (mx - mn)) * 24);

  return (
    <div className="mt-3 border-t border-line pt-3">
      <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="flex w-full items-center gap-2 text-left text-[12.5px]">
        <span className="min-w-0">
          <span className="block font-medium text-ink-2">Notas parciais do Sisu{ordenada.length ? ` (${ordenada.length})` : ""}</span>
          {ultima && (
            <span className="tnum block text-ink-3">
              Última: {numero(ultima.nota, 2)} em {dataCurta(ultima.data)}
              {sua != null && <> · sua margem <b className={sua >= ultima.nota ? "text-success" : "text-danger"}>{sua >= ultima.nota ? "+" : ""}{numero(sua - ultima.nota, 1)}</b></>}
            </span>
          )}
        </span>
        <span className="ml-auto shrink-0 font-medium text-accent-text">{aberto ? "Fechar" : ordenada.length ? "Ver" : "Anotar"}</span>
      </button>
      {aberto && (
        <div className="mt-2.5 space-y-2.5">
          <p className="text-[12px] leading-relaxed text-ink-3">Na inscrição do Sisu, o site do MEC mostra todo dia a nota de corte parcial. Anote aqui para acompanhar se ela sobe ou desce.</p>
          <div className="flex gap-2">
            <NumberInput value={valor} onChange={setValor} placeholder="Corte parcial de hoje" aria-label="Nota de corte parcial de hoje" className="h-9 min-w-0 flex-1 text-[13.5px]" step="0.01" onKeyDown={(e) => { if (e.key === "Enter") anotar(); }} />
            <Button tamanho="sm" variante="primario" className="h-9" onClick={anotar}>Anotar</Button>
          </div>
          {ordenada.length > 1 && (
            <svg viewBox={`0 0 ${Math.max(1, ordenada.length - 1) * 40} 28`} preserveAspectRatio="none" className="h-8 w-full overflow-visible" role="img" aria-label="Evolução das notas parciais">
              <polyline fill="none" stroke="var(--series-1)" strokeWidth="2" vectorEffect="non-scaling-stroke" points={ordenada.map((x, i) => `${i * 40},${y(x.nota)}`).join(" ")} />
            </svg>
          )}
          {ordenada.length > 0 && (
            <ul className="tnum space-y-1 text-[12.5px]">
              {ordenada.map((x, i) => {
                const dif = i > 0 ? x.nota - ordenada[i - 1].nota : null;
                return (
                  <li key={x.data} className="flex items-center gap-2">
                    <span className="w-14 text-ink-3">{dataCurta(x.data)}</span>
                    <span className="font-semibold text-ink">{numero(x.nota, 2)}</span>
                    {dif != null && <span className={cx(dif > 0 ? "text-danger" : dif < 0 ? "text-success" : "text-ink-3")}>{dif > 0 ? "▲" : dif < 0 ? "▼" : "="} {numero(Math.abs(dif), 2)}</span>}
                    <button type="button" onClick={() => apagar(x.data)} className="ml-auto text-ink-3 hover:text-danger" aria-label={`Apagar a nota de ${dataCurta(x.data)}`}>×</button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function CaixaOpcao({ l, n, temNotas, onAbrir, parciais }: { l: Linha | null; n: 0 | 1; temNotas: boolean; onAbrir: (c: CursoOficial) => void; parciais: { data: string; nota: number }[] }) {
  return (
    <div className={cx("flex min-h-[8.5rem] flex-col rounded-2xl border p-4", l ? "border-line bg-surface" : "border-dashed border-line-strong bg-surface-2/50")}>
      <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-ink-3">{n + 1}ª opção</p>
      {l ? (
        <>
          <button type="button" onClick={() => onAbrir(l.c)} className="mt-1 text-left">
            <span className="font-display block text-[17px] font-semibold leading-snug text-ink hover:underline"><span className="text-accent-text">{l.c.ies}</span> · {l.c.curso}</span>
            <span className="block text-[12.5px] text-ink-3">{l.c.cidade} – {l.c.uf} · {l.c.turno}</span>
          </button>
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-[13px]">
            <span className="tnum text-ink-2">{l.c.ref ? l.c.ref.nome : "Corte"} {fmtNota(l.corte ?? l.c.ref?.valor ?? null)}</span>
            {temNotas && <span className="tnum text-ink-2">· Sua nota {fmtNota(l.sua)}</span>}
            {temNotas && <Badge tom={l.ch.tom}>{l.ch.rotulo}{l.margem != null ? ` (${l.margem > 0 ? "+" : ""}${numero(l.margem, 1)})` : ""}</Badge>}
            <button type="button" onClick={() => definirOpcao(l.c.id, n)} className="ml-auto text-[12.5px] text-ink-3 hover:text-danger">Tirar</button>
          </div>
          <Parciais id={l.c.id} sua={l.sua} lista={parciais} />
        </>
      ) : (
        <p className="mt-2 text-[13px] leading-relaxed text-ink-3">Na tabela abaixo, toque em <b className="text-ink-2">{n + 1}ª</b> no curso que você quer aqui.</p>
      )}
    </div>
  );
}

/** As duas opções do Sisu lado a lado, com uma leitura rápida da estratégia. */
function DuasOpcoes({ linhas, opcoes, temNotas, onAbrir, parciais }: { linhas: Linha[]; opcoes: string[]; temNotas: boolean; onAbrir: (c: CursoOficial) => void; parciais: Record<string, { data: string; nota: number }[]> }) {
  const achar = (k?: string) => (k ? linhas.find((l) => String(l.c.id) === k) ?? null : null);
  const [o1, o2] = [achar(opcoes[0]), achar(opcoes[1])];
  const dicas: { tom: "sucesso" | "alerta" | "info"; texto: string }[] = [];
  const abaixo = temNotas ? [o1, o2].filter((l): l is Linha => !!l && !l.min.ok) : [];
  for (const l of abaixo)
    dicas.push({ tom: "alerta", texto: `${l.c.ies} · ${l.c.curso}: sua nota não chega ao mínimo exigido (${l.min.faltas.join(", ")}). Com isso, o Sisu não deixa concorrer nesse curso, mesmo com a média acima do corte.` });
  if (o1 && o2 && temNotas && !abaixo.length && o1.margem != null && o2.margem != null) {
    if (o1.margem >= 0 && o2.margem >= 0 && o1.corte != null && o2.corte != null && o1.corte < o2.corte)
      dicas.push({ tom: "alerta", texto: `Você passaria nas duas, mas a 1ª opção tem corte menor. Como o Sisu te coloca na 1ª sempre que dá, a 2ª (${o2.c.ies}) nunca seria usada. Se a 2ª é a que você mais quer, troque a ordem.` });
    else if (o1.margem < 0 && o2.margem < 0)
      dicas.push({ tom: "alerta", texto: "Pelo corte do último Sisu, as duas opções estão acima da sua nota. Vale ter pelo menos uma com chance alta." });
    else if (o1.margem < 0 && o2.margem >= 0)
      dicas.push({ tom: "sucesso", texto: "Boa combinação: uma opção de sonho na 1ª e uma com chance na 2ª." });
    else if (o1.margem >= 0)
      dicas.push({ tom: "sucesso", texto: "Pelo corte do último Sisu, você passaria na 1ª opção." });
  }
  if (o1 && o2 && o1.c.pesos.join() !== o2.c.pesos.join())
    dicas.push({ tom: "info", texto: "Os pesos das duas opções são diferentes: a sua nota ponderada muda de um curso para o outro." });

  return (
    <Card className="mb-4">
      <CardHeader titulo="Suas 2 opções do Sisu" sub="No Sisu você escolhe até 2 cursos. Se a nota der para a 1ª, você fica nela; a 2ª só conta se não passar na 1ª." />
      <div className="grid gap-3 md:grid-cols-2">
        <CaixaOpcao l={o1} n={0} temNotas={temNotas} onAbrir={onAbrir} parciais={o1 ? parciais[String(o1.c.id)] ?? [] : []} />
        <CaixaOpcao l={o2} n={1} temNotas={temNotas} onAbrir={onAbrir} parciais={o2 ? parciais[String(o2.c.id)] ?? [] : []} />
      </div>
      {dicas.length > 0 && <div className="mt-3 space-y-2">{dicas.map((d) => <Aviso key={d.texto} tom={d.tom}>{d.texto}</Aviso>)}</div>}
    </Card>
  );
}

function Favoritos({ linhas, anos, onAbrir, onFav, temNotas, opcoes }: { linhas: Linha[]; anos: number[]; onAbrir: (c: CursoOficial) => void; onFav: (id: number) => void; temNotas: boolean; opcoes: string[] }) {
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
                    <p className="text-[12px] text-ink-3">{l.c.cidade} – {l.c.uf} · {l.c.turno}{l.c.ref && ` · corte do ${l.c.ref.nome}: ${numero(l.c.ref.valor, 1)}`}</p>
                  </button>
                  <span className="ml-auto flex shrink-0 gap-1">
                    {([0, 1] as const).map((n) => {
                      const marcado = opcoes[n] === String(l.c.id);
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => definirOpcao(l.c.id, n)}
                          aria-pressed={marcado}
                          aria-label={`${marcado ? "Desmarcar" : "Marcar"} como ${n + 1}ª opção do Sisu`}
                          className={cx("h-7 rounded-full px-2.5 text-[12px] font-semibold transition active:scale-95", marcado ? "bg-ink text-surface" : "border border-line-strong text-ink-2 hover:bg-surface-2")}
                        >
                          {n + 1}ª
                        </button>
                      );
                    })}
                  </span>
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
      <p className="px-4 py-3 text-[12px] text-ink-3">Toque em 1ª ou 2ª para montar as suas 2 opções do Sisu. Uma boa estratégia é combinar uma opção de sonho com uma de chance alta.</p>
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
  const [area, setArea] = useState("cc");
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
              <span className="block truncate text-[12px] text-ink-3">{l.c.cidade} – {l.c.uf} · {l.c.turno}</span>
            </span>
            <span className="tnum text-[14px] font-semibold text-ink">{valor(l)}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
