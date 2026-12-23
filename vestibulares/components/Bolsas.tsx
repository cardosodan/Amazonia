"use client";

import { BOLSAS, CONFERIDO_EM, type BolsasDaFaculdade, type Chance, type TipoBolsa } from "@/data/bolsas";
import { dataCurta, hojeISO } from "@/lib/format";
import type { AppState } from "@/lib/types";
import { Badge, cx } from "./ui";

const CHANCE: Record<Chance, { rotulo: string; tom: "sucesso" | "alerta" | "perigo" | "neutro"; ordem: number }> = {
  boa: { rotulo: "boa", tom: "sucesso", ordem: 0 },
  media: { rotulo: "média", tom: "alerta", ordem: 1 },
  pessima: { rotulo: "péssima", tom: "perigo", ordem: 3 },
  "sem-numero": { rotulo: "sem número", tom: "neutro", ordem: 2 },
};

const VIA: Record<TipoBolsa["via"], string> = {
  enem: "Pelo Enem",
  prova: "Só com a prova",
  ambos: "Pelo Enem ou pela prova",
  processo: "Pelo processo próprio",
};

/** Ordem da melhor para a pior chance (vale a melhor das duas entradas). */
export function ordemBolsa(id: string): number {
  const b = BOLSAS[id];
  if (!b) return 9;
  const o = [b.enem, b.prova].flatMap((x) => (x ? [CHANCE[x.chance].ordem] : []));
  return Math.min(...o) * 10 + Math.max(...o);
}

/** Selo de chance de bolsa: um só quando o Enem e a prova dão na mesma. */
export function SelosBolsa({ id, className }: { id: string; className?: string }) {
  const b = BOLSAS[id];
  if (!b) return null;
  const { enem, prova } = b;
  const lista: [string, Chance][] = enem && prova && enem.chance !== prova.chance
    ? [["Bolsa Enem", enem.chance], ["Bolsa prova", prova.chance]]
    : [["Chance de bolsa", (enem ?? prova)!.chance]];
  return <>{lista.map(([r, c]) => <Badge key={r} tom={CHANCE[c].tom} className={className}>{r}: {CHANCE[c].rotulo}</Badge>)}</>;
}

/** Por que esta bolsa não serve para a pessoa, quando a regra é clara. */
function impedimento(t: TipoBolsa, escola: AppState["perfil"]["escola"]): string | null {
  if (t.escola === "publica" && escola !== "publica") return "Pelo seu perfil, não é para você: pede o médio em escola pública.";
  if (t.escola === "publica-ou-bolsista" && escola !== "publica" && escola !== "privada-bolsa-integral") return "Pelo seu perfil, não é para você: pede escola pública ou particular com bolsa.";
  return null;
}

