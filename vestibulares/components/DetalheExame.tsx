"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { FORA_DO_SISU } from "@/data/foraSisu";
import { INSTITUICOES } from "@/data/instituicoes";
import { criarAcompanhamento } from "@/data/inicial";
import { exameDe, mostraTaxa } from "@/lib/dominio";
import { inscricaoFeita } from "@/lib/feitas";
import { dataCurta, diasAte, dinheiro, fechou, hojeISO } from "@/lib/format";
import { janelasDe, situacao } from "@/lib/inscricoes";
import { resultadoDe } from "@/lib/resultados";
import { atualizar } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { AntesDePagar } from "./AntesDePagar";
import { Bolsas } from "./Bolsas";
import { BotaoInscrito } from "./BotaoInscrito";
import { IconX } from "./icons";
import { PassoAPasso } from "./PassoAPasso";
import { avisar } from "./Toasts";
import { LinhaResultado } from "./VerResultado";
import { cx, linkSeguro } from "./ui";

const NACIONAIS = ["sisu", "enem", "prouni", "fies"];

/** O que o cartão expandido mostra: nome, datas, taxa, resultado e o endereço da inscrição. */
function dados(estado: AppState, exameId: string, cicloPedido?: string) {
  const exame = exameDe(estado, exameId);
  if (!exame) return null;
  const janelas = janelasDe(exame, estado.acompanhamentos[exameId]);
  // sem ciclo pedido, vale a janela aberta ou a próxima
  const j = cicloPedido ? janelas.find((x) => x.ciclo === cicloPedido) : situacao(janelas).janela;
  const ciclo = cicloPedido ?? j?.ciclo;
  const hoje = hojeISO();
  const fora = FORA_DO_SISU.find((p) => p.exame === exameId && (p.ciclo === ciclo || p.depois?.ciclo === ciclo));
  const inst = NACIONAIS.includes(exameId) ? undefined : INSTITUICOES.find((i) => i.exames?.includes(exameId));
  const res = resultadoDe(exameId, ciclo);
  // sem o endereço direto do formulário (só um resumo), vai para o site da universidade
  const direto = !fora || fora.inscricao !== fora.fonte.url;
  const aberta = !!j && (j.ini ? j.ini <= hoje : j.confirmada) && !fechou(j);
  const mais = exameId === "sisu" ? { href: "/plano-sisu/", rotulo: "Abrir o Plano Sisu" }
    : exameId === "prouni" ? { href: "/plano-prouni/", rotulo: "Abrir o Plano ProUni" }
    : exameId === "fies" ? { href: "/prouni/", rotulo: "Ver ProUni & Fies" }
    : exameId === "vo-unesp" ? { href: "/vagas-olimpicas/", rotulo: "Ver vagas olímpicas" }
    : exameId.startsWith("fgv") ? { href: "/fgv/", rotulo: "Ver todos os cursos da FGV" }
    : fora ? { href: "/chances/?aba=fora", rotulo: "Ver notas de corte" }
    : exameId === "enem-usp" ? { href: "/chances/?inst=usp", rotulo: "Ver notas de corte" }
    : exameId === "enem-unicamp" ? { href: "/chances/?inst=unicamp", rotulo: "Ver notas de corte" }
    : { href: `/inscricoes/?f=${encodeURIComponent(inst?.id ?? exameId)}`, rotulo: "Mais detalhes" };
  // as datas do acompanhamento são do ciclo-alvo, não do ingresso 2027
  const doPlano = !ciclo || ciclo === "Ingresso 2028" || ciclo === "Seu calendário";
  const datas = doPlano
    ? (estado.acompanhamentos[exameId]?.eventos ?? exame.eventos.map((e, i) => ({ ...e, id: String(i), confirmada: false })))
      .filter((e) => e.data >= hoje && e.tipo !== "inscricao-inicio" && e.tipo !== "inscricao-fim").sort((a, b) => a.data.localeCompare(b.data)).slice(0, 3)
    : [];
  return {
    // fechou e o resultado ainda não saiu: dá para marcar que se inscreveu, e os avisos das próximas etapas chegam
    marcavel: aberta || (!!j && fechou(j) && !!res && (res.data ? res.data >= hoje : !!res.quando)),
    exame, j, ciclo, aberta, mais, datas, instId: inst?.id,
    // Sisu e ProUni: o nome do catálogo traz outro ano, o do ciclo é o certo
    nome: inst?.sigla ?? fora?.sigla ?? (NACIONAIS.includes(exameId) && ciclo && !ciclo.startsWith("Ingresso") ? ciclo : exame.nome),
    sub: inst
      ? [inst.nome !== inst.sigla && inst.nome, !exame.nome.startsWith("PS ") && !inst.nome.includes(exame.nome) && exame.nome].filter(Boolean).join(" · ")
      : NACIONAIS.includes(exameId) ? exame.instituicao : ciclo ?? exame.instituicao,
    taxa: fora?.taxa ?? (mostraTaxa(exame) && exame.taxa != null ? (exame.taxa === 0 ? "Grátis" : dinheiro(exame.taxa, exame.moeda)) : null),
    resultado: res?.onde ? { quando: doPlano && datas.some((e) => e.tipo === "resultado") ? "" : res.quando, onde: res.onde } : null,
    link: fora && direto ? fora.inscricao : exame.site,
    rotulo: aberta && direto && j?.confirmada ? "Fazer a inscrição" : "Site oficial",
  };
}

