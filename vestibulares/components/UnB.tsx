"use client";

import Link from "next/link";
import { useState } from "react";
import { ACESSO_ENEM_UNB, FONTE_UNB_EDITAL, FONTE_UNB_RESULTADO, FONTE_UNB_SISU27, PESOS_UNB } from "@/data/unb";
import { rufDe } from "@/data/ruf";
import { numero } from "@/lib/format";
import { chance, notaPonderada, porFolga } from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import { Pesos } from "./Pesos";
import { avisar } from "./Toasts";
import type { NotasEnem } from "@/lib/types";
import { IconStar } from "./icons";
import { Badge, Card, cx } from "./ui";

/** Compara a sua nota com o corte mais recente de cada curso da UnB (Acesso Enem 2026). */
export function linhasUnB(notas: NotasEnem, area = "todas") {
  const sua = notaPonderada(notas, PESOS_UNB);
  return ACESSO_ENEM_UNB.filter((c) => area === "todas" || c.chave === area)
    .map((c) => {
      const margem = sua != null ? sua - c.corte : null;
      return { ...c, sua, margem, ch: chance(margem), na2: margem != null && margem < 0 && c.corte2 != null && sua! >= c.corte2 };
    })
    .sort((a, b) => (sua != null ? porFolga(a, b) : b.corte - a.corte));
}

