"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { notasDoSisu } from "@/lib/dominio";
import { prenderFoco } from "@/lib/foco";
import { useSaida } from "@/lib/saida";
import { normalizar, numero } from "@/lib/format";
import { carregarOutros, carregarProuni, carregarUsp, linhasProuni, linhasSisu, linhasUsp, ordenarLinhas, passa, type BaseProuni, type CursoUsp, type LinhaOutro } from "@/lib/outros";
import { notasCompletas, type BaseSisu } from "@/lib/sisu";
import { useEstado } from "@/lib/store";
import { ABRIR_BUSCA } from "./BuscaRapida";
import { DetalheOutro } from "./DetalheOutro";
import { IconSearch, IconX } from "./icons";
import { Onde } from "./Onde";
import { sinal } from "./LinhaOutro";
import { cx } from "./ui";

/** Cabe a lista inteira de qualquer faculdade. */
const POR_VEZ = 200;
const EXEMPLOS = ["UFRJ", "UFF", "PUC-SP", "Mackenzie", "Direito", "Psicologia"];

/** Lupa do modo azul: digite a faculdade ou o curso e veja a margem em cada um. */
export function BuscaOutros() {
  const [aberta, setAberta] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const digitando = alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.isContentEditable);
      if (((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !digitando)) {
        e.preventDefault();
        setAberta(true);
      }
    };
    const abrir = () => setAberta(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(ABRIR_BUSCA, abrir);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(ABRIR_BUSCA, abrir);
    };
  }, []);
  return aberta ? <Janela onFechar={() => setAberta(false)} /> : null;
}

const igual = (l: LinhaOutro) => `${l.fonte}|${l.ies}|${l.curso}|${l.cidade}|${l.turno}`;

interface Bases { sisu: BaseSisu; usp: CursoUsp[]; prouni: BaseProuni }

