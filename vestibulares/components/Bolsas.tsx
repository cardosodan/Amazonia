"use client";

import { BOLSAS, CONFERIDO_EM, type BolsasDaFaculdade, type Chance, type Isencao, type TipoBolsa } from "@/data/bolsas";
import { isencao, momento, paraVoce, possoPedir, valeAPena, type Resposta } from "@/lib/bolsas";
import { dataCurta, dinheiro, fechou } from "@/lib/format";
import { rendaEmSM } from "@/lib/plano";
import type { AppState } from "@/lib/types";
import type { ReactNode } from "react";
import { CortesFiap } from "./CortesFiap";
import { DadosProuni } from "./DadosProuni";
import { IconExternal } from "./icons";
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

const RESPOSTA: Record<Resposta, { rotulo: string; tom: "sucesso" | "alerta" | "perigo" | "info" }> = {
  sim: { rotulo: "Sim", tom: "sucesso" },
  depende: { rotulo: "Depende", tom: "alerta" },
  falta: { rotulo: "Falta a sua renda", tom: "info" },
  nao: { rotulo: "Não", tom: "perigo" },
};

const ESCOLA: Record<AppState["perfil"]["escola"], string> = {
  publica: "escola pública",
  "privada-bolsa-integral": "particular com bolsa integral",
  "privada-bolsa-parcial": "particular com bolsa parcial",
  privada: "particular sem bolsa",
};

/** Uma pergunta com a resposta em destaque e o porquê embaixo. */
function Pergunta({ nome, tom, resposta, escuro, children }: { nome: string; tom: "sucesso" | "alerta" | "perigo" | "info" | "neutro"; resposta: string; escuro?: boolean; children?: ReactNode }) {
  return (
    <div className={cx("min-w-0 rounded-xl px-3 py-2.5", escuro ? "bg-white/[0.08]" : "bg-surface-2")}>
      <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">{nome} <Badge tom={tom}>{resposta}</Badge></p>
      <div className={cx("mt-1 space-y-1 text-[12.5px] leading-relaxed", escuro ? "text-inv-ink" : "text-ink-2")}>{children}</div>
    </div>
  );
}

const TEM: Record<Isencao["tem"], { rotulo: string; tom: "sucesso" | "alerta" | "perigo" | "neutro" }> = {
  sim: { rotulo: "Tem isenção", tom: "sucesso" },
  desconto: { rotulo: "Só desconto", tom: "alerta" },
  gratis: { rotulo: "Já é grátis", tom: "sucesso" },
  nao: { rotulo: "Não tem", tom: "perigo" },
  "sem-dado": { rotulo: "Não achamos", tom: "neutro" },
};

/** Atalho para pedir a isenção. */
function LinkIsencao({ i, escuro }: { i: Isencao; escuro?: boolean }) {
  if (!i.link) return null;
  return (
    <a href={i.link.url} target="_blank" rel="noopener noreferrer" className={cx("mt-1 inline-flex min-h-9 items-center gap-1 text-[13px] font-semibold underline underline-offset-2", escuro ? "text-inv-ink" : "text-accent-text")}>
      {i.link.nome} <IconExternal size={13} />
    </a>
  );
}

/** Passo a passo para não pagar a taxa. */
function ComoIsentar({ i, estado, escuro }: { i: Isencao; estado: AppState; escuro?: boolean }) {
  const v = isencao(i, estado.perfil);
  const fraco = escuro ? "text-inv-ink-2" : "text-ink-3";
  return (
    <div className={cx("mt-3 rounded-xl border px-3 py-2.5 text-[13px] leading-relaxed", escuro ? "border-white/15" : "border-line-strong")}>
      <p className="flex flex-wrap items-center gap-1.5 text-[14px] font-semibold">Isenção da taxa <Badge tom={TEM[i.tem].tom}>{TEM[i.tem].rotulo}</Badge></p>
      {v && <p className="mt-1 font-medium">{v.texto}</p>}
      <p className="mt-1"><span className={cx("font-medium", fraco)}>{v ? "Quem pode: " : ""}</span>{i.quem}</p>
      {i.passos && <ol className="mt-1.5 list-decimal space-y-1 pl-5">{i.passos.map((x) => <li key={x} className="[overflow-wrap:anywhere]">{x}</li>)}</ol>}
      {i.prazo && <p className="mt-1.5"><span className={cx("font-medium", fraco)}>Prazo: </span>{i.prazo}</p>}
      <LinkIsencao i={i} escuro={escuro} />
    </div>
  );
}

