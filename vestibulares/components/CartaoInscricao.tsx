"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { FORA_DO_SISU } from "@/data/foraSisu";
import { INSTITUICOES } from "@/data/instituicoes";
import { exameDe, mostraTaxa } from "@/lib/dominio";
import { inscricaoFeita } from "@/lib/feitas";
import { dataCurta, diasAte, dinheiro, hojeISO } from "@/lib/format";
import { janelasDe } from "@/lib/inscricoes";
import { JANEIRO_PARA_EXAME, RESULTADOS_2027 } from "@/lib/janeiro";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { BotaoInscrito } from "./BotaoInscrito";
import { IconX } from "./icons";
import { cx, linkSeguro } from "./ui";

/** Com um cartão aberto, os vizinhos da mesma linha não esticam junto com ele. */
export const VIZINHO = "min-h-fit max-h-48";

const NACIONAIS = ["sisu", "enem", "prouni", "fies"];

/** O que o cartão expandido mostra: nome, datas, taxa, resultado e o endereço da inscrição. */
function dados(estado: AppState, exameId: string, ciclo: string) {
  const exame = exameDe(estado, exameId);
  const j = exame && janelasDe(exame, estado.acompanhamentos[exameId]).find((x) => x.ciclo === ciclo);
  if (!exame || !j) return null;
  const hoje = hojeISO();
  const fora = FORA_DO_SISU.find((p) => p.exame === exameId && p.ciclo === ciclo);
  const inst = NACIONAIS.includes(exameId) ? undefined : INSTITUICOES.find((i) => i.exames?.includes(exameId));
  const chave = Object.keys(JANEIRO_PARA_EXAME).find((k) => JANEIRO_PARA_EXAME[k][0] === exameId && JANEIRO_PARA_EXAME[k][1] === ciclo);
  const res = chave ? RESULTADOS_2027[chave]?.lista.find((r) => !r.extra) : undefined;
  // sem o endereço direto do formulário (só um resumo), vai para o site da universidade
  const direto = !fora || fora.inscricao !== fora.fonte.url;
  const aberta = (j.ini ? j.ini <= hoje : j.confirmada) && j.fim >= hoje;
  const mais = exameId === "sisu" ? { href: "/sisu/", rotulo: "Simular no Sisu" }
    : exameId === "prouni" || exameId === "fies" ? { href: "/prouni/", rotulo: "Ver ProUni & Fies" }
    : fora ? { href: "/chances/?aba=fora", rotulo: "Ver notas de corte" }
    : exameId === "enem-usp" ? { href: "/chances/?inst=usp", rotulo: "Ver notas de corte" }
    : { href: `/inscricoes/?f=${encodeURIComponent(inst?.id ?? exameId)}`, rotulo: "Mais detalhes" };
  return {
    // Sisu e ProUni: o nome do catálogo traz outro ano, o do ciclo é o certo
    nome: inst?.sigla ?? fora?.sigla ?? (NACIONAIS.includes(exameId) ? ciclo : exame.nome),
    sub: inst
      ? [inst.nome !== inst.sigla && inst.nome, !exame.nome.startsWith("PS ") && !inst.nome.includes(exame.nome) && exame.nome].filter(Boolean).join(" · ")
      : NACIONAIS.includes(exameId) ? exame.instituicao : ciclo,
    j, aberta, mais,
    taxa: fora?.taxa ?? (mostraTaxa(exame) && exame.taxa != null ? (exame.taxa === 0 ? "Grátis" : dinheiro(exame.taxa, exame.moeda)) : null),
    resultado: res ? `${dataCurta(res.data)}${res.estimada ? " (estimada)" : ""}` : null,
    link: fora && direto ? fora.inscricao : exame.site,
    rotulo: aberta && direto ? "Fazer a inscrição" : "Site oficial",
  };
}

/**
 * Cartão de uma inscrição no Painel: ao tocar, ele se expande ali mesmo, com o
 * nome da faculdade, as datas e o botão de inscrição. O X volta ao normal.
 */
