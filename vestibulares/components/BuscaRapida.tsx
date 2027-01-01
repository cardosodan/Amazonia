"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ComponentType, type SVGProps } from "react";
import { EXAMES } from "@/data/exames";
import { INSTITUICOES, seloInstituicao } from "@/data/instituicoes";
import { prenderFoco } from "@/lib/foco";
import { useSaida } from "@/lib/saida";
import { normalizar } from "@/lib/format";
import { useEstado } from "@/lib/store";
import { definirTema, useTemaEfetivo } from "@/lib/tema";
import { compartilharSite } from "@/lib/compartilhar";
import { Badge, cx } from "./ui";
import {
  IconBuilding, IconCornerDownLeft, IconList, IconMoon, IconSearch, IconShare, IconSun, IconTarget, IconX,
} from "./icons";

type Icone = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

export interface ItemNav {
  href: string;
  rotulo: string;
  icone: Icone;
  /** palavras que também acham a página */
  chaves?: string;
}

interface Resultado {
  id: string;
  grupo: string;
  titulo: string;
  sub?: string;
  icone: Icone;
  selo?: { rotulo: string; tom: "acento" | "roxo" | "neutro" | "info" };
  alvo: string;
  /** texto em que a busca procura */
  texto: string;
  acao?: () => void;
}

/** Evento para abrir a busca de qualquer lugar (botões do topo e da barra lateral). */
export const ABRIR_BUSCA = "rumo:abrir-busca";
export function abrirBusca() {
  window.dispatchEvent(new Event(ABRIR_BUSCA));
}

export function BuscaRapida({ nav }: { nav: readonly ItemNav[] }) {
  const [aberta, setAberta] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement | null;
      const digitando = alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setAberta((v) => !v);
      } else if (e.key === "/" && !digitando) {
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
  if (!aberta) return null;
  return <Janela nav={nav} onFechar={() => setAberta(false)} />;
}

