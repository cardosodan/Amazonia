"use client";

import Link from "next/link";
import { useState } from "react";
import { EXAMES } from "@/data/exames";
import { dataCurta, diasAte, fechou, hojeISO } from "@/lib/format";
import { participa, RESULTADO_ENEM } from "@/lib/janeiro";
import type { AppState } from "@/lib/types";
import { inscricaoFeita } from "@/lib/feitas";
import { BotaoInscrito } from "./BotaoInscrito";
import { CartaoInscricao, VIZINHO } from "./CartaoInscricao";
import { Contador, cx } from "./ui";

/** Depois disso o quadro some do Painel. */
const ATE = "2027-02-05";

interface Passo {
  titulo: string;
  ini: string;
  fim?: string;
  fechaEm?: string;
  nota: string;
  confirmada: boolean;
  /** Para onde vai o cartão que não é de inscrição. */
  href?: string;
  /** Inscrição: o cartão se expande ali mesmo. */
  inscricao?: { exameId: string; ciclo: string };
}

function janela(id: string, ciclo: string) {
  return EXAMES.find((e) => e.id === id)?.janelas?.find((j) => j.ciclo === ciclo);
}

function passos(estado: AppState): Passo[] {
  const usp = janela("enem-usp", "Ingresso 2027");
  const sisu = janela("sisu", "Sisu 2027");
  const prouni = janela("prouni", "ProUni 2027/1");
  const out: Passo[] = [];
  if (usp && !fechou(usp)) out.push({ titulo: "Enem-USP: inscrição fecha", ini: usp.fim, nota: "Conte com 11h de Manaus", confirmada: usp.confirmada, inscricao: { exameId: "enem-usp", ciclo: "Ingresso 2027" } });
  for (const [exame, titulo, nota] of [
    ["behring", "Bolsa Behring: inscrição fecha", "Grátis: até R$ 1.700 por mês na pública"],
    ["unifap-enem", "Unifap: inscrição fecha", "Grátis, pela nota do Enem"],
    ["impa-tech", "IMPA Tech: inscrição fecha", "Grátis, até as 11h de Manaus"],
    ["unesp-enem", "Unesp-Enem: inscrição fecha", "Não gasta o Sisu"],
    ["unir-enem", "UNIR: inscrição fecha", "Grátis, não gasta o Sisu"],
    ["pss-enem-ufpr", "UFPR (PSS Enem): inscrição fecha", "Grátis, não gasta o Sisu"],
    ["udesc-historico", "UDESC: inscrição fecha", "Grátis: histórico e redação do Enem"],
  ]) {
    const j = janela(exame, "Ingresso 2027");
    if (j && !fechou(j)) out.push({ titulo, ini: j.fim, nota, confirmada: j.confirmada, inscricao: { exameId: exame, ciclo: "Ingresso 2027" } });
  }
  if (participa(estado, "impa-tech", "Ingresso 2027")) out.push({ titulo: "IMPA Tech: marcar a entrevista", ini: "2027-01-20", fim: "2027-01-22", nota: "Se você estiver na lista da 2ª fase", confirmada: true, href: "/vestibulares/?id=impa-tech" });
  out.push({ titulo: "Resultado do Enem 2026", ini: RESULTADO_ENEM, nota: diasAte(RESULTADO_ENEM) > 0 ? "Data prevista pelo Inep" : "Na Página do Participante", confirmada: true, href: "/chances/" });
  if (sisu) out.push({ titulo: "Inscrições do Sisu 2027", ini: sisu.ini!, fim: sisu.fim, fechaEm: sisu.fechaEm, nota: "Até 2 opções de curso", confirmada: sisu.confirmada, inscricao: { exameId: "sisu", ciclo: "Sisu 2027" } });
  if (prouni) out.push({ titulo: "Inscrições do ProUni 2027/1", ini: prouni.ini!, fim: prouni.fim, fechaEm: prouni.fechaEm, nota: "Bolsas nas particulares", confirmada: prouni.confirmada, inscricao: { exameId: "prouni", ciclo: "ProUni 2027/1" } });
  if (sisu) out.push({ titulo: "Resultado do Sisu 2027", ini: "2027-01-29", nota: "Chamada regular", confirmada: sisu.confirmada, href: "/sisu/" });
  return out.sort((a, b) => a.ini.localeCompare(b.ini));
}

/**
 * As semanas que decidem o ingresso em 2027: resultado do Enem 2026, Sisu e
 * ProUni. Só aparece até o começo de fevereiro de 2027.
 */
