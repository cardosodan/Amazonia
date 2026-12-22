"use client";

import Link from "next/link";
import { atualizar, useEstado } from "@/lib/store";
import { mediaEnem, notasDoSisu } from "@/lib/dominio";
import { dinheiro, numero } from "@/lib/format";
import type { Perfil } from "@/lib/types";
import { INSTITUICOES } from "@/data/instituicoes";
import { IconAlert, IconCheck, IconExternal, IconInfo, IconX } from "../icons";
import { Aviso, Badge, Card, CardHeader, Carregando, Field, LinkButton, NumberInput, PageHeader, Select } from "../ui";

function Linha({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 py-1.5">
      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${ok == null ? "bg-surface-3 text-ink-3" : ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
        {ok == null ? "?" : ok ? <IconCheck size={13} /> : <IconX size={13} />}
      </span>
      <span className="text-[14px] text-ink">{children}</span>
    </li>
  );
}

export function Prouni() {
  const estado = useEstado();
  if (!estado) return <Carregando />;
  const p = estado.perfil;
  const set = (fn: (x: Perfil) => void) => atualizar((s) => fn(s.perfil));
  const notas = notasDoSisu(estado);
  const media = mediaEnem(notas);
  const percapita = p.rendaFamiliar != null && p.pessoasFamilia ? p.rendaFamiliar / p.pessoasFamilia : null;
  const emSM = percapita != null ? percapita / p.salarioMinimo : null;

  const notaOk = media == null ? null : media >= 450 && (notas.red ?? 0) > 0;
  const integral = emSM != null && emSM <= 1.5;
  const parcial = emSM != null && emSM <= 3;
  const escolaOk = p.escola === "publica" || p.escola === "privada-bolsa-integral";
  const resultado =
    emSM == null || notaOk == null ? null : !notaOk ? "nota" : integral ? "integral" : parcial ? "parcial" : "renda";

  const comProuni = INSTITUICOES.filter((i) => i.ingresso.includes("ProUni"));
  const bolsasProprias = INSTITUICOES.filter((i) => i.bolsas);

  return (
    <>
      <PageHeader
        kicker="Financiar"
        titulo="ProUni, Fies e bolsas"
        sub="Simule se você tem direito a bolsa do ProUni ou ao Fies e conheça as bolsas próprias das faculdades de tecnologia."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader titulo="Seus dados" sub="Ficam só no seu navegador." />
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
            <Field label="Onde você cursa o ensino médio">
              <Select value={p.escola} onChange={(e) => set((x) => { x.escola = e.target.value as Perfil["escola"]; })}>
                <option value="publica">Escola pública (todo o ensino médio)</option>
                <option value="privada-bolsa-integral">Privada com bolsa integral</option>
                <option value="privada-bolsa-parcial">Privada com bolsa parcial</option>
                <option value="privada">Privada sem bolsa</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-surface-2 p-3 text-center">
            <div><p className="text-[12px] text-ink-3">Renda por pessoa</p><p className="tnum font-semibold">{dinheiro(percapita)}</p></div>
            <div><p className="text-[12px] text-ink-3">Em salários mínimos</p><p className="tnum font-semibold">{emSM != null ? numero(emSM, 2) : "—"}</p></div>
            <div><p className="text-[12px] text-ink-3">Média Enem</p><p className="tnum font-semibold">{media != null ? numero(media, 1) : "—"}</p></div>
          </div>
          <p className="mt-2 text-[12px] text-ink-3">
            A média vem das notas da página <Link href="/sisu" className="text-accent-text underline">Sisu</Link> (digitadas ou do simulado escolhido).
          </p>
        </Card>

        <Card>
          <CardHeader titulo="Resultado da simulação" />
          {resultado == null ? (
            <Aviso icone={<IconInfo size={16} />}>Preencha renda, pessoas e suas notas do Enem para ver o resultado.</Aviso>
          ) : resultado === "integral" ? (
            <Aviso tom="sucesso" icone={<IconCheck size={16} />}><strong>Perfil de bolsa integral (100%)</strong>: renda por pessoa de até 1,5 salário mínimo.</Aviso>
          ) : resultado === "parcial" ? (
            <Aviso tom="acento" icone={<IconCheck size={16} />}><strong>Perfil de bolsa parcial (50%)</strong>: renda por pessoa de até 3 salários mínimos. Considere também o Fies para o restante.</Aviso>
          ) : resultado === "nota" ? (
            <Aviso tom="perigo" icone={<IconAlert size={16} />}>A média do Enem precisa ser de pelo menos 450, com redação acima de zero.</Aviso>
          ) : (
            <Aviso tom="alerta" icone={<IconAlert size={16} />}>Pela renda, você não entra no ProUni (limite de 3 salários mínimos por pessoa). Veja as bolsas próprias das faculdades abaixo.</Aviso>
          )}
          <ul className="mt-3">
            <Linha ok={notaOk}>Média de pelo menos 450 e redação acima de zero</Linha>
            <Linha ok={emSM == null ? null : integral}>Integral: renda por pessoa ≤ 1,5 SM ({dinheiro(p.salarioMinimo * 1.5)})</Linha>
            <Linha ok={emSM == null ? null : parcial}>Parcial: renda por pessoa ≤ 3 SM ({dinheiro(p.salarioMinimo * 3)})</Linha>
            <Linha ok={escolaOk}>
              Ensino médio em escola pública ou em particular com bolsa integral
              <span className="block text-[12.5px] text-ink-3">A fila segue esta ordem, e a nota vale dentro de cada grupo: 1) todo em pública; 2) parte em pública e parte em particular com bolsa integral; 3) parte em pública e parte em particular com bolsa parcial ou sem bolsa; 4) todo em particular com bolsa integral; 5) todo em particular com bolsa parcial ou sem bolsa.</span>
            </Linha>
          </ul>
          <div className="mt-4 rounded-xl border border-line p-3">
            <p className="text-[14px] font-semibold">Fies</p>
            <p className="mt-1 text-[13.5px] text-ink-2">
              Exige média de pelo menos 450 no Enem, redação acima de zero e renda por pessoa de até 3 SM.
              {emSM != null && (emSM <= 3 ? " Pela renda, você se enquadra." : " Pela renda, você não se enquadra.")}
              {emSM != null && emSM <= 0.5 && " Com renda de até ½ SM por pessoa, o Fies Social pode financiar até 100%."}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <LinkButton href="https://acessounico.mec.gov.br/prouni"><IconExternal size={15} /> Portal ProUni</LinkButton>
            <LinkButton href="https://acessounico.mec.gov.br/fies"><IconExternal size={15} /> Portal Fies</LinkButton>
          </div>
        </Card>
      </div>

      <div className="mt-4">
      <Aviso tom="neutro" icone={<IconInfo size={16} />}>
        <span className="block">Regras gerais do ProUni (Lei 11.096/2005, alterada pela Lei 14.350/2022). Cada edital pode trazer detalhes novos, como as edições do Enem aceitas e os documentos exigidos. Referência do 1º semestre de 2026: inscrições de 26 a 29/01 e 1ª chamada em 03/02.</span>
      </Aviso>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader titulo="Faculdades de tecnologia com ProUni" sub="Confira no portal do ProUni quais cursos e turnos têm bolsas em cada edição." />
          <ul className="divide-y divide-line">
            {comProuni.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium">{i.nome}</p>
                  <p className="truncate text-[12.5px] text-ink-3">{i.cidade} – {i.uf} · {i.cursos.slice(0, 3).join(", ")}</p>
                </div>
                <Badge tom="acento">ProUni</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader titulo="Bolsas próprias" sub="Programas das próprias faculdades. Os critérios mudam, então leia o regulamento." />
          <ul className="divide-y divide-line">
            {bolsasProprias.map((i) => (
              <li key={i.id} className="py-2.5">
                <p className="text-[14px] font-medium">{i.nome}</p>
                <p className="text-[13px] text-ink-2">{i.bolsas}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