/**
 * Ficha curta de um vestibular, para abrir no lugar onde a pessoa tocou, sem
 * trocar de página. Os links para as páginas completas ficam no fim.
 */
export function DetalheExame({ estado, exameId, ciclo, nome, destaque, escuro, fechar, onFechar }: {
  estado: AppState;
  exameId: string;
  /** Sem ele, vale a inscrição aberta ou a próxima. */
  ciclo?: string;
  /** Como o item se chamava antes de abrir (mensagens e leitor de tela). */
  nome: string;
  /** Linha no topo: a data em que a pessoa tocou. */
  destaque?: ReactNode;
  /** Sobre fundo escuro. */
  escuro?: boolean;
  fechar?: RefObject<HTMLButtonElement | null>;
  onFechar: () => void;
}) {
  const d = dados(estado, exameId, ciclo);
  if (!d) return null;
  const fraco = escuro ? "text-inv-ink-2" : "text-ink-3";
  const feita = !!d.ciclo && inscricaoFeita(estado, exameId, d.ciclo);
  const acomp = !!estado.acompanhamentos[exameId];
  const resta = d.j ? diasAte(d.j.fim) : 0;
  const est = d.j?.confirmada ? "" : " (estimada)";
  const campos: [string, string][] = [
    ...(d.j && !d.aberta && d.j.ini ? [["Abre", dataCurta(d.j.ini) + est] as [string, string]] : []),
    ...(d.j ? [["Fecha", dataCurta(d.j.fim) + est] as [string, string]] : []),
    ...(d.taxa ? [["Taxa", d.taxa] as [string, string]] : []),
    ...d.datas.map((e) => [e.titulo, `${dataCurta(e.data)}${e.confirmada ? "" : " (estimada)"}`] as [string, string]),
  ];
  const primario = d.aberta && !feita;
  const elo = cx("inline-flex min-h-8 items-center text-[13px] font-medium underline underline-offset-2", escuro ? "text-inv-ink-2 hover:text-inv-ink" : "text-accent-text");
  return (
    <div className="expande" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onFechar(); } }}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {destaque && <p className={cx("tnum mb-1 text-[12.5px] font-semibold", escuro ? "text-accent" : "text-accent-text")}>{destaque}</p>}
            <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">{d.nome}</h3>
            <p className={cx("mt-0.5 text-[12.5px] leading-snug", fraco)}>{d.sub}</p>
          </div>
          <button
            ref={fechar}
            type="button"
            aria-expanded
            aria-label={`Fechar ${nome}`}
            onClick={onFechar}
            className={cx("-mr-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full transition active:scale-95 focus-visible:outline-2 focus-visible:outline-accent", escuro ? "hover:bg-white/10" : "text-ink-2 hover:bg-surface-2")}
          >
            <IconX size={18} />
          </button>
        </div>
        {campos.length > 0 && (
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13.5px]">
            {campos.map(([r, v], i) => <div key={`${r}${i}`} className="min-w-0"><dt className={cx("text-[12px]", fraco)}>{r}</dt><dd className="tnum font-semibold">{v}</dd></div>)}
          </dl>
        )}
        {d.aberta && <p className={cx("mt-3 text-[13px] font-semibold", !escuro && (resta <= 5 ? "text-danger" : "text-success"), escuro && "text-accent")}>{resta === 0 ? "Fecha hoje" : resta === 1 ? "Fecha amanhã" : `Faltam ${resta} dias`}</p>}
        {d.j?.obs && <p className={cx("mt-1.5 text-[12.5px] leading-relaxed", fraco)}>{d.j.obs}</p>}
        {d.resultado && <LinhaResultado {...d.resultado} nome={d.nome} escuro={escuro} className="mt-3" />}
        {primario && <PassoAPasso exame={d.exame} escuro={escuro} className="mt-3" />}
        {primario && <AntesDePagar exame={d.exame} escuro={escuro} className="mt-3" />}
        <Bolsas id={d.instId} estado={estado} escuro={escuro} className="mt-3" />
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={linkSeguro(d.link)}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              "inline-flex h-10 items-center justify-center rounded-full px-4 text-[14px] font-semibold transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent",
              primario ? "bg-accent text-accent-ink hover:brightness-105" : escuro ? "border border-white/25 hover:bg-white/[0.08]" : "border border-line-strong text-ink hover:bg-surface-2",
            )}
          >
            {primario ? d.rotulo : "Site oficial"}
          </a>
          {d.marcavel && d.ciclo && <BotaoInscrito exameId={exameId} ciclo={d.ciclo} nome={nome} curto escuro={escuro} className="h-10 px-4 text-[14px]" />}
          {!acomp && !d.aberta && (
            <button
              type="button"
              onClick={() => { atualizar((s) => { s.acompanhamentos[exameId] = criarAcompanhamento(d.exame, "interesse"); }); avisar(`${d.exame.nome} adicionado aos seus vestibulares`); }}
              className={cx("inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-semibold transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-accent", escuro ? "border-white/25 hover:bg-white/[0.08]" : "border-line-strong text-ink hover:bg-surface-2")}
            >
              Acompanhar
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4">
          <Link href={d.mais.href} className={elo}>{d.mais.rotulo}</Link>
          {acomp && <Link href={`/vestibulares/?id=${encodeURIComponent(exameId)}`} className={elo}>Editar datas e anotações</Link>}
        </div>
      </div>
    </div>
  );
}
