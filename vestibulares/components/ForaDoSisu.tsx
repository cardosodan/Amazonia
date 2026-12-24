"use client";

import Link from "next/link";
import { useState } from "react";
import { ENEM_USP } from "@/data/enemUsp";
import { EXAMES } from "@/data/exames";
import { FORA_DO_SISU, type ProcessoFora } from "@/data/foraSisu";
import { CURSOS_SITE } from "@/lib/cursos";
import { dataCurta, diasAte, fechou, hojeISO, numero } from "@/lib/format";
import { resultadoDe } from "@/lib/resultados";
import { chance, notaPonderada, notasCompletas, porFolga } from "@/lib/sisu";
import type { NotasEnem } from "@/lib/types";
import { inscricaoFeita } from "@/lib/feitas";
import { useEstado } from "@/lib/store";
import { BotaoInscrito } from "./BotaoInscrito";
import { Pesos } from "./Pesos";
import { linhasUnB } from "./UnB";
import { Aviso, Badge, Card, cx, LinkButton } from "./ui";
import { LinhaResultado } from "./VerResultado";

function prazo(exame: string, ciclo: string) {
  const j = EXAMES.find((e) => e.id === exame)?.janelas?.find((x) => x.ciclo === ciclo);
  if (!j) return null;
  const hoje = hojeISO();
  const d = diasAte(j.fim);
  const encerrada = fechou(j);
  const aberta = (j.ini ?? j.fim) <= hoje && !encerrada;
  return {
    j, aberta, encerrada,
    // sem edital, a data é só a do ano anterior: não dá para dizer que já abriu
    texto: encerrada ? "Encerrada" : aberta && !j.confirmada ? "Confira se já abriu" : !aberta ? `Abre em ${dataCurta(j.ini!)}${j.confirmada ? "" : " (estimado)"}` : d === 0 ? "Fecha hoje" : d === 1 ? "Fecha amanhã" : `Até ${dataCurta(j.fim)} · ${d} dias`,
    urgente: aberta && d <= 3,
  };
}

/** Quando a primeira seleção do ano fecha, vale a segunda (só a UFU, por enquanto). */
const atual = (p: ProcessoFora): ProcessoFora => (p.depois && prazo(p.exame, p.ciclo)?.encerrada ? { ...p, ...p.depois } : p);

/** Topo de "Onde eu passo": inscrições pelo Enem, fora do Sisu, que fecham nos próximos dias. */
export function FechandoLogo({ notas }: { notas: NotasEnem }) {
  const estado = useEstado();
  const lista = FORA_DO_SISU.filter((p) => p.aceita2026 && prazo(p.exame, p.ciclo)?.urgente && !(estado && inscricaoFeita(estado, p.exame, p.ciclo)));
  if (!lista.length) return null;
  return <div className="space-y-4">{lista.map((p) => <Processo key={p.exame} p={p} notas={notas} />)}</div>;
}