/** De onde saem as respostas, com os dados editáveis ali mesmo. */
function SeusDados({ p, escuro }: { p: AppState["perfil"]; escuro?: boolean }) {
  const sm = rendaEmSM(p);
  return (
    <details className="mt-3">
      <summary className={cx("cursor-pointer list-none text-[12.5px] leading-relaxed focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", escuro ? "text-inv-ink-2" : "text-ink-3")}>
        Respostas para quem fez {ESCOLA[p.escola]}, com {sm == null ? "renda não informada" : `renda de ${dinheiro(sm * p.salarioMinimo)} por pessoa`}. <span className={cx("font-semibold underline underline-offset-2", escuro ? "text-inv-ink" : "text-accent-text")}>Mudar</span>
      </summary>
      <div className="mt-2 rounded-xl border border-line bg-surface p-3 text-ink">
        <DadosProuni p={p} />
        <p className="mt-2 text-[12px] text-ink-3">Ficam só no seu aparelho.</p>
      </div>
    </details>
  );
}

function Tipo({ t, isento, estado, escuro }: { t: TipoBolsa; isento: Isencao; estado: AppState; escuro?: boolean }) {
  const aberta = !!t.fim && !fechou({ fim: t.fim, fechaEm: t.fechaEm });
  const v = possoPedir(t, estado);
  const semTaxa = t.pagar.gratis ? null : isencao(isento, estado.perfil);
  const linhas: [string, string | undefined][] = [["Quanto", t.valor], ["Quantas", t.quantas], ["Quem pode", t.quem], ["Como", t.como], ["Para manter", t.manter], ["Prazo", t.prazo]];
  return (
    <li className="py-3 first:pt-1 last:pb-0">
      <p className="text-[14px] font-semibold">{t.nome}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        <Badge tom={t.via === "prova" ? "alerta" : "info"}>{VIA[t.via]}</Badge>
        {t.devolve && <Badge tom="perigo">Precisa devolver</Badge>}
        {t.fim && <Badge tom={aberta ? "sucesso" : "neutro"}>{aberta ? "Aberta até" : "Fechou em"} {dataCurta(t.fim)} {t.fim.slice(0, 4)}</Badge>}
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Pergunta nome="Você pode?" tom={RESPOSTA[v.resposta].tom} resposta={v.resposta === "sim" && v.fechada ? (t.aindaNao ? "Sim, quando abrir" : "Sim, na próxima") : RESPOSTA[v.resposta].rotulo} escuro={escuro}>
          <p>{v.motivo}</p>
          {v.fechada && v.resposta !== "nao" && <p>{t.aindaNao ? "A inscrição ainda não abriu." : "Esta edição já fechou."}</p>}
        </Pergunta>
        <Pergunta nome="Precisa pagar?" tom={t.pagar.gratis ? "sucesso" : /^R/.test(t.pagar.taxa) ? "alerta" : "neutro"} resposta={t.pagar.taxa} escuro={escuro}>
          {semTaxa && <p className={cx(semTaxa.resposta === "sim" && "font-medium")}>{semTaxa.texto} {semTaxa.resposta !== "nao" && "Veja como em “Isenção da taxa”, no começo."}</p>}
          <p>{t.pagar.texto}</p>
          <LinkIsencao i={isento} escuro={escuro} />
        </Pergunta>
      </div>
      <dl className="mt-1.5 space-y-1 text-[13px] leading-relaxed">
        {linhas.map(([r, v]) => v && (
          <div key={r} className="[overflow-wrap:anywhere]"><dt className={cx("inline font-medium", escuro ? "text-inv-ink-2" : "text-ink-3")}>{r}: </dt><dd className="inline">{v}</dd></div>
        ))}
      </dl>
    </li>
  );
}

/** ProUni: até 1,5 salário mínimo por pessoa, 100%; até 3, 50%. */
function prouni(estado: AppState): { tom: "sucesso" | "alerta" | "perigo" | "info"; resposta: string; children: ReactNode } {
  const p = estado.perfil;
  const sm = rendaEmSM(p);
  const r = (n: number) => dinheiro(n * p.salarioMinimo);
  const fila = p.escola === "publica" ? "" : " Quem fez todo o médio em escola pública é chamado antes.";
  if (sm == null) return { tom: "info", resposta: "Falta a sua renda", children: <p>Até {r(1.5)} por pessoa, 100%. Até {r(3)}, 50%.{fila}</p> };
  if (sm > 3) return { tom: "perigo", resposta: "Não", children: <p>A renda passa de {r(3)} por pessoa.</p> };
  return { tom: "sucesso", resposta: "Sim", children: <p>Pela sua renda, bolsa de {sm <= 1.5 ? "100%" : "50%"}. Pede 450 de média no Enem.{fila}</p> };
}

