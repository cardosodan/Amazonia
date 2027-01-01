"use client";

import { FONTE_PROUNI } from "@/data/prouniCortes";
import { numero } from "@/lib/format";
import { FONTES, type LinhaOutro } from "@/lib/outros";
import { AREAS_NOTAS, chance, type BaseSisu } from "@/lib/sisu";
import type { NotasEnem } from "@/lib/types";
import { IconAlert, IconStar } from "./icons";
import { alternarSalvo, sinal, useSalvos } from "./LinhaOutro";
import { Onde } from "./Onde";
import { DetalheCurso } from "./pages/Sisu";
import { EtiquetaRuf } from "./TagRuf";
import { Aviso, Badge, Button, cx, Painel, Stat } from "./ui";

/** Gaveta com tudo sobre uma oferta, do Sisu, da USP ou do ProUni. */
export function DetalheOutro({ l, base, notas, onFechar, onCurso, onFaculdade }: {
  l: LinhaOutro | null;
  base: BaseSisu | null;
  notas: NotasEnem;
  onFechar: () => void;
  /** Mostra o mesmo curso em todas as faculdades. */
  onCurso?: (l: LinhaOutro) => void;
  /** Mostra todos os cursos da faculdade. */
  onFaculdade?: (l: LinhaOutro) => void;
}) {
  const salvo = useSalvos().includes(l?.id ?? "");
  return (
    <Painel aberto={!!l} onFechar={onFechar} titulo={l ? `${l.curso} · ${l.ies}` : ""}>
      {l && (
        <>
          {l.sisu && base
            ? <DetalheCurso c={l.sisu} base={base} notas={notas} fav={salvo} onFav={() => alternarSalvo(l.id)} />
            : <Simples l={l} notas={notas} salvo={salvo} />}
          {(onCurso || onFaculdade) && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {onCurso && <Button className="h-auto! min-h-11 py-2 leading-tight" onClick={() => onCurso(l)}>{l.base} em todas as faculdades</Button>}
              {onFaculdade && <Button className="h-auto! min-h-11 py-2 leading-tight" onClick={() => onFaculdade(l)}>Todos os cursos da {l.ies}</Button>}
            </div>
          )}
        </>
      )}
    </Painel>
  );
}

function Simples({ l, notas, salvo }: { l: LinhaOutro; notas: NotasEnem; salvo: boolean }) {
  const ch = chance(l.margem);
  const soma = l.pesos?.reduce((s, p) => s + p, 0) ?? 1;
  const prouni = !l.publica;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-[14px] text-ink-2">{l.iesNome}</p>
          <p className="text-[13px] text-ink-3">{l.campus} · <Onde cidade={l.cidade} uf={l.uf} /></p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-3"><Badge tom={prouni ? "roxo" : "info"}>{FONTES[l.fonte]}</Badge><EtiquetaRuf ruf={l.ruf} /> {l.turno}{l.grau && ` · ${l.grau}`}</p>
        </div>
        <Button variante={salvo ? "secundario" : "primario"} tamanho="sm" onClick={() => alternarSalvo(l.id)}><IconStar size={15} filled={salvo} /> {salvo ? "Na minha lista" : "Adicionar à lista"}</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat rotulo={prouni ? `Corte do ProUni 20${l.rotuloCorte.slice(6)}` : l.rotuloCorte.replace("ch.", "chamada de 2026")} valor={numero(l.corte, 1)} />
        <Stat rotulo={prouni ? "Sua média simples" : "Sua nota ponderada"} valor={l.sua != null ? numero(l.sua, 1) : "—"} />
        <Stat rotulo="Margem" valor={l.margem != null ? sinal(l.margem) : "—"} detalhe={l.margem != null ? <Badge tom={ch.tom}>Chance {ch.rotulo.toLowerCase()}</Badge> : "digite suas notas"} />
      </div>
      {!l.ok && <Aviso tom="perigo" icone={<IconAlert size={16} />}>Suas notas não atingem o mínimo deste curso ({l.faltas.join(", ")}).</Aviso>}

      {l.historico && (
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-display mb-2 text-[15px] font-semibold">Cortes anteriores</h3>
          <table className="w-full text-[13.5px]">
            <tbody className="tnum">
              {l.historico.map((h) => {
                const m = h.valor != null && l.sua != null ? l.sua - h.valor : null;
                return (
                  <tr key={h.nome} className="border-t border-line first:border-0">
                    <td className="py-2 text-ink-2">{h.nome}</td>
                    <td className="py-2 text-right font-semibold">{h.valor != null ? numero(h.valor, 1) : <span className="font-normal text-ink-3">sem corte</span>}</td>
                    <td className={cx("w-20 py-2 text-right font-semibold", m == null ? "" : m >= 0 ? "text-success" : "text-danger")}>{m != null ? sinal(m) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[12px] text-ink-3">
            {prouni
              ? <>&quot;Sem corte&quot; quer dizer que o <a href={FONTE_PROUNI} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">painel do MEC</a> não tem a oferta ou só mostra 450, que é a nota mínima do programa. A última coluna é a sua folga em cada edição.</>
              : "Ponto final mínimo da ampla concorrência em cada chamada. A última coluna é a sua folga. Os pesos são os de 2027, então a comparação com anos anteriores é aproximada."}
          </p>
        </section>
      )}

      {l.pesos ? (
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h3 className="font-display mb-2 text-[15px] font-semibold">{l.rotuloPesos} e sua conta</h3>
          <table className="w-full text-[13.5px]">
            <thead><tr className="text-[12px] text-ink-3"><th className="pb-1.5 text-left font-medium">Área</th><th className="pb-1.5 text-right font-medium">Peso</th><th className="pb-1.5 text-right font-medium">Mínima</th><th className="pb-1.5 text-right font-medium">Sua nota</th></tr></thead>
            <tbody className="tnum">
              {AREAS_NOTAS.map((a, i) => (
                <tr key={a.chave} className="border-t border-line">
                  <td className="py-1.5">{a.rotulo}</td>
                  <td className="py-1.5 text-right font-semibold">{numero(l.pesos![i], l.pesos![i] % 1 ? 1 : 0)}</td>
                  <td className="py-1.5 text-right text-ink-3">{l.min?.[i] || "—"}</td>
                  <td className="py-1.5 text-right">{notas[a.chave] != null ? numero(notas[a.chave], 1) : "—"}</td>
                </tr>
              ))}
              <tr className="border-t border-line-strong font-semibold"><td className="py-1.5">Média ponderada</td><td className="py-1.5 text-right">{numero(soma, soma % 1 ? 1 : 0)}</td><td /><td className="py-1.5 text-right">{l.sua != null ? numero(l.sua, 1) : "—"}</td></tr>
            </tbody>
          </table>
        </section>
      ) : (
        <Aviso>O ProUni usa a média simples das 5 notas, sem pesos. Bolsa de {l.fonte === "p50" ? "50%: renda de até 3 salários mínimos" : "100%: renda de até 1,5 salário mínimo"} por pessoa da família.</Aviso>
      )}
    </div>
  );
}