export function CartaoInscricao({ exameId, ciclo, nome, aberto, onAlternar, escuro, className, children, rodape }: {
  exameId: string;
  ciclo: string;
  nome: string;
  aberto: boolean;
  onAlternar: (abrir: boolean) => void;
  /** Sobre fundo escuro. */
  escuro?: boolean;
  className?: string;
  /** Conteúdo do cartão fechado. */
  children: ReactNode;
  rodape?: ReactNode;
}) {
  const estado = useEstado();
  const botao = useRef<HTMLButtonElement>(null);
  const antes = useRef(aberto);
  // o foco acompanha: vai para o X ao abrir e volta para o cartão ao fechar
  useEffect(() => {
    if (antes.current !== aberto) botao.current?.focus({ preventScroll: true });
    antes.current = aberto;
  }, [aberto]);
  const d = aberto && estado ? dados(estado, exameId, ciclo) : null;
  const fraco = escuro ? "text-inv-ink-2" : "text-ink-3";

  if (!d || !estado) {
    return (
      <li className={cx("flex h-full flex-col rounded-2xl border p-3.5 transition", className)}>
        <button ref={botao} type="button" aria-expanded={false} onClick={() => onAlternar(true)} className="flex flex-1 flex-col text-left hover:underline focus-visible:outline-2 focus-visible:outline-accent">{children}</button>
        {rodape}
      </li>
    );
  }
  const feita = inscricaoFeita(estado, exameId, ciclo);
  const resta = diasAte(d.j.fim);
  const est = d.j.confirmada ? "" : " (estimada)";
  const campos: [string, string][] = [
    ...(!d.aberta && d.j.ini ? [["Abre", dataCurta(d.j.ini) + est] as [string, string]] : []),
    ["Fecha", dataCurta(d.j.fim) + est],
    ...(d.taxa ? [["Taxa", d.taxa] as [string, string]] : []),
    ...(d.resultado ? [["Resultado", d.resultado] as [string, string]] : []),
  ];
  const primario = d.aberta && !feita;
  return (
    <li
      onKeyDown={(e) => { if (e.key === "Escape") onAlternar(false); }}
      className={cx("rounded-2xl border p-4", escuro ? "border-accent/60 bg-white/[0.08]" : "border-accent/60 bg-surface")}
    >
      <div className="expande">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em]">{d.nome}</h3>
              <p className={cx("mt-0.5 text-[12.5px] leading-snug", fraco)}>{d.sub}</p>
            </div>
            <button
              ref={botao}
              type="button"
              aria-expanded
              aria-label={`Fechar ${nome}`}
              onClick={() => onAlternar(false)}
              className={cx("-mr-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full transition active:scale-95 focus-visible:outline-2 focus-visible:outline-accent", escuro ? "hover:bg-white/10" : "text-ink-2 hover:bg-surface-2")}
            >
              <IconX size={18} />
            </button>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13.5px]">
            {campos.map(([r, v]) => <div key={r} className="min-w-0"><dt className={cx("text-[12px]", fraco)}>{r}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          {d.aberta && <p className={cx("mt-3 text-[13px] font-semibold", !escuro && (resta <= 5 ? "text-danger" : "text-success"), escuro && "text-accent")}>{resta === 0 ? "Fecha hoje" : resta === 1 ? "Fecha amanhã" : `Faltam ${resta} dias`}</p>}
          {d.j.obs && <p className={cx("mt-1.5 text-[12.5px] leading-relaxed", fraco)}>{d.j.obs}</p>}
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
            {d.aberta && <BotaoInscrito exameId={exameId} ciclo={ciclo} nome={nome} curto escuro={escuro} className="h-10 px-4 text-[14px]" />}
          </div>
          <Link href={d.mais.href} className={cx("mt-3 inline-flex h-8 items-center text-[13px] font-medium underline underline-offset-2", escuro ? "text-inv-ink-2 hover:text-inv-ink" : "text-accent-text")}>{d.mais.rotulo}</Link>
        </div>
      </div>
    </li>
  );
}