function Tipo({ t, estado, escuro }: { t: TipoBolsa; estado: AppState; escuro?: boolean }) {
  const aberta = !!t.fim && t.fim >= hojeISO();
  const nao = impedimento(t, estado.perfil.escola);
  const linhas: [string, string | undefined][] = [["Quanto", t.valor], ["Quantas", t.quantas], ["Quem pode", t.quem], ["Como", t.como], ["Para manter", t.manter], ["Prazo", t.prazo]];
  return (
    <li className="py-3 first:pt-1 last:pb-0">
      <p className="text-[14px] font-semibold">{t.nome}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        <Badge tom={t.via === "prova" ? "alerta" : "info"}>{VIA[t.via]}</Badge>
        {t.devolve && <Badge tom="perigo">Precisa devolver</Badge>}
        {t.fim && <Badge tom={aberta ? "sucesso" : "neutro"}>{aberta ? "Aberta até" : "Fechou em"} {dataCurta(t.fim)} {t.fim.slice(0, 4)}</Badge>}
      </div>
      {nao && <p className={cx("mt-1.5 text-[12.5px] font-medium", escuro ? "text-inv-ink" : "text-danger")}>{nao}</p>}
      <dl className="mt-1.5 space-y-1 text-[13px] leading-relaxed">
        {linhas.map(([r, v]) => v && (
          <div key={r} className="[overflow-wrap:anywhere]"><dt className={cx("inline font-medium", escuro ? "text-inv-ink-2" : "text-ink-3")}>{r}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
    </li>
  );
}

function Conteudo({ b, estado, escuro }: { b: BolsasDaFaculdade; estado: AppState; escuro?: boolean }) {
  const fraco = escuro ? "text-inv-ink-2" : "text-ink-3";
  const vias = ([["Pelo Enem", b.enem], ["Pela prova", b.prova]] as const).flatMap(([r, x]) => (x ? [[r, x] as const] : []));
  return (
    <>
      <dl className="space-y-1.5 text-[13px]">
        {vias.map(([r, x]) => (
          <div key={r} className="leading-relaxed">
            <dt className="mr-1.5 inline"><span className="font-semibold">{r}</span> <Badge tom={CHANCE[x.chance].tom}>{CHANCE[x.chance].rotulo}</Badge></dt>
            <dd className={cx("inline", fraco)}>{x.motivo}</dd>
          </div>
        ))}
      </dl>
      <ul className={cx("mt-3 divide-y border-t pt-2", escuro ? "divide-white/10 border-white/10" : "divide-line border-line")}>
        {b.tipos.map((t) => <Tipo key={t.nome} t={t} estado={estado} escuro={escuro} />)}
        {b.prouni && (
          <li className="py-3 last:pb-0">
            <p className="text-[14px] font-semibold">ProUni</p>
            <p className="mt-0.5 text-[13px] leading-relaxed">{b.prouni} A inscrição é grátis, no site do MEC, só pela nota do Enem.</p>
          </li>
        )}
      </ul>
      {b.duvidas && (
        <div className={cx("mt-3 rounded-xl px-3 py-2.5 text-[12.5px] leading-relaxed", escuro ? "bg-white/[0.08]" : "bg-warn-soft text-warn")}>
          <p className="font-semibold">Não conseguimos confirmar</p>
          <ul className="mt-0.5 list-disc space-y-0.5 pl-4">{b.duvidas.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      )}
      <p className={cx("mt-3 text-[12px] leading-relaxed", fraco)}>
        O selo mede só quantas bolsas a própria faculdade dá, não a sua nota. Em 2026, 1,5 salário mínimo é R$ 2.431,50 por pessoa da casa. Conferido em {dataCurta(CONFERIDO_EM)} {CONFERIDO_EM.slice(0, 4)}:{" "}
        {b.fontes.map((f, i) => <span key={f.url}>{i > 0 && ", "}<a href={f.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{f.nome}</a></span>)}.
      </p>
    </>
  );
}

/**
 * Tudo sobre a bolsa de uma particular: chance pelo Enem e pela prova, cada tipo
 * de bolsa e o que falta confirmar. Fechado, mostra só o resumo.
 */
export function Bolsas({ id, estado, aberto, escuro, semResumo, className }: { id?: string; estado: AppState; aberto?: boolean; escuro?: boolean; semResumo?: boolean; className?: string }) {
  const b = id ? BOLSAS[id] : undefined;
  if (!id || !b) return null;
  return (
    <section className={className}>
      <div className="flex flex-wrap items-center gap-1.5">
        <SelosBolsa id={id} />
      </div>
      {!semResumo && <p className={cx("mt-1.5 text-[13.5px] leading-relaxed", escuro ? "text-inv-ink" : "text-ink-2")}>{b.resumo}</p>}
      <details open={aberto} className="group mt-1.5">
        <summary className={cx("inline-flex min-h-9 cursor-pointer list-none items-center text-[13px] font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", escuro ? "text-inv-ink" : "text-accent-text")}>
          <span className="group-open:hidden">Ver tudo sobre as bolsas</span>
          <span className="hidden group-open:inline">Fechar bolsas</span>
        </summary>
        <div className={cx("mt-1 rounded-2xl p-3.5", escuro ? "bg-white/[0.06]" : "border border-line bg-surface text-ink")}>
          <Conteudo b={b} estado={estado} escuro={escuro} />
        </div>
      </details>
    </section>
  );
}