/** Aba "Sem gastar o Sisu": seleções das públicas pela nota do Enem com inscrição própria. */
export function ForaDoSisu({ notas, irPara }: { notas: NotasEnem; irPara: (aba: "sp" | "publicas") => void }) {
  const completas = notasCompletas(notas);
  const usp = ENEM_USP.filter((c) => {
    const sua = notaPonderada(notas, c.pesos);
    const corte = c.c2026c3[0] ?? c.c2026[0];
    return sua != null && corte != null && sua >= corte;
  }).length;
  const unb = linhasUnB(notas);
  const unbPassa = unb.filter((l) => (l.margem ?? -1) >= 0).length;
  const unb2 = unb.filter((l) => l.na2).length;
  const [ids] = useState(() =>
    FORA_DO_SISU.map(atual).sort((a, b) => {
      const [x, y] = [prazo(a.exame, a.ciclo), prazo(b.exame, b.ciclo)];
      return Number(!a.aceita2026) - Number(!b.aceita2026) || Number(x?.encerrada) - Number(y?.encerrada) || (x?.j.fim ?? "9").localeCompare(y?.j.fim ?? "9");
    }));
  /** Sem edital ainda: as datas são as de 2026. */
  const semEdital = (p: ProcessoFora) => { const x = prazo(p.exame, p.ciclo); return !!x && !x.j.confirmada && !x.encerrada; };
  const depois = ids.filter(semEdital);
  return (
    <div className="space-y-4">
      <Aviso tom="info">
        Estas universidades têm inscrição própria pela nota do Enem. Você pode se inscrever em todas e ainda usar as suas 2 opções do Sisu. Só não dá para ficar matriculado em duas públicas ao mesmo tempo: se passar em mais de uma, escolha.
      </Aviso>
      <div className="grid gap-4 lg:grid-cols-2">
        <Resumo
          sigla="USP" titulo="Enem-USP 2027" p={prazo("enem-usp", "Ingresso 2027")} exameId="enem-usp"
          texto="1.500 vagas, 684 de ampla concorrência. Só vale o Enem 2026. Taxa de R$ 50, paga até 11/01. 1ª chamada em 26/01."
          selo={completas ? (usp ? `Passa em ${usp} de ${ENEM_USP.length}` : "Ainda não passa") : null} bom={usp > 0}
          acao={() => irPara("sp")} site="https://www.fuvest.br/enem-usp/"
        />
        <Resumo
          sigla="UnB" titulo="Acesso Enem 2027" p={prazo("acesso-enem-unb", "Ingresso 2027/2")} exameId="acesso-enem-unb"
          texto="Grátis e online, com vagas só no 2º semestre. O edital de 2027 ainda não saiu: as datas repetem as de 2026."
          selo={completas ? (unbPassa ? `Passa em ${unbPassa} de ${unb.length}` : "Ainda não passa") : null} extra={unb2 ? `+${unb2} na 2ª chamada` : undefined} bom={unbPassa > 0}
          acao={() => irPara("publicas")} site="https://www.cebraspe.org.br/vestibulares/"
        />
      </div>
      {ids.filter((p) => !semEdital(p)).map((p) => <Processo key={p.exame} p={p} notas={notas} />)}
      {depois.length > 0 && (
        <>
          <div className="pt-4">
            <h2 className="font-display text-[22px] font-bold leading-tight tracking-[-0.02em] text-ink">Ainda em 2027, sem edital</h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">São vagas que sobram do Sisu ou do vestibular, quase todas para o 2º semestre. Os editais de 2027 não saíram: datas, cursos e regras são os de 2026 e podem mudar.</p>
          </div>
          {depois.map((p) => <Processo key={p.exame} p={p} notas={notas} />)}
        </>
      )}
      <p className="text-[12.5px] leading-relaxed text-ink-3">
        O ProUni também não usa as opções do Sisu: veja a aba <b>ProUni nas particulares</b>. Datas e regras podem mudar por retificação. Confirme no site oficial antes de se inscrever. Todos os prazos também estão em <Link href="/inscricoes/" className="text-accent-text underline">Inscrições</Link>.
      </p>
    </div>
  );
}

function Resumo({ sigla, titulo, p, exameId, texto, selo, extra, bom, acao, site }: { sigla: string; titulo: string; p: ReturnType<typeof prazo>; exameId: string; texto: string; selo: string | null; extra?: string; bom: boolean; acao: () => void; site: string }) {
  const res = resultadoDe(exameId, p?.j.ciclo);
  return (
    <Card className="flex flex-col">
      <Topo sigla={sigla} titulo={titulo} p={p} />
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{texto}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {selo && <Badge tom={bom ? "sucesso" : "neutro"}>{selo} (corte 2026)</Badge>}
        {extra && <Badge tom="alerta">{extra}</Badge>}
      </div>
      {res?.onde && <LinhaResultado quando={res.quando} onde={res.onde} nome={sigla} className="mt-3" />}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <button type="button" onClick={acao} className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-semibold text-surface transition active:scale-[0.97]">Ver cursos e cortes</button>
        <LinkButton href={site}>Site oficial</LinkButton>
        {p?.aberta && <BotaoInscrito exameId={exameId} ciclo={p.j.ciclo} nome={sigla} />}
      </div>
    </Card>
  );
}

