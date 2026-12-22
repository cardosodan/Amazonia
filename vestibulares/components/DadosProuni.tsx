"use client";

import { atualizar } from "@/lib/store";
import type { Perfil } from "@/lib/types";
import { Field, NumberInput, Select } from "./ui";

/** Renda, pessoas da casa, salário mínimo e escola: o que decide se dá para concorrer ao ProUni. */
export function DadosProuni({ p }: { p: Perfil }) {
  const set = (fn: (x: Perfil) => void) => atualizar((s) => fn(s.perfil));
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Renda bruta mensal da família (R$)" hint="Some salários, aposentadorias e outras rendas de todos que moram na casa.">
        <NumberInput value={p.rendaFamiliar} min={0} onChange={(v) => set((x) => { x.rendaFamiliar = v; })} />
      </Field>
      <Field label="Pessoas na família" hint="Incluindo você.">
        <NumberInput value={p.pessoasFamilia} min={1} step={1} onChange={(v) => set((x) => { x.pessoasFamilia = v; })} />
      </Field>
      <Field label="Salário mínimo vigente (R$)" hint="Confira o valor do ano da inscrição.">
        <NumberInput value={p.salarioMinimo} min={0} onChange={(v) => set((x) => { x.salarioMinimo = v ?? 0; })} />
      </Field>
      <Field label="Onde você fez o ensino médio">
        <Select value={p.escola} onChange={(e) => set((x) => { x.escola = e.target.value as Perfil["escola"]; })}>
          <option value="publica">Escola pública (todo o ensino médio)</option>
          <option value="privada-bolsa-integral">Particular com bolsa integral</option>
          <option value="privada-bolsa-parcial">Particular com bolsa parcial</option>
          <option value="privada">Particular sem bolsa</option>
        </Select>
      </Field>
    </div>
  );
}
