"use client";

import { mediaEnem } from "@/lib/dominio";
import { numero } from "@/lib/format";
import { AREAS_NOTAS } from "@/lib/sisu";
import { atualizar } from "@/lib/store";
import type { AppState, NotasEnem } from "@/lib/types";
import { Aviso, Card, CardHeader, Field, NumberInput, Segmented } from "./ui";

export function NotasCard({ estado, notas }: { estado: AppState; notas: NotasEnem }) {
  const fonte = estado.sisu.fonte;
  const temSim = estado.simulados.some((s) => s.tipo === "enem" && s.enem && mediaEnem(s.enem) != null);
  const media = mediaEnem(notas);
  return (
    <Card>
      <CardHeader
        titulo="Suas notas do Enem"
        sub="Use sua nota real, de simulado ou a nota que você quer atingir. O simulador calcula a média ponderada com os pesos oficiais de cada curso."
        acao={
          <Segmented<AppState["sisu"]["fonte"]>
            valor={fonte}
            onChange={(v) => atualizar((s) => { s.sisu.fonte = v; })}
            opcoes={[
              { valor: "manual", rotulo: "Digitar" },
              { valor: "ultimo", rotulo: "Último simulado" },
              { valor: "melhor", rotulo: "Melhor simulado" },
            ]}
          />
        }
      />
      {fonte !== "manual" && !temSim && (
        <div className="mb-3"><Aviso tom="alerta">Você ainda não registrou simulados Enem completos. Registre em Simulados ou digite as notas.</Aviso></div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {AREAS_NOTAS.map((a) => (
          <Field key={a.chave} label={a.rotulo}>
            <NumberInput
              value={notas[a.chave]}
              min={0}
              max={1000}
              step={0.1}
              placeholder="0–1000"
              disabled={fonte !== "manual"}
              onChange={(v) => atualizar((s) => { s.sisu.notas[a.chave] = v; })}
            />
          </Field>
        ))}
        <div className="flex flex-col justify-end">
          <p className="text-[13px] font-medium text-ink-2">Média simples</p>
          <p className="font-display tnum mt-1 text-[26px] font-semibold leading-10 text-ink">{media != null ? numero(media, 1) : "—"}</p>
        </div>
      </div>
    </Card>
  );
}