function Topo({ sigla, titulo, p }: { sigla: string; titulo: string; p: ReturnType<typeof prazo> }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
      <h3 className="min-w-0">
        <span className="font-display block text-[20px] font-bold leading-tight text-ink">{sigla}</span>
        <span className="block text-[13px] text-ink-3">{titulo}</span>
      </h3>
      {p && <Badge tom={p.encerrada ? "neutro" : p.urgente ? "perigo" : p.aberta ? "sucesso" : "alerta"}>{p.texto}</Badge>}
    </div>
  );
}

function Processo({ p, notas }: { p: ProcessoFora; notas: NotasEnem }) {
  const pr = prazo(p.exame, p.ciclo);
  const ver = resultadoDe(p.exame, p.ciclo);
  const estado = useEstado();
  const feita = !!estado && !!pr?.aberta && inscricaoFeita(estado, p.exame, p.ciclo);
  const sua = p.aceita2026 && p.pesos ? notaPonderada(notas, p.pesos) : null;
  const linhas = p.cursos.map((c) => {
    const corte = c.ref?.valor ?? c.estimativa?.ultima ?? null;
    const nota = c.pesos && p.aceita2026 ? notaPonderada(notas, c.pesos) : sua;
    return { c, corte, nota, margem: nota != null && corte != null ? nota - corte : null };
  });
  if (linhas.every((l) => l.margem != null)) linhas.sort(porFolga);
  /** Com edital publicado e a inscrição aberta. */
  const podeJa = p.aceita2026 && !!pr?.aberta && pr.j.confirmada;
  /** O de maior margem, só quando há mais de um para comparar. */
  const facil = linhas.length > 1 && linhas.every((l) => l.margem != null) ? linhas.reduce((a, b) => (b.margem! > a.margem! ? b : a)).c : null;
  return (
    <Card className={cx(pr?.encerrada && "opacity-70")}>
      <Topo sigla={p.sigla} titulo={p.titulo} p={pr} />
      {!p.aceita2026 && <div className="mt-3"><Aviso tom="alerta">{p.aviso}</Aviso></div>}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] sm:grid-cols-4">
        <div><dt className="text-[12px] text-ink-3">{sua != null ? "Sua nota aqui" : "Enem aceito"}</dt><dd className={cx("tnum text-ink", sua != null ? "font-display text-[20px] font-bold leading-tight" : "font-medium")}>{sua != null ? numero(sua, 1) : p.enem}</dd></div>
        <div><dt className="text-[12px] text-ink-3">Taxa</dt><dd className="font-medium text-ink">{p.taxa}</dd></div>
        {sua != null && <div><dt className="text-[12px] text-ink-3">Enem aceito</dt><dd className="font-medium text-ink">{p.enem}</dd></div>}
      </dl>
      {ver?.onde && <LinhaResultado quando={p.resultado} onde={ver.onde} nome={p.sigla} className="mt-3" />}
      {p.notaCortes && <p className="mt-3 text-[13px] leading-relaxed text-ink-2"><b>Notas de corte.</b> {p.notaCortes}</p>}
      {p.cursos.some((c) => c.posicao) && <p className="mt-3 text-[13px] text-ink-2"><b>Notas estimadas</b> do último chamado em 2026 na ampla concorrência. A diferença é em relação à última chamada:</p>}
      {linhas.length > 0 && <ul className="mt-3 divide-y divide-line border-y border-line text-[13.5px]">
        {linhas.map(({ c, nota, margem: m }) => {
          const ch = chance(m);
          return (
            <li key={c.curso + c.onde} className="py-2">
              <div className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="font-medium text-ink">{c.chave ? CURSOS_SITE[c.chave] : c.curso}</span>
                <span className="block text-[12.5px] text-ink-3">{c.onde}{c.vagas ? ` · ${c.vagas} vagas${c.ac ? `, ${c.ac} de ampla` : ""}` : c.ac ? ` · ${c.ac} vagas de ampla` : ""}</span>
                {c.pesos && nota != null && <span className="tnum block text-[12.5px] text-ink-2">Sua nota aqui: <b className="text-ink">{numero(nota, 1)}</b></span>}
                {m != null && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    <Badge tom={ch.tom}>{ch.rotulo}</Badge>
                    {c === facil && <Badge tom="neutro">Sua melhor chance aqui</Badge>}
                  </span>
                )}
              </span>
              {c.ref && (
                <span className="tnum shrink-0 text-right text-[12.5px] text-ink-3">
                  {c.ref.nome}: <b className="text-ink">{numero(c.ref.valor, 1)}</b>
                  {m != null && <span className={cx("block font-semibold", m >= 0 ? "text-success" : "text-danger")}>{m >= 0 ? "+" : ""}{numero(m, 1)}</span>}
                </span>
              )}
              {c.estimativa && (
                <span className="tnum shrink-0 text-right text-[12.5px] text-ink-3">
                  1ª chamada: <b className="text-ink">~{c.estimativa.primeira}</b>
                  <span className="block">Última: <b className="text-ink">~{c.estimativa.ultima}</b></span>
                  {m != null && <span className={cx("block font-semibold", m >= 0 ? "text-success" : "text-danger")}>{m >= 0 ? "+" : ""}{numero(m, 0)}</span>}
                </span>
              )}
              </div>
              {(c.pesos ?? p.pesos) && <Pesos p={(c.pesos ?? p.pesos)!} rotulo={p.pesosRotulo ?? "Pesos"} className="mt-1.5" />}
              {c.posicao && (
                <p className="tnum mt-1 text-[12.5px] leading-relaxed text-ink-3">
                  Chamou do {c.posicao.geral[0]}º ao {c.posicao.geral[1]}º de {c.posicao.de}. Escola pública: até o {c.posicao.publica[1]}º{c.estimativa && <> (<b className="text-ink-2">~{c.estimativa.publica}</b>)</>}. Com PPI: até o {c.posicao.ppi[1]}º.
                </p>
              )}
              {c.chamadas && (
                <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {c.chamadas.map((x) => {
                    const d = nota != null ? nota - x.valor : null;
                    return (
                      <div key={x.nome} className="rounded-xl bg-surface-2 px-3 py-2">
                        <dt className="text-[12px] leading-tight text-ink-3">{x.nome}</dt>
                        <dd className="tnum mt-0.5 font-semibold text-ink">{numero(x.valor, x.valor <= 10 ? 2 : 1)}{d != null && <span className={cx("ml-1.5 text-[12.5px]", d >= 0 ? "text-success" : "text-danger")}>{d >= 0 ? "+" : ""}{numero(d, 1)}</span>}</dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </li>
          );
        })}
      </ul>}
      <p className="mt-3 text-[12.5px] leading-relaxed text-ink-3">{p.regra} {p.aceita2026 && p.aviso}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {!pr?.encerrada && p.inscricao !== p.fonte.url && <LinkButton href={p.inscricao} variante={podeJa && !feita ? "primario" : undefined}>{podeJa && !feita ? "Fazer a inscrição" : "Site oficial"}</LinkButton>}
        {(pr?.aberta || pr?.encerrada) && p.aceita2026 && <BotaoInscrito exameId={p.exame} ciclo={p.ciclo} nome={p.sigla} />}
        <a href={p.fonte.url} target="_blank" rel="noopener noreferrer" className="text-[12.5px] text-accent-text underline">Fonte: {p.fonte.rotulo}</a>
        {p.fonteCortes && <a href={p.fonteCortes.url} target="_blank" rel="noopener noreferrer" className="text-[12.5px] text-accent-text underline">Cortes: {p.fonteCortes.rotulo}</a>}
      </div>
    </Card>
  );
}
