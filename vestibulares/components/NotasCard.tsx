"use client";

import { ANOS_ACERTOS } from "@/data/acertosTri";
import { notaPorAcertos } from "@/lib/acertos";
import { mediaEnem } from "@/lib/dominio";
import { numero } from "@/lib/format";
import { AREAS_NOTAS } from "@/lib/sisu";
import { atualizar } from "@/lib/store";
import type { AppState, NotasEnem } from "@/lib/types";
import { Aviso, Card, CardHeader, Field, NumberInput, Segmented } from "./ui";

/** "Ciências da Natureza" não cabe em três colunas no celular: lá vira só "Natureza". */
function RotuloArea({ nome }: { nome: string }) {
  const curto = nome.replace(/^Ciências (da )?/, "");
  return curto === nome ? <>{nome}</> : <><span className="sm:hidden">{curto}</span><span className="max-sm:hidden">{nome}</span></>;
}

/**
 * Notas do Enem usadas nos simuladores. Quatro jeitos de informar: a nota
 * oficial, a quantidade de acertos (estimada pela TRI), o último ou o melhor
 * simulado registrado.
 */
export function NotasCard({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const fonte = estado.sisu.fonte;
  const temSim = estado.simulados.some((s) => s.tipo === "enem" && s.enem && mediaEnem(s.enem) != null);
  const media = mediaEnem(notas);
  const porAcertos = fonte === "acertos";
  return (
    <Card>
      <CardHeader
        titulo="Suas notas do Enem"
        sub={
          porAcertos
            ? "Digite quantas questões você acertou em cada área (de 0 a 45) e a nota da redação. O site estima a nota de cada área pela TRI e calcula a média."
            : "Use sua nota oficial, de simulado ou a nota que você quer atingir. O simulador calcula a média ponderada com os pesos oficiais de cada curso."
        }
        acao={
          <Segmented<AppState["sisu"]["fonte"]>
            valor={fonte}
            onChange={(v) => atualizar((s) => { s.sisu.fonte = v; })}
            opcoes={[
              { valor: "manual", rotulo: "Nota oficial" },
              { valor: "acertos", rotulo: "Acertos" },
              { valor: "ultimo", rotulo: "Último simulado" },
              { valor: "melhor", rotulo: "Melhor simulado" },
            ]}
          />
        }
      />
      {(fonte === "ultimo" || fonte === "melhor") && !temSim && (
        <div className="mb-3"><Aviso tom="alerta">Você ainda não registrou simulados Enem completos. Registre em Simulados ou digite as notas.</Aviso></div>
      )}
      <div className="grid grid-cols-3 gap-x-2.5 gap-y-3 sm:gap-3 lg:grid-cols-6">
        {AREAS_NOTAS.map((a) => {
          if (porAcertos && a.chave !== "red") {
            const k = a.chave;
            const est = notaPorAcertos(k, estado.sisu.acertos[k]);
            return (
              <Field key={k} label={<RotuloArea nome={a.rotulo} />} hint={est ? <>≈ nota <b className="tnum text-ink">{numero(est.nota, 0)}</b> <span className="tnum">({numero(est.min, 0)}–{numero(est.max, 0)})</span></> : "acertos, de 0 a 45"}>
                <NumberInput
                  value={estado.sisu.acertos[k]}
                  min={0}
                  max={45}
                  step={1}
                  placeholder="0–45"
                  onChange={(v) => atualizar((s) => { s.sisu.acertos[k] = v == null ? null : Math.max(0, Math.min(45, Math.round(v))); })}
                />
              </Field>
            );
          }
          return (
            <Field key={a.chave} label={<RotuloArea nome={a.rotulo} />} hint={((porAcertos ? estado.sisu.notas.red : notas[a.chave]) ?? 0) > 1000 ? <span className="text-danger">Passa de 1000. Confira a vírgula.</span> : porAcertos ? "nota de 0 a 1000" : undefined}>
              <NumberInput
                value={porAcertos ? estado.sisu.notas.red : notas[a.chave]}
                min={0}
                max={1000}
                step={a.chave === "red" ? 20 : 0.1}
                placeholder="0–1000"
                disabled={fonte === "ultimo" || fonte === "melhor"}
                onChange={(v) => atualizar((s) => { s.sisu.notas[a.chave] = v; })}
              />
            </Field>
          );
        })}
        <div className="flex flex-col justify-end">
          <p className="text-[13px] font-medium text-ink-2">Média simples{porAcertos ? " (estimada)" : ""}</p>
          <p className="font-display tnum mt-1 text-[26px] font-semibold leading-10 text-ink">{media != null ? numero(media, 1) : "—"}</p>
        </div>
      </div>
      {porAcertos && (
        <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
          A nota estimada é a mediana das notas oficiais de quem teve o mesmo número de acertos no Enem {ANOS_ACERTOS}, e entre parênteses fica a faixa típica. Na TRI, a nota muda conforme <i>quais</i> questões você acertou: o erro típico é de 15 a 35 pontos por área. Base: microdados do Inep, organizados pelo projeto{" "}
          <a href="https://github.com/Abuhlaurent/meu-enem" target="_blank" rel="noopener noreferrer" className="text-accent-text underline">Meu ENEM</a>.
        </p>
      )}
    </Card>
  );
}