export function UnB({ notas, area, aberta: inicial }: { notas: NotasEnem; area: string; aberta: boolean }) {
  const [aberta, setAberta] = useState(inicial);
  const favs = useEstado()?.sisu.favoritos ?? [];
  const alternarFav = (id: number) => {
    const k = String(id);
    const tinha = favs.includes(k);
    atualizar((s) => { s.sisu.favoritos = tinha ? s.sisu.favoritos.filter((x) => x !== k) : [...s.sisu.favoritos, k]; });
    avisar(tinha ? "Removido da sua lista do Sisu" : "Salvo na sua lista do Sisu", tinha ? "info" : "estrela");
  };
  const linhas = linhasUnB(notas, area);
  if (!linhas.length) return null;
  const temNota = linhas[0].sua != null;
  const passa = linhas.filter((l) => (l.margem ?? -1) >= 0).length;
  const na2 = linhas.filter((l) => l.na2).length;
  const ruf = rufDe("unb");
  return (
    <Card padded={false}>
      <button type="button" onClick={() => setAberta((v) => !v)} aria-expanded={aberta} className="flex w-full flex-col gap-2 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[18px] font-semibold text-ink">UnB</span>
            {ruf && <span className="tnum whitespace-nowrap rounded-full bg-inv px-2 py-px text-[11px] font-semibold text-inv-ink">RUF #{ruf.publica}</span>}
            <span className="text-[13px] text-ink-3">Acesso Enem 2026, seleção própria pela nota do Enem</span>
          </p>
          <p className="text-[12.5px] text-ink-3">Brasília · {linhas.length} curso{linhas.length > 1 ? "s" : ""} · cortes de {numero(Math.min(...linhas.map((l) => l.corte)), 0)} a {numero(Math.max(...linhas.map((l) => l.corte)), 0)}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {temNota && <Badge tom={passa ? "sucesso" : "neutro"}>{passa ? `Passa em ${passa} de ${linhas.length}` : "Ainda não passa"}</Badge>}
          {na2 > 0 && <Badge tom="alerta">+{na2} na 2ª chamada</Badge>}
          <span className="text-[12.5px] font-medium text-accent-text">{aberta ? "Fechar" : "Ver cursos"}</span>
        </div>
      </button>
      {aberta && (
        <div className="overflow-x-auto border-t border-line">
          <p className="px-4 pb-3 pt-3 text-[13px] text-ink-2">
            O Acesso Enem não é o Sisu: a inscrição é separada, gratuita e online, e as vagas são para o 2º semestre. No Sisu 2027 a UnB também oferta estes cursos, com os mesmos pesos, mas o corte lá tende a ser mais alto: quase todos têm só 1 vaga de ampla concorrência. Em 2026, as engenharias do Gama fecharam em 767,6 no Sisu e em 696,9 aqui.
          </p>
          <table className="tabela-cards w-full min-w-[640px] text-[13.5px]">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="px-4 py-2 font-medium">Curso</th>
                <th className="px-2 py-2 text-right font-medium">Sua nota</th>
                <th className="px-2 py-2 text-right font-medium">Corte 2026</th>
                <th className="px-2 py-2 text-right font-medium">2ª chamada</th>
                <th className="px-2 py-2 text-right font-medium">Margem</th>
                <th className="px-4 py-2 font-medium">Chance</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.curso} className="border-t border-line">
                  <td data-label="Curso" data-full className="px-4 py-2 font-medium text-ink">
                    <span className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => alternarFav(l.sisuId)}
                        aria-pressed={favs.includes(String(l.sisuId))}
                        aria-label={`${favs.includes(String(l.sisuId)) ? "Tirar" : "Salvar"} ${l.curso} ${favs.includes(String(l.sisuId)) ? "da" : "na"} sua lista do Sisu`}
                        className={cx("-m-2 shrink-0 p-2 transition active:scale-90", favs.includes(String(l.sisuId)) ? "text-warn" : "text-ink-3 hover:text-warn")}
                      >
                        <IconStar size={16} filled={favs.includes(String(l.sisuId))} />
                      </button>
                      <span>{l.curso}<span className="block text-[12px] font-normal text-ink-3">{l.campus} · {l.turno} · {l.vagas} vagas de ampla aqui · no Sisu 2027: {l.sisu27[0]} vagas, {l.sisu27[1]} de ampla</span><Pesos p={PESOS_UNB} rotulo="Pesos" className="mt-1.5" /></span>
                    </span>
                  </td>
                  <td data-label="Sua nota" className="tnum px-2 py-2 text-right">{l.sua != null ? numero(l.sua, 1) : "—"}</td>
                  <td data-label="Corte 2026" className="tnum px-2 py-2 text-right font-semibold">{numero(l.corte, 1)}</td>
                  <td data-label="2ª chamada" className="tnum px-2 py-2 text-right text-ink-2">{l.corte2 != null ? numero(l.corte2, 1) : "—"}</td>
                  <td data-label="Margem" className={cx("tnum px-2 py-2 text-right", l.margem == null ? "" : l.margem >= 0 ? "text-success" : "text-danger")}>{l.margem != null ? `${l.margem >= 0 ? "+" : ""}${numero(l.margem, 1)}` : "—"}</td>
                  <td data-label="Chance" className="px-4 py-2">{l.na2 ? <Badge tom="alerta">Passaria na 2ª chamada</Badge> : <Badge tom={l.ch.tom}>{l.ch.rotulo}</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 pb-3 pt-1 text-[12px] text-ink-3">
            Pesos: LC 2, CH 2, CN 4, MT 4, RED 2 (<a href={FONTE_UNB_EDITAL} target="_blank" rel="noopener noreferrer" className="underline">edital de abertura</a>). A UnB não publica uma lista de cortes: calculamos pela nota de quem ficou na última vaga de ampla concorrência no <a href={FONTE_UNB_RESULTADO} target="_blank" rel="noopener noreferrer" className="underline">resultado final</a>. No Acesso Enem 2026 as engenharias do Gama tiveram entrada única, com o curso escolhido depois. No Sisu 2027 cada uma tem as próprias vagas (<a href={FONTE_UNB_SISU27} target="_blank" rel="noopener noreferrer" className="underline">termo de adesão</a>). A estrela salva o curso do Sisu na <Link href="/sisu/" className="underline">sua lista</Link>.
          </p>
        </div>
      )}
    </Card>
  );
}
