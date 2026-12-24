"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { exameDe } from "@/lib/dominio";
import { dataLonga, diasAte, hojeISO, relativo } from "@/lib/format";
import { atualizar, useEstado } from "@/lib/store";
import type { Aprovacao } from "@/lib/types";
import { AnotarAprovacao, novaAprovacao, SITUACOES, VARIAS } from "../AnotarAprovacao";
import { IconCheck, IconPlus, IconTrophy } from "../icons";
import { avisar } from "../Toasts";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, PageHeader, Vazio, cx } from "../ui";

export function Aprovacoes() {
  const estado = useEstado();
  const [form, setForm] = useState<Aprovacao | null>(null);
  const fechar = useCallback(() => setForm(null), []);
  if (!estado) return <Carregando />;

  const lista = [...(estado.aprovacoes ?? [])].sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""));
  const passou = lista.filter((a) => a.situacao !== "espera").length;
  // marcados como "Aprovado!" em Vestibulares e ainda sem anotação aqui
  const semAnotar = Object.values(estado.acompanhamentos)
    .filter((a) => a.status === "aprovado")
    .map((a) => ({ a, nome: exameDe(estado, a.exameId)?.nome ?? a.exameId }))
    .filter(({ nome }) => !lista.some((x) => x.processo === nome));

  const matriculado = (a: Aprovacao) => {
    atualizar((s) => { s.aprovacoes = (s.aprovacoes ?? []).map((x) => (x.id === a.id ? { ...x, situacao: "matriculado" } : x)); });
    avisar(`${a.onde}: matrícula feita`, "estrela");
  };

  return (
    <>
      <PageHeader
        kicker="Passei"
        titulo="Aprovações"
        sub="Anote onde você passou, com o curso, a colocação e o prazo da matrícula. Suas anotações ficam só nos seus aparelhos."
        acao={<Button variante="primario" onClick={() => setForm(novaAprovacao({ data: hojeISO() }))}><IconPlus size={16} /> Anotar aprovação</Button>}
      />

      {lista.length === 0 ? (
        <Vazio
          icone={<IconTrophy size={34} />}
          titulo="Nenhuma aprovação anotada ainda"
          texto="Quando sair um resultado, toque em Passei na aba Resultados ou em Anotar aprovação aqui."
        />
      ) : (
        <>
          <p className="mb-3 text-[14px] text-ink-2">
            {passou > 0 && <><b className="text-ink">{passou}</b> {passou === 1 ? "aprovação" : "aprovações"}</>}
            {passou > 0 && lista.length > passou && " · "}
            {lista.length > passou && <><b className="text-ink">{lista.length - passou}</b> em lista de espera</>}
          </p>
          <ul className="cascata grid gap-3 md:grid-cols-2">
            {lista.map((a) => {
              const n = a.situacao === "aprovado" && a.prazoMatricula ? diasAte(a.prazoMatricula) : null;
              const s = SITUACOES[a.situacao] ?? SITUACOES.aprovado;
              return (
                <li key={a.id} className={cx("flex flex-col rounded-[24px] border border-line bg-surface p-5 shadow-card", a.situacao === "recusado" && "opacity-60")}>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words font-display text-[20px] font-bold leading-tight text-ink">{a.onde}</h2>
                    <Badge tom={s.tom}>{s.rotulo}</Badge>
                  </div>
                  {a.curso && <p className="mt-0.5 break-words text-[14.5px] text-ink-2">{a.curso}</p>}
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                    {[["Processo", a.processo], ["Resultado", a.data ? dataLonga(a.data) : ""], ["Colocação", a.colocacao], ["Nota", a.nota]].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="min-w-0"><dt className="text-[12px] text-ink-3">{k}</dt><dd className="break-words font-medium text-ink">{v}</dd></div>
                    ))}
                  </dl>
                  {a.obs && <p className="mt-3 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-ink-2">{a.obs}</p>}
                  {n != null && (
                    <div className="mt-3">
                      <Aviso tom={n < 0 ? "neutro" : n <= 3 ? "perigo" : "alerta"}>
                        {n < 0 ? <>O prazo da matrícula acabou em {dataLonga(a.prazoMatricula!)}.</> : <><b>Matrícula até {dataLonga(a.prazoMatricula!)}</b> ({relativo(a.prazoMatricula!)}).</>}
                      </Aviso>
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    {a.situacao === "aprovado" && <Button tamanho="sm" variante="primario" onClick={() => matriculado(a)}><IconCheck size={14} /> Fiz a matrícula</Button>}
                    <Button tamanho="sm" onClick={() => setForm({ ...novaAprovacao(), ...a })} aria-label={`Editar ${a.onde}`}>Editar</Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[13px] text-ink-3">
            Os documentos que costumam pedir estão na lista de matrícula, em <Link href="/sisu" className="underline">Sisu & notas de corte</Link>.
          </p>
        </>
      )}

      {semAnotar.length > 0 && (
        <Card className="mt-4">
          <CardHeader titulo="Falta anotar" sub="Você marcou como aprovado em Vestibulares." />
          <ul className="divide-y divide-line">
            {semAnotar.map(({ a, nome }) => (
              <li key={a.exameId} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 text-[14px] font-medium">{nome}</span>
                <Button tamanho="sm" onClick={() => setForm(novaAprovacao({ processo: nome, onde: VARIAS.includes(a.exameId) ? "" : nome, curso: a.curso }))}>Anotar</Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader titulo="Quando saem os resultados" sub="As datas de cada vestibular, com todas as chamadas, têm uma aba só delas." />
        <Link href="/resultados" className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-[14px] font-medium transition hover:bg-surface-2">Ver as datas</Link>
      </Card>

      <AnotarAprovacao form={form} onFechar={fechar} />
    </>
  );
}
