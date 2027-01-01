"use client";

import { useEffect, useMemo, useState } from "react";
import { FONTE_ENEM_USP_2026_C3 } from "@/data/enemUsp";
import { notasDoSisu } from "@/lib/dominio";
import { useFiltro } from "@/lib/filtroUrl";
import { normalizar, numero } from "@/lib/format";
import { agrupar, carregarOutros, FAMOSOS, RUF_SIGLA, type BaseOutros, type GrupoOutro, type LinhaOutro } from "@/lib/outros";
import { notasCompletas } from "@/lib/sisu";
import { useEstado } from "@/lib/store";
import { NotasCard } from "../NotasCard";
import { Pesos } from "../Pesos";
import { TagRufPublica } from "../TagRuf";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, cx, Input, PageHeader, Segmented, Select, Stat, Vazio } from "../ui";

const POR_VEZ = 20;
const LINHAS = 10;

function Margem({ v, className }: { v: number; className?: string }) {
  return <b className={cx("tnum whitespace-nowrap", v >= 0 ? "text-success" : "text-danger", className)}>{v >= 0 ? "+" : ""}{numero(v, 1)}</b>;
}

export function OutrosCursos() {
  const estado = useEstado();
  const [base, setBase] = useState<BaseOutros | null>(null);
  const [erro, setErro] = useState(false);
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [uf, setUf] = useFiltro<string>("uf", "todos");
  const [modo, setModo] = useFiltro<"passo" | "todos">("ver", "passo", ["passo", "todos"]);
  const [limite, setLimite] = useState(POR_VEZ);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());

  useEffect(() => { carregarOutros().then(setBase).catch(() => setErro(true)); }, []);

  const notas = estado ? notasDoSisu(estado) : null;
  const ufs = useMemo(() => [...new Set(base?.cursos.map((c) => c.uf))].sort(), [base]);
  const grupos = useMemo(
    () => (base && notas ? agrupar(base.cursos.filter((c) => uf === "todos" || c.uf === uf), notas) : []),
    [base, notas, uf],
  );

  if (!estado || !notas) return <Carregando />;
  const completas = notasCompletas(notas);
  const passam = grupos.filter((g) => g.passa.length);
  const q = normalizar(busca);
  const lista = (q || (completas && modo === "passo") ? grupos.filter((g) => (q ? normalizar(g.nome).includes(q) || g.linhas.some((l) => normalizar(l.c.curso).includes(q)) : g.passa.length > 0)) : grupos);
  const maisDisputado = passam.flatMap((g) => g.passa).sort((a, b) => b.c.corte - a.c.corte)[0];
  const alternar = (k: string) => setAbertos((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const procurar = (nome: string) => {
    setBusca(nome);
    setAbertos(new Set([normalizar(nome)]));
    document.getElementById("lista-outros")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageHeader
        kicker="Só por curiosidade"
        titulo="Outros cursos em que eu passaria"
        sub="Medicina, Direito, Psicologia e todos os cursos que não estão no resto do site, comparados com a sua nota do Enem."
      />

      <div className="mb-5"><NotasCard estado={estado} notas={notas} /></div>

      {erro ? <Aviso tom="perigo">Não foi possível carregar os cursos. Recarregue a página.</Aviso> : !base ? <Carregando /> : (
        <div className="space-y-4">
          {completas && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              <Stat rotulo="Cursos diferentes" valor={passam.length} detalhe={`de ${grupos.length}${uf === "todos" ? "" : ` em ${uf}`}`} />
              <Stat rotulo="Universidades" valor={new Set(passam.flatMap((g) => g.passa.map((l) => l.c.ies))).size} detalhe="Onde você passaria em algum" />
              <div className="col-span-2 grid lg:col-span-1">
                <Stat rotulo="O mais disputado que passa" valor={maisDisputado ? maisDisputado.c.ies : "—"} detalhe={maisDisputado ? `${maisDisputado.c.curso} · corte ${numero(maisDisputado.c.corte, 1)}` : "Nenhum ainda"} />
              </div>
            </div>
          )}

          {completas && (
            <Card>
              <CardHeader titulo="Os mais famosos" sub="Toque em um curso para ver as universidades." />
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {FAMOSOS.map((nome) => {
                  const g = grupos.find((x) => x.chave === normalizar(nome));
                  if (!g) return null;
                  return (
                    <li key={nome}>
                      <button type="button" onClick={() => procurar(nome)} className="flex w-full items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2 px-3.5 py-2.5 text-left transition hover:border-line-strong">
                        <span className="min-w-0 text-[14px] font-medium text-ink">{g.nome}</span>
                        <span className="shrink-0 text-[12.5px]"><Resumo g={g} /></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          <div id="lista-outros" className="scroll-mt-20">
            <Card>
              <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                <Input type="search" aria-label="Procurar curso" placeholder="Procurar curso…" value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(POR_VEZ); }} />
                <Select aria-label="Estado" value={uf} onChange={(e) => setUf(e.target.value)}>
                  <option value="todos">Todos os estados</option>
                  {ufs.map((u) => <option key={u} value={u}>{u}</option>)}
                </Select>
              </div>
              {completas && !q && (
                <Segmented<"passo" | "todos">
                  className="mt-3"
                  valor={modo}
                  onChange={(v) => { setModo(v); setLimite(POR_VEZ); }}
                  opcoes={[{ valor: "passo", rotulo: "Onde eu passo" }, { valor: "todos", rotulo: "Todos" }]}
                />
              )}
            </Card>
          </div>

          {lista.length === 0 && <Vazio titulo="Nenhum curso encontrado" texto={q ? "Procure por outro nome ou outro estado." : "Com essas notas, nenhum curso deste filtro dá para passar."} />}
          <ul className="space-y-2.5">
            {lista.slice(0, limite).map((g) => (
              <Grupo key={g.chave} g={g} aberto={abertos.has(g.chave)} onAlternar={() => alternar(g.chave)} completas={completas} />
            ))}
          </ul>
          {lista.length > limite && (
            <div className="flex justify-center"><Button onClick={() => setLimite((n) => n + POR_VEZ)}>Mostrar mais ({lista.length - limite} restantes)</Button></div>
          )}

          <p className="text-[12px] leading-relaxed text-ink-3">
            Corte = nota da última pessoa aprovada na chamada regular do Sisu {base.ano}, em ampla concorrência, com os pesos de {base.ano} de cada curso (relatórios oficiais do MEC). Na USP, é a{" "}
            <a href={FONTE_ENEM_USP_2026_C3} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">3ª chamada do Enem-USP {base.ano}</a> e sua nota usa os pesos de 2027. Valem as mesmas regras do resto do site: sem institutos federais e sem câmpus do interior fora de SP, do RJ e das 50 públicas mais bem colocadas no RUF 2025.
          </p>
        </div>
      )}
    </>
  );
}

function Resumo({ g }: { g: GrupoOutro }) {
  if (g.passa.length) return <Badge tom="sucesso">Passa em {g.passa.length} de {g.linhas.length}</Badge>;
  const m = g.melhor;
  if (!m || m.margem == null) return <span className="text-ink-3">{g.linhas.length} no total</span>;
  return m.margem >= 0 ? <Badge tom="perigo">Abaixo do mínimo</Badge> : <span className="text-ink-2">faltam <b className="tnum text-danger">{numero(-m.margem, 1)}</b></span>;
}

function Grupo({ g, aberto, onAlternar, completas }: { g: GrupoOutro; aberto: boolean; onAlternar: () => void; completas: boolean }) {
  const [tudo, setTudo] = useState(false);
  const linhas = tudo ? g.linhas : g.linhas.slice(0, LINHAS);
  return (
    <li>
      <Card padded={false}>
        <button type="button" onClick={onAlternar} aria-expanded={aberto} className="flex w-full items-center justify-between gap-3 p-4 text-left">
          <span className="min-w-0">
            <span className="block font-display text-[16px] font-semibold text-ink">{g.nome}</span>
            {completas && g.melhor?.margem != null && (
              <span className="mt-0.5 block text-[12.5px] text-ink-3">
                {g.passa.length ? "No limite: " : "Mais perto: "}{g.melhor.c.ies} <Margem v={g.melhor.margem} />
              </span>
            )}
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1 text-[12.5px]">
            <Resumo g={g} />
            <span className="font-medium text-accent-text">{aberto ? "Fechar" : "Ver"}</span>
          </span>
        </button>
        {aberto && (
          <div className="border-t border-line">
            <ul className="divide-y divide-line">{linhas.map((l) => <Linha key={l.c.id} l={l} />)}</ul>
            {g.linhas.length > LINHAS && !tudo && (
              <div className="border-t border-line p-3 text-center"><Button tamanho="sm" variante="fantasma" onClick={() => setTudo(true)}>Ver todas ({g.linhas.length})</Button></div>
            )}
          </div>
        )}
      </Card>
    </li>
  );
}

function Linha({ l }: { l: LinhaOutro }) {
  const { c } = l;
  return (
    <li className="flex items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-ink" title={c.iesNome}>{c.ies}</span>
          <TagRufPublica posicao={RUF_SIGLA.get(c.ies)} />
          <span className="text-[13px] text-ink-2">{c.cidade} – {c.uf}</span>
        </p>
        <p className="mt-0.5 text-[12.5px] text-ink-3">{c.curso} · {c.grau} · {c.turno}{c.chamadaUsp ? " · Enem-USP" : ""}</p>
        <Pesos p={c.pesos} rotulo="Pesos" className="mt-1.5" />
      </div>
      <div className="shrink-0 text-right text-[12.5px] text-ink-3">
        {l.margem != null && <Margem v={l.margem} className="block text-[15px]" />}
        <span className="tnum block">corte {numero(c.corte, 1)}</span>
        {l.sua != null && <span className="tnum block">sua {numero(l.sua, 1)}</span>}
        {!l.ok && <span className="block text-danger">{l.faltas.join(", ")}</span>}
      </div>
    </li>
  );
}