function Janela({ onFechar }: { onFechar: () => void }) {
  const router = useRouter();
  const estado = useEstado();
  const notas = estado ? notasDoSisu(estado) : null;
  const completas = !!notas && notasCompletas(notas);
  const [q, setQ] = useState("");
  const [limite, setLimite] = useState(POR_VEZ);
  const [bases, setBases] = useState<Bases | null>(null);
  const [erro, setErro] = useState(false);
  const [aberto, setAberto] = useState<LinhaOutro | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { saindo, sair } = useSaida(true, onFechar);
  const fecharDetalhe = useCallback(() => setAberto(null), []);

  useEffect(() => {
    input.current?.focus();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    Promise.all([carregarOutros(), carregarUsp(), carregarProuni()]).then(([sisu, usp, prouni]) => setBases({ sisu, usp, prouni })).catch(() => setErro(true));
    return () => { document.body.style.overflow = antes; };
  }, []);

  const linhas = useMemo(
    () => (bases && notas ? [...linhasSisu(bases.sisu, notas), ...linhasUsp(bases.usp, notas), ...linhasProuni(bases.prouni, notas).filter((l) => l.fonte === "p100")] : []),
    [bases, notas],
  );

  const { achados, umaFac } = useMemo(() => {
    const texto = normalizar(q).trim();
    const termos = texto.split(/\s+/).filter(Boolean);
    if (!termos.length) return { achados: [] as LinhaOutro[], umaFac: false };
    // "ufs" é a UFS, e não também a UFSC, a UFSM e a UFSCar
    const siglas = new Set(linhas.map((l) => normalizar(l.ies)));
    const sigla = siglas.has(texto) ? texto : termos.find((t) => siglas.has(t));
    const resto = sigla === texto ? [] : termos.filter((t) => t !== sigla);
    const ls = linhas.filter((l) => (!sigla || normalizar(l.ies) === sigla) && resto.every((t) => l.alvo.includes(t)));
    return { achados: ordenarLinhas(ls, "folga"), umaFac: new Set(ls.map((l) => l.fac)).size === 1 };
  }, [q, linhas]);
  /** Mesmo curso, cidade e turno em dois câmpus: aí o câmpus aparece na linha. */
  const repetidos = useMemo(() => {
    const n = new Map<string, number>();
    for (const l of achados) n.set(igual(l), (n.get(igual(l)) ?? 0) + 1);
    return n;
  }, [achados]);
  const sim = useMemo(() => achados.filter(passa), [achados]);
  const nao = useMemo(() => achados.filter((l) => !passa(l)), [achados]);

  const ir = (chave: "fac" | "curso", l: LinhaOutro) => {
    // a gaveta fecha antes da busca, para a página voltar a rolar
    setAberto(null);
    window.setTimeout(onFechar, 0);
    const valor = chave === "fac" ? l.fac : l.chaveCurso;
    router.push(`/outros-cursos/cursos/?${chave}=${encodeURIComponent(valor.replace(/,/g, "~"))}&como=${chave === "fac" ? "curso" : "fac"}&ver=todos`);
  };

  const bloco = (titulo: string, total: number, ls: LinhaOutro[], cor: string) => ls.length > 0 && (
    <section>
      <h3 className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-3">{titulo} ({total.toLocaleString("pt-BR")})</h3>
      <ul>
        {ls.map((l) => (
          <li key={l.id}>
            <button type="button" onClick={() => setAberto(l)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-surface-2">
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-medium leading-snug text-ink">{l.curso}</span>
                <span className="block text-[12.5px] leading-snug text-ink-3">{!umaFac && `${l.ies} · `}<Onde cidade={l.cidade} uf={l.uf} />{["", repetidos.get(igual(l))! > 1 ? l.campus : null, l.turno, l.fonte === "p100" ? "ProUni 100%" : null].filter((x) => x != null).join(" · ")}</span>
              </span>
              <span className={cx("tnum shrink-0 text-right text-[15px] font-semibold", completas ? cor : "text-ink")}>
                {completas && l.margem != null ? sinal(l.margem) : numero(l.corte, 1)}
                {completas && !l.ok && <span className="block text-[10.5px] font-medium">abaixo do mínimo</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

  const buscou = q.trim().length > 0;
  return (
    <>
      {bases && notas && (
        <DetalheOutro l={aberto} base={bases.sisu} notas={notas} onFechar={fecharDetalhe} onCurso={(l) => ir("curso", l)} onFaculdade={(l) => ir("fac", l)} />
      )}
      <div
        className={cx("fixed inset-0 z-[45] flex items-start justify-center px-3 pt-[max(1rem,calc(env(safe-area-inset-top)+0.75rem))] sm:pt-[9vh]", saindo && "saindo")}
        role="dialog" aria-modal="true" aria-label="Buscar nos outros cursos" inert={!!aberto}
      >
        <div className="gaveta-fundo absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={sair} aria-hidden />
        <div
          className="busca-entrada relative flex max-h-[86dvh] w-full max-w-xl flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-pop sm:max-h-[78vh]"
          onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); sair(); } else prenderFoco(e, e.currentTarget); }}
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-line px-4">
            <IconSearch size={18} className="shrink-0 text-ink-3" />
            <input
              ref={input} value={q} onChange={(e) => { setQ(e.target.value); setLimite(POR_VEZ); }}
              placeholder="Faculdade ou curso" aria-label="Buscar faculdade ou curso"
              className="h-14 w-full min-w-0 bg-transparent text-[16px] text-ink placeholder:text-ink-3" style={{ outline: "none" }}
              autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
            />
            <button type="button" onClick={sair} className="grid size-8 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-surface-2 hover:text-ink" aria-label="Fechar busca"><IconX size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain p-2" aria-live="polite">
            {erro ? <p className="p-4 text-[14px] text-ink-2">Não foi possível carregar os cursos. Recarregue a página.</p>
              : !buscou ? (
                <div className="p-3">
                  <p className="text-[13.5px] leading-relaxed text-ink-2">Digite uma faculdade para ver os cursos dela e a sua margem em cada um. Também dá para digitar um curso.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {EXEMPLOS.map((x) => <button key={x} type="button" onClick={() => { setQ(x); input.current?.focus(); }} className="h-9 rounded-full border border-line px-3.5 text-[13.5px] font-medium text-ink-2 transition hover:border-ink-3 hover:text-ink">{x}</button>)}
                  </div>
                </div>
              ) : !bases ? <div className="skeleton m-2 h-40" />
                : !achados.length ? <p className="p-4 text-[14px] text-ink-2">Nenhum outro curso com “{q.trim()}” nas faculdades do site.</p>
                  : (
                    <>
                      {!completas && <p className="px-3 pt-2 text-[13px] text-ink-2">Coloque suas notas do Enem nesta página para ver a margem. Por enquanto, aparece a nota de corte.</p>}
                      {completas ? bloco("Passaria", sim.length, sim.slice(0, limite), "text-success") : bloco("Notas de corte", achados.length, achados.slice(0, limite), "")}
                      {completas && bloco("Não passaria", nao.length, nao.slice(0, Math.max(0, limite - sim.length)), "text-danger")}
                      {achados.length > limite && <button type="button" onClick={() => setLimite(limite + POR_VEZ)} className="mt-1 h-11 w-full rounded-xl text-[14px] font-medium text-accent-text hover:bg-surface-2">Mostrar mais ({(achados.length - limite).toLocaleString("pt-BR")})</button>}
                    </>
                  )}
          </div>
        </div>
      </div>
    </>
  );
}