function Janela({ nav, onFechar }: { nav: readonly ItemNav[]; onFechar: () => void }) {
  const router = useRouter();
  const estado = useEstado();
  const tema = useTemaEfetivo();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const lista = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { saindo, sair } = useSaida(true, onFechar);

  useEffect(() => {
    input.current?.focus();
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = antes; };
  }, []);

  const todos = useMemo<Resultado[]>(() => {
    const out: Resultado[] = [];
    for (const n of nav) {
      out.push({ id: `p:${n.href}`, grupo: "Páginas", titulo: n.rotulo, icone: n.icone, alvo: n.href + (n.href === "/" ? "" : "/"), texto: `${n.rotulo} ${n.chaves ?? ""}` });
    }
    out.push({
      id: "a:tema",
      grupo: "Ações",
      titulo: tema === "escuro" ? "Usar tema claro" : "Usar tema escuro",
      icone: tema === "escuro" ? IconSun : IconMoon,
      alvo: "",
      texto: "tema escuro claro modo noturno dark light cor",
      acao: () => definirTema(tema === "escuro" ? "claro" : "escuro"),
    });
    out.push({
      id: "a:compartilhar",
      grupo: "Ações",
      titulo: "Mandar o site para um amigo",
      icone: IconShare,
      alvo: "",
      texto: "compartilhar enviar amigo whatsapp link convidar",
      acao: () => { compartilharSite(); },
    });
    for (const i of INSTITUICOES) {
      out.push({
        id: `f:${i.id}`,
        grupo: "Faculdades",
        titulo: i.sigla,
        sub: `${i.nome !== i.sigla ? `${i.nome} · ` : ""}${i.cidade}${i.regiao !== "Exterior" ? ` – ${i.uf}` : ""}`,
        icone: IconBuilding,
        selo: seloInstituicao(i),
        alvo: `/inscricoes/?f=${encodeURIComponent(i.id)}`,
        texto: `${i.sigla} ${i.nome} ${i.cidade} ${i.uf} ${i.cursos.join(" ")}`,
      });
    }
    const exames = [...EXAMES, ...(estado?.examesCustom ?? [])];
    for (const e of exames) {
      const acomp = estado?.acompanhamentos[e.id];
      out.push({
        id: `v:${e.id}`,
        grupo: "Vestibulares",
        titulo: e.nome,
        sub: acomp ? `Você acompanha · ${e.instituicao}` : e.instituicao,
        icone: IconList,
        alvo: `/vestibulares/?id=${encodeURIComponent(e.id)}`,
        texto: `${e.nome} ${e.instituicao} ${e.cidades.join(" ")} ${e.cursos.join(" ")}`,
      });
    }
    return out;
  }, [nav, estado, tema]);

  const resultados = useMemo(() => {
    const termos = normalizar(q).split(/\s+/).filter(Boolean);
    if (!termos.length) {
      return todos.filter((r) => r.grupo === "Páginas" || r.grupo === "Ações");
    }
    const pontuados = todos
      .map((r) => {
        const alvo = normalizar(r.texto);
        if (!termos.every((t) => alvo.includes(t))) return null;
        const tit = normalizar(r.titulo);
        // título que começa com o termo vem primeiro
        const pts = (tit.startsWith(termos[0]) ? 0 : tit.includes(termos[0]) ? 1 : 2) + (r.grupo === "Páginas" ? 0 : 0.5);
        return { r, pts };
      })
      .filter((x): x is { r: Resultado; pts: number } => !!x)
      .sort((a, b) => a.pts - b.pts);
    const grupos = ["Páginas", "Ações", "Faculdades", "Vestibulares"];
    const out = grupos.flatMap((g) => pontuados.filter((p) => p.r.grupo === g).slice(0, g === "Páginas" ? 5 : 7).map((p) => p.r));
    // sempre dá para procurar o texto nas notas de corte do Sisu
    out.push({
      id: "s:busca",
      grupo: "Notas de corte",
      titulo: `Procurar “${q.trim()}” no Sisu`,
      sub: "Cursos, campi e notas de corte de 2019 a 2026",
      icone: IconTarget,
      alvo: `/sisu/?q=${encodeURIComponent(q.trim())}`,
      texto: "",
    });
    return out;
  }, [q, todos]);

  const atual = Math.min(sel, resultados.length - 1);

  useEffect(() => {
    lista.current?.querySelector(`[data-i="${atual}"]`)?.scrollIntoView({ block: "nearest" });
  }, [atual]);

  function escolher(r: Resultado | undefined) {
    if (!r) return;
    onFechar();
    if (r.acao) r.acao();
    else router.push(r.alvo);
  }

  function onKey(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((atual + 1) % resultados.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel((atual - 1 + resultados.length) % resultados.length); }
    else if (e.key === "Enter") { e.preventDefault(); escolher(resultados[atual]); }
    else if (e.key === "Escape") { e.preventDefault(); sair(); }
    else prenderFoco(e, e.currentTarget);
  }

  let grupoAnterior = "";
  return (
    <div className={cx("fixed inset-0 z-[60] flex items-start justify-center px-3 pt-[max(9vh,calc(env(safe-area-inset-top)+0.75rem))] sm:pt-[12vh]", saindo && "saindo")} role="dialog" aria-modal="true" aria-label="Busca rápida">
      <div className="gaveta-fundo absolute inset-0 bg-black/55 backdrop-blur-[3px]" onClick={sair} aria-hidden />
      <div className="busca-entrada relative flex max-h-[min(560px,78vh)] w-full max-w-xl flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-pop" onKeyDown={onKey}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          <IconSearch size={18} className="shrink-0 text-ink-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            placeholder="Buscar página, faculdade, vestibular ou curso…"
            className="h-14 w-full min-w-0 bg-transparent text-[15.5px] text-ink placeholder:text-ink-3"
            style={{ outline: "none" }}
            aria-label="Buscar"
            aria-controls="busca-resultados"
            aria-activedescendant={resultados[atual] ? `busca-${atual}` : undefined}
            role="combobox"
            aria-expanded
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" onClick={sair} className="grid size-8 shrink-0 place-items-center rounded-full text-ink-3 transition hover:bg-surface-2 hover:text-ink" aria-label="Fechar busca">
            <IconX size={16} />
          </button>
        </div>
        <div ref={lista} id="busca-resultados" role="listbox" className="flex-1 overflow-y-auto overscroll-contain p-2">
          {resultados.map((r, i) => {
            const cabecalho = r.grupo !== grupoAnterior ? r.grupo : null;
            grupoAnterior = r.grupo;
            const Icone = r.icone;
            return (
              <div key={r.id}>
                {cabecalho && <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-3 first:pt-1">{cabecalho}</p>}
                <button
                  type="button"
                  id={`busca-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === atual}
                  onMouseMove={() => i !== atual && setSel(i)}
                  onClick={() => escolher(r)}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-100",
                    i === atual ? "bg-ink text-surface" : "text-ink",
                  )}
                >
                  <span className={cx("grid size-8 shrink-0 place-items-center rounded-lg", i === atual ? "bg-white/15" : "bg-surface-2 text-ink-2")}>
                    <Icone size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium">{r.titulo}</span>
                    {r.sub && <span className={cx("block truncate text-[12.5px]", i === atual ? "opacity-70" : "text-ink-3")}>{r.sub}</span>}
                  </span>
                  {r.selo && i !== atual && <Badge tom={r.selo.tom} className="hidden sm:inline-flex">{r.selo.rotulo}</Badge>}
                  {i === atual && <IconCornerDownLeft size={15} className="shrink-0 opacity-70" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="hidden items-center gap-4 border-t border-line px-4 py-2.5 text-[12px] text-ink-3 sm:flex">
          <span><Tecla>↑</Tecla> <Tecla>↓</Tecla> navegar</span>
          <span><Tecla>Enter</Tecla> abrir</span>
          <span><Tecla>Esc</Tecla> fechar</span>
          <span className="ml-auto">Abra com <Tecla>Ctrl</Tecla> <Tecla>K</Tecla> ou <Tecla>/</Tecla></span>
        </div>
      </div>
    </div>
  );
}

function Tecla({ children }: { children: string }) {
  return <kbd className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-ink-2">{children}</kbd>;
}