const VALE = {
  sim: { rotulo: "Vale a pena", tom: "sucesso" },
  depende: { rotulo: "Depende", tom: "alerta" },
  nao: { rotulo: "Não vale a pena", tom: "perigo" },
} as const;

/** O veredito, com o porquê e até quando (ou quando abre). */
function Vale({ b, estado, escuro }: { b: BolsasDaFaculdade; estado: AppState; escuro?: boolean }) {
  const v = valeAPena(b, estado);
  const m = momento(b, estado);
  const quando = m.momento === "agora" ? `Aberta até ${dataCurta(m.ate!)}.`
    : m.momento === "breve" ? `${b.emBreve!.texto}.`
    : m.momento === "depois" ? (b.abre ? `Próxima: ${b.abre}.` : "Ainda sem data para a próxima.") : null;
  return (
    <div className={cx("mt-2 rounded-xl px-3 py-2.5", escuro ? "bg-white/[0.08]" : "bg-surface-2")}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold"><Badge tom={VALE[v.nota].tom}>{VALE[v.nota].rotulo}</Badge>{quando && <span>{quando}</span>}</p>
      <p className={cx("mt-1 text-[13px] leading-relaxed", escuro ? "text-inv-ink" : "text-ink-2")}>{v.motivo}</p>
    </div>
  );
}

/** Resposta curta para o resumo fechado. */
function ParaVoce({ b, estado, escuro }: { b: BolsasDaFaculdade; estado: AppState; escuro?: boolean }) {
  const v = paraVoce(b, estado);
  const linhas = ([["Pode agora", v.agora], ["Pode quando abrir", v.proxima], ["Falta a sua renda", v.falta], ["Depende", v.depende], ["Não pode", v.nao]] as const).filter(([, l]) => l.length);
  if (!linhas.length) return null;
  const livre = isencao(b.isencao, estado.perfil);
  return (
    <dl className={cx("mt-1.5 space-y-0.5 text-[13px] leading-relaxed", escuro ? "text-inv-ink" : "text-ink")}>
      {linhas.map(([r, l]) => <div key={r}><dt className="inline font-semibold">{r}: </dt><dd className="inline">{l.join(", ")}</dd></div>)}
      {v.taxas.length > 0 && <div><dt className="inline font-semibold">Taxa: </dt><dd className="inline">{v.taxas.join(", ")}</dd></div>}
      {livre && livre.resposta !== "nao" && <div><dt className="inline font-semibold">{b.isencao.tem === "sim" ? "Isenção" : "Desconto"}: </dt><dd className="inline">{livre.texto}</dd></div>}
    </dl>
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
      <SeusDados p={estado.perfil} escuro={escuro} />
      <ComoIsentar i={b.isencao} estado={estado} escuro={escuro} />
      <ul className={cx("mt-3 divide-y border-t pt-2", escuro ? "divide-white/10 border-white/10" : "divide-line border-line")}>
        {b.tipos.map((t) => <Tipo key={t.nome} t={t} isento={b.isencao} estado={estado} escuro={escuro} />)}
        {b.prouni && (
          <li className="py-3 last:pb-0">
            <p className="text-[14px] font-semibold">ProUni</p>
            <p className="mt-0.5 text-[13px] leading-relaxed">{b.prouni}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Pergunta nome="Você pode?" {...prouni(estado)} escuro={escuro} />
              <Pergunta nome="Precisa pagar?" tom="sucesso" resposta="Grátis" escuro={escuro}><p>A inscrição é no site do MEC, só pela nota do Enem.</p></Pergunta>
            </div>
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
      <Vale b={b} estado={estado} escuro={escuro} />
      <ParaVoce b={b} estado={estado} escuro={escuro} />
      {id === "fiap" && !semResumo && <CortesFiap estado={estado} escuro={escuro} />}
      <details open={aberto} className="group/bolsas mt-1.5">
        <summary className={cx("inline-flex min-h-9 cursor-pointer list-none items-center text-[13px] font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden", escuro ? "text-inv-ink" : "text-accent-text")}>
          <span className="group-open/bolsas:hidden">Ver tudo sobre as bolsas</span>
          <span className="hidden group-open/bolsas:inline">Fechar bolsas</span>
        </summary>
        <div className={cx("mt-1 rounded-2xl p-3.5", escuro ? "bg-white/[0.06]" : "border border-line bg-surface text-ink")}>
          <Conteudo b={b} estado={estado} escuro={escuro} />
        </div>
      </details>
    </section>
  );
}