export function JaneiroDecisivo({ estado }: { estado: AppState }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const hoje = hojeISO();
  if (hoje > ATE || estado.avisos.janeiro === false) return null;
  const lista = passos(estado);
  const diasResultado = diasAte(RESULTADO_ENEM);
  const feita = (p: Passo) => !!p.inscricao && inscricaoFeita(estado, p.inscricao.exameId, p.inscricao.ciclo);
  const acabou = (p: Passo) => (p.fim && p.inscricao ? fechou({ fim: p.fim, fechaEm: p.fechaEm }) : (p.fim ?? p.ini) < hoje);
  const proximo = lista.find((p) => !acabou(p) && !feita(p));
  const sisu = janela("sisu", "Sisu 2027");
  const sisuFechou = !!sisu && fechou(sisu);
  const estimativa = estado.sisu.fonte !== "manual";

  return (
    <section className="mt-4 overflow-hidden rounded-[24px] bg-inv text-inv-ink" aria-labelledby="janeiro-titulo">
      <div className="grid gap-6 p-5 md:p-6 lg:grid-cols-[minmax(0,15rem)_1fr]">
        <div className="flex flex-col">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-inv-ink-2">Janeiro decisivo</p>
          <h2 id="janeiro-titulo" className="font-display mt-2 text-[22px] font-bold leading-tight tracking-[-0.02em]">
            {diasResultado > 0 ? "Resultado do Enem 2026 em" : diasResultado === 0 ? "O resultado do Enem sai hoje" : "O resultado do Enem 2026 saiu"}
          </h2>
          {diasResultado > 0 && (
            <p className="font-display tnum mt-1 text-[64px] font-extrabold leading-none tracking-[-0.05em] text-accent">
              <Contador valor={diasResultado} />
              <span className="ml-1.5 text-[18px] font-bold tracking-tight text-inv-ink">dia{diasResultado > 1 ? "s" : ""}</span>
            </p>
          )}
          <p className="mt-3 text-[13px] leading-relaxed text-inv-ink-2">
            {diasResultado > 0
              ? estimativa
                ? "Hoje o site usa uma estimativa das suas notas. Quando sair o resultado, troque pela nota oficial em Onde eu passo."
                : "Quando sair, confira se as notas em Onde eu passo batem com o boletim oficial."
              : sisuFechou
                ? "O Sisu 2027 já fechou, e o resultado sai em 29 de janeiro. Quem não passar pode entrar na lista de espera até 2 de fevereiro."
                : "Coloque a nota oficial em Onde eu passo e escolha as 2 opções do Sisu com calma."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/chances/" className="inline-flex h-9 items-center rounded-full bg-accent px-3.5 text-[13px] font-semibold text-accent-ink transition active:scale-[0.97]">Onde eu passo</Link>
            <Link href="/sisu/" className="inline-flex h-9 items-center rounded-full border border-white/15 px-3.5 text-[13px] font-medium transition hover:bg-white/[0.07] active:scale-[0.97]">Simular no Sisu</Link>
          </div>
        </div>

        <ol className="cascata grid items-start gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {lista.map((p) => {
            const passou = acabou(p);
            const agora = p.ini <= hoje && !passou;
            const eProximo = p === proximo;
            const d = diasAte(p.ini);
            const classe = cx(eProximo ? "border-accent/60 bg-white/[0.05]" : "border-white/10", passou && "opacity-50", aberto && VIZINHO);
            const resumo = (
              <>
                <span className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-inv-ink-2">
                  {agora && <span className="pulso h-2 w-2 rounded-full bg-accent" aria-hidden />}
                  {dataCurta(p.ini)}{p.fim && p.fim !== p.ini ? ` – ${dataCurta(p.fim)}` : ""}
                </span>
                <span className="mt-1 text-[14.5px] font-semibold leading-snug">{p.titulo}</span>
                <span className="mt-auto pt-2 text-[12px] text-inv-ink-2">
                  {passou ? "Já passou" : agora ? (p.fim ? "Acontecendo agora" : "É hoje") : `Em ${d} dia${d > 1 ? "s" : ""}`}
                  {" · "}{p.nota}{!p.confirmada && " (estimada)"}
                </span>
              </>
            );
            if (p.inscricao) {
              const nome = p.titulo.split(":")[0];
              return (
                <CartaoInscricao
                  key={p.titulo}
                  {...p.inscricao}
                  nome={nome}
                  escuro
                  aberto={aberto === p.titulo}
                  onAlternar={(a) => setAberto(a ? p.titulo : null)}
                  className={classe}
                  rodape={!passou && !p.fim && <BotaoInscrito {...p.inscricao} nome={nome} curto escuro className="mt-3 self-start" />}
                >
                  {resumo}
                </CartaoInscricao>
              );
            }
            return (
              <li key={p.titulo} className={cx("flex h-full flex-col rounded-2xl border p-3.5 transition", classe)}>
                <Link href={p.href ?? "/"} className="flex flex-1 flex-col hover:underline focus-visible:outline-2 focus-visible:outline-accent">{resumo}</Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
