"use client";

import { useMemo, useState } from "react";
import { AREAS_OUTROS } from "@/lib/areasOutros";
import { copiar } from "@/lib/compartilhar";
import { useFiltro } from "@/lib/filtroUrl";
import { normalizar, numero } from "@/lib/format";
import { agrupar, FAMOSOS, type GrupoOutro, type LinhaOutro } from "@/lib/outros";
import type { CursoOficial } from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import { IconCopy, IconStar } from "./icons";
import { Pesos } from "./Pesos";
import { TagRufPublica } from "./TagRuf";
import { avisar } from "./Toasts";
import { Badge, Button, Card, CardHeader, cx, Input, Segmented, Select, Stat, Vazio } from "./ui";

const POR_VEZ = 20;
const LINHAS = 10;
type Por = "curso" | "ies";

function Margem({ v, className }: { v: number; className?: string }) {
  return <b className={cx("tnum whitespace-nowrap", v >= 0 ? "text-success" : "text-danger", className)}>{v >= 0 ? "+" : ""}{numero(v, 1)}</b>;
}

/** Filtros, resumo e lista do modo azul: serve ao Sisu, à USP e ao ProUni. */
export function ListaOutros({ linhas, por, completas, famosos = false, onAbrir, extra }: {
  linhas: LinhaOutro[];
  por: Por;
  completas: boolean;
  /** Mostra o quadro dos cursos mais procurados. */
  famosos?: boolean;
  /** Abre os detalhes de um curso do Sisu. */
  onAbrir?: (c: CursoOficial) => void;
  /** Filtros próprios da página. */
  extra?: React.ReactNode;
}) {
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [uf, setUf] = useFiltro<string>("uf", "");
  const [cidade, setCidade] = useFiltro<string>("cidade", "");
  const [area, setArea] = useFiltro<string>("area", "");
  const [turno, setTurno] = useFiltro<string>("turno", "");
  const [grau, setGrau] = useFiltro<string>("grau", "");
  const [modo, setModo] = useFiltro<"passo" | "todos">("ver", "passo", ["passo", "todos"]);
  const [limite, setLimite] = useState(POR_VEZ);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const [verFiltros, setVerFiltros] = useState(false);

  const opcoes = useMemo(() => {
    const u = (f: (l: LinhaOutro) => string | undefined, ls = linhas) => [...new Set(ls.map(f))].filter((x): x is string => !!x).sort((a, b) => a.localeCompare(b));
    return { uf: u((l) => l.uf), turno: u((l) => l.turno), grau: u((l) => l.grau), area: new Set(linhas.map((l) => l.area)), cidade: uf ? u((l) => l.cidade, linhas.filter((l) => l.uf === uf)) : [] };
  }, [linhas, uf]);

  const comFiltros = useMemo(
    () => linhas.filter((l) => (!uf || l.uf === uf) && (!cidade || l.cidade === cidade) && (!area || l.area === area) && (!turno || l.turno === turno) && (!grau || l.grau === grau)),
    [linhas, uf, cidade, area, turno, grau],
  );
  const gruposTodos = useMemo(() => agrupar(comFiltros, por), [comFiltros, por]);
  const porCurso = useMemo(() => (famosos ? (por === "curso" ? gruposTodos : agrupar(comFiltros, "curso")) : []), [famosos, por, gruposTodos, comFiltros]);
  const q = normalizar(busca);
  const grupos = useMemo(() => {
    if (!q) return gruposTodos;
    const termos = q.split(/\s+/);
    const achados = agrupar(comFiltros.filter((l) => { const alvo = normalizar(`${l.curso} ${l.ies} ${l.iesNome} ${l.cidade}`); return termos.every((t) => alvo.includes(t)); }), por);
    // "medicina" também acha Medicina Veterinária: o nome igual vem primeiro
    return achados.sort((a, b) => Number(b.chave === q) - Number(a.chave === q));
  }, [q, gruposTodos, comFiltros, por]);

  const passam = gruposTodos.filter((g) => g.passa.length);
  const todasPassa = passam.flatMap((g) => g.passa).sort((a, b) => b.corte - a.corte);
  // sem nenhum aprovado, mostra os que estão mais perto em vez de uma lista vazia
  const nenhum = completas && !q && passam.length === 0 && grupos.length > 0;
  const lista = completas && modo === "passo" && !q && !nenhum ? passam : grupos;
  const nFiltros = [uf, area, turno, grau].filter(Boolean).length;
  const mudar = (f: (v: string) => void) => (v: string) => { f(v); setLimite(POR_VEZ); };
  const limpar = () => { setUf(""); setCidade(""); setArea(""); setTurno(""); setGrau(""); setLimite(POR_VEZ); };
  const alternar = (k: string) => setAbertos((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const procurar = (nome: string) => {
    setBusca(nome);
    setAbertos(new Set([normalizar(nome)]));
    document.getElementById("lista-outros")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const copiarLista = () => {
    const vistos = new Set<string>();
    const top = todasPassa.filter((l) => { const k = `${l.ies}|${l.curso}|${l.cidade}`; return !vistos.has(k) && !!vistos.add(k); });
    copiar([
      "Outros cursos em que eu passaria, do mais disputado para o menos:", "",
      ...top.slice(0, 40).map((l) => `• ${l.curso} · ${l.ies} (${l.cidade}) +${numero(l.margem ?? 0, 1)}`),
      ...(top.length > 40 ? [`…e mais ${top.length - 40}.`] : []),
    ].join("\n"), "Lista copiada. É só colar no WhatsApp.");
  };
  const escondido = verFiltros ? "" : "max-md:hidden";

  return (
    <div className="space-y-4">
      {completas && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat rotulo={por === "curso" ? "Cursos diferentes" : "Faculdades"} valor={passam.length} detalhe={`em que você passaria, de ${gruposTodos.length}`} />
          <Stat
            rotulo="Opções em que passa"
            valor={todasPassa.length.toLocaleString("pt-BR")}
            detalhe={todasPassa.length ? <button type="button" onClick={copiarLista} className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline"><IconCopy size={13} /> Copiar lista</button> : "contando cada curso e turno"}
          />
          <div className="col-span-2 grid">
            <Stat rotulo="O mais disputado que você passa" valor={<span className="text-[22px]">{todasPassa[0] ? todasPassa[0].curso : "Nenhum ainda"}</span>} detalhe={todasPassa[0] && `${todasPassa[0].ies} · ${todasPassa[0].cidade} · corte ${numero(todasPassa[0].corte, 1)}`} />
          </div>
        </div>
      )}

      {famosos && completas && (
        <Card>
          <CardHeader titulo="Os mais famosos" sub="Toque em um curso para ver as faculdades." />
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {FAMOSOS.map((nome) => {
              const g = porCurso.find((x) => x.chave === normalizar(nome));
              return g && (
                <li key={nome}>
                  <button type="button" onClick={() => procurar(nome)} className="flex h-full w-full items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2 px-3.5 py-2.5 text-left transition hover:border-line-strong">
                    <span className="min-w-0 text-[14px] font-medium text-ink">{nome}</span>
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
          <div className="flex gap-2">
            <Input type="search" aria-label="Procurar" placeholder="Curso, faculdade ou cidade" value={busca} onChange={(e) => mudar(setBusca)(e.target.value)} />
            <Button className="shrink-0 md:hidden" onClick={() => setVerFiltros((v) => !v)} aria-expanded={verFiltros}>Filtros{nFiltros ? ` (${nFiltros})` : ""}</Button>
          </div>
          <div className={cx("mt-3 grid grid-cols-2 gap-2 md:flex md:flex-wrap", escondido)}>
            <Select aria-label="Estado" value={uf} onChange={(e) => { setCidade(""); mudar(setUf)(e.target.value); }} className="md:w-auto!">
              <option value="">Todos os estados</option>
              {opcoes.uf.map((u) => <option key={u}>{u}</option>)}
            </Select>
            {uf && (
              <Select aria-label="Cidade" value={cidade} onChange={(e) => mudar(setCidade)(e.target.value)} className="md:w-auto!">
                <option value="">Todas as cidades</option>
                {opcoes.cidade.map((c) => <option key={c}>{c}</option>)}
              </Select>
            )}
            <Select aria-label="Área" value={area} onChange={(e) => mudar(setArea)(e.target.value)} className="md:w-auto!">
              <option value="">Todas as áreas</option>
              {Object.entries(AREAS_OUTROS).filter(([k]) => opcoes.area.has(k)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select aria-label="Turno" value={turno} onChange={(e) => mudar(setTurno)(e.target.value)} className="md:w-auto!">
              <option value="">Todos os turnos</option>
              {opcoes.turno.map((t) => <option key={t}>{t}</option>)}
            </Select>
            {opcoes.grau.length > 1 && (
              <Select aria-label="Grau" value={grau} onChange={(e) => mudar(setGrau)(e.target.value)} className="md:w-auto!">
                <option value="">Todos os graus</option>
                {opcoes.grau.map((g) => <option key={g}>{g}</option>)}
              </Select>
            )}
            {nFiltros > 0 && <button type="button" onClick={limpar} className="min-h-10 px-2 text-left text-[13px] font-medium text-accent-text">Limpar filtros</button>}
          </div>
          {extra && <div className="mt-3 flex flex-wrap items-center gap-2">{extra}</div>}
          {nenhum && <p className="mt-3 text-[13.5px] text-ink-2">Com essas notas e esses filtros, ainda não dá para passar em nenhum. Estes são os que estão mais perto:</p>}
          {completas && !q && !nenhum && (
            <Segmented<"passo" | "todos">
              className="mt-3"
              valor={modo}
              onChange={(v) => { setModo(v); setLimite(POR_VEZ); }}
              opcoes={[{ valor: "passo", rotulo: `Onde eu passo (${passam.length})` }, { valor: "todos", rotulo: `Todos (${gruposTodos.length})` }]}
            />
          )}
        </Card>
      </div>

      {lista.length === 0 && <Vazio titulo="Nada encontrado" texto="Procure por outro nome ou tire algum filtro." />}
      <ul className="space-y-2.5">
        {lista.slice(0, limite).map((g) => (
          <Grupo key={g.chave} g={g} por={por} aberto={abertos.has(g.chave)} onAlternar={() => alternar(g.chave)} completas={completas} onAbrir={onAbrir} />
        ))}
      </ul>
      {lista.length > limite && (
        <div className="flex justify-center"><Button onClick={() => setLimite((n) => n + POR_VEZ)}>Mostrar mais ({lista.length - limite} restantes)</Button></div>
      )}
    </div>
  );
}

function Resumo({ g }: { g: GrupoOutro }) {
  if (g.passa.length) return <Badge tom="sucesso">Passa em {g.passa.length} de {g.linhas.length}</Badge>;
  const m = g.melhor.margem;
  if (m == null) return <span className="text-ink-3">{g.linhas.length} no total</span>;
  return m >= 0 ? <Badge tom="perigo">Abaixo do mínimo</Badge> : <span className="text-ink-2">faltam <b className="tnum text-danger">{numero(-m, 1)}</b></span>;
}

function Grupo({ g, por, aberto, onAlternar, completas, onAbrir }: { g: GrupoOutro; por: Por; aberto: boolean; onAlternar: () => void; completas: boolean; onAbrir?: (c: CursoOficial) => void }) {
  const [tudo, setTudo] = useState(false);
  const m = g.melhor;
  return (
    <li>
      <Card padded={false}>
        <button type="button" onClick={onAlternar} aria-expanded={aberto} className="flex w-full items-center justify-between gap-3 p-4 text-left">
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-[16px] font-semibold text-ink">
              {g.nome}
              {por === "ies" && m.ruf !== undefined && <span className="font-sans"><TagRufPublica posicao={m.ruf ?? undefined} /></span>}
            </span>
            {por === "ies" && m.iesNome !== g.nome && <span className="block text-[12.5px] text-ink-3">{m.iesNome}</span>}
            {completas && m.margem != null && (
              <span className="mt-0.5 block text-[12.5px] text-ink-3">
                {g.passa.length ? "No limite: " : "Mais perto: "}{por === "curso" ? m.ies : m.curso} <Margem v={m.margem} />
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
            <ul className="divide-y divide-line">{(tudo ? g.linhas : g.linhas.slice(0, LINHAS)).map((l) => <Linha key={l.id} l={l} por={por} onAbrir={onAbrir} />)}</ul>
            {g.linhas.length > LINHAS && !tudo && (
              <div className="border-t border-line p-3 text-center"><Button tamanho="sm" variante="fantasma" onClick={() => setTudo(true)}>Ver todas ({g.linhas.length})</Button></div>
            )}
          </div>
        )}
      </Card>
    </li>
  );
}

function Estrela({ id }: { id: number }) {
  const k = String(id);
  const tem = useEstado()?.sisu.favoritos.includes(k) ?? false;
  return (
    <button
      type="button"
      aria-pressed={tem}
      aria-label={tem ? "Tirar da minha lista" : "Salvar na minha lista"}
      onClick={() => {
        atualizar((s) => { s.sisu.favoritos = tem ? s.sisu.favoritos.filter((x) => x !== k) : [...s.sisu.favoritos, k]; });
        avisar(tem ? "Removido da sua lista" : "Salvo em Notas de corte, na Minha lista", tem ? "info" : "estrela");
      }}
      className={cx("-m-1.5 shrink-0 p-1.5 transition active:scale-90", tem ? "text-warn" : "text-ink-3 hover:text-warn")}
    >
      <IconStar size={16} filled={tem} />
    </button>
  );
}

function Linha({ l, por, onAbrir }: { l: LinhaOutro; por: Por; onAbrir?: (c: CursoOficial) => void }) {
  const c = l.sisu;
  return (
    <li className="flex items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {c && <Estrela id={c.id} />}
          <span className="font-semibold text-ink" title={l.iesNome}>{por === "curso" ? l.ies : l.curso}</span>
          {por === "curso" && l.ruf !== undefined && <TagRufPublica posicao={l.ruf ?? undefined} />}
          <span className="text-[13px] text-ink-2">{l.cidade} – {l.uf}</span>
        </p>
        {por === "curso" && l.ruf === undefined && l.iesNome !== l.ies && <p className="mt-0.5 text-[12.5px] text-ink-2">{l.iesNome}</p>}
        <p className="mt-0.5 text-[12.5px] text-ink-3">{por === "curso" && `${l.curso} · `}{l.detalhe}</p>
        {l.pesos && <Pesos p={l.pesos} rotulo={l.rotuloPesos} className="mt-1.5" />}
      </div>
      <div className="shrink-0 text-right text-[12.5px] text-ink-3">
        {l.margem != null && <Margem v={l.margem} className="block text-[15px]" />}
        <span className="tnum block">{l.rotuloCorte} <span className="whitespace-nowrap">{numero(l.corte, 1)}</span></span>
        {l.sua != null && <span className="tnum block">sua {numero(l.sua, 1)}</span>}
        {!l.ok && <span className="block max-w-28 text-danger">{l.faltas.join(", ")}</span>}
        {c && onAbrir && <button type="button" onClick={() => onAbrir(c)} className="-mb-1 min-h-7 font-medium text-accent-text">Detalhes</button>}
      </div>
    </li>
  );
}
