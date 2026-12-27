"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useFiltro, useFiltroSim } from "@/lib/filtroUrl";
import { dataCurta, dataMedia, diasAte, hojeISO, relativo } from "@/lib/format";
import { resultados2027, resultados2028, type DataResultado, type ProcessoResultado } from "@/lib/resultados";
import { useEstado } from "@/lib/store";
import type { Aprovacao } from "@/lib/types";
import { AnotarAprovacao, novaAprovacao, VARIAS } from "../AnotarAprovacao";
import { VerResultado } from "../VerResultado";
import { Badge, Button, Card, Carregando, Chip, PageHeader, Segmented, Vazio, cx } from "../ui";

/** Notas e listas que não são aprovação em faculdade: sem o botão "Passei". */
const SEM_VAGA = ["enem", "sat", "ingles"];

export function Resultados() {
  const estado = useEstado();
  const [ano, setAno] = useFiltro<"2027" | "2028">("ano", "2027", ["2027", "2028"]);
  const [soMeus, setSoMeus] = useFiltroSim("meus");
  const [form, setForm] = useState<Aprovacao | null>(null);
  const fechar = useCallback(() => setForm(null), []);
  if (!estado) return <Carregando />;

  const todos = ano === "2027" ? resultados2027(estado) : resultados2028(estado);
  const lista = soMeus ? todos.filter((p) => p.meu) : todos;
  const anotar = (p: ProcessoResultado) => {
    const onde = VARIAS.includes(p.exameId) ? "" : (p.nome.match(/FGV [^0-9]+(?= 20)|USP|Unicamp|Unesp|UFPR|UTFPR|UERJ|UFF|UFRN|UFU|UFSCar|UFSC|Unifap|IMPA Tech|UNIR|UFPA|UFAM|UEA|UEMS|UnB|UDESC/)?.[0] ?? p.nome);
    const saiu = p.datas.filter((d) => d.data <= hojeISO()).at(-1);
    setForm(novaAprovacao({ onde, processo: p.nome, data: saiu?.data ?? hojeISO() }));
  };
  return (
    <>
      <PageHeader
        kicker="Datas"
        titulo="Resultados"
        sub={<>Quando sai o resultado de cada vestibular e onde ver, do mais próximo ao mais distante. Com as notificações ligadas em <Link href="/avisos" className="underline">Avisos</Link>, chega um aviso na véspera e no dia. O das chamadas seguintes só chega dos que você acompanha.</>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented<"2027" | "2028"> valor={ano} onChange={setAno} opcoes={[{ valor: "2027", rotulo: "Entrada em 2027" }, { valor: "2028", rotulo: "Entrada em 2028" }]} />
        <Chip ativo={soMeus} onClick={() => setSoMeus(!soMeus)}>Só os que acompanho</Chip>
      </div>
      {ano === "2028" && <p className="mb-4 text-[13px] leading-relaxed text-ink-3">São as provas que você vai fazer em 2027. Quase todos os editais ainda não saíram: as datas estimadas seguem o calendário da última edição.</p>}

      {lista.length === 0 ? (
        <Vazio titulo="Nenhum resultado aqui" texto="Desligue o filtro para ver todos ou acompanhe um vestibular." />
      ) : (
        <Card>
          <ul className="divide-y divide-line">
            {lista.map((p) => <Linha key={`${ano}:${p.id}`} p={p} onPassei={() => anotar(p)} />)}
          </ul>
        </Card>
      )}
      <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">Os dias podem mudar. Antes de se organizar por uma data, confira no site oficial. Passou? Anote em <Link href="/aprovacoes" className="underline">Aprovações</Link>.</p>
      <AnotarAprovacao form={form} onFechar={fechar} />
    </>
  );
}

function Linha({ p, onPassei }: { p: ProcessoResultado; onPassei: () => void }) {
  const [aberto, setAberto] = useState(false);
  const d = p.destaque;
  const n = d ? diasAte(d.data) : null;
  const saiu = p.datas.some((x) => x.data <= hojeISO());
  const [dia, mes] = d ? dataCurta(d.data).split(" ") : ["–", ""];
  return (
    <li className="flex flex-wrap items-start gap-x-3 gap-y-2 py-3.5 first:pt-0 last:pb-0">
      <div className={cx("tnum w-14 shrink-0 rounded-xl py-1.5 text-center", n == null || n > 7 ? "bg-surface-2 text-ink-2" : n <= 0 ? "bg-success-soft text-success" : "bg-warn-soft text-warn")}>
        <p className="text-[17px] font-bold leading-tight">{dia}</p>
        {mes && <p className="text-[11px] uppercase leading-tight">{mes}</p>}
      </div>
      <div className="min-w-0 flex-1 basis-40">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold leading-snug text-ink">
          {p.nome}
          {p.inscrito && <Badge tom="acento">Inscrição feita</Badge>}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[13px] text-ink-2">
          {d ? <>{d.titulo} · {relativo(d.data)}{!d.confirmada && <Badge tom="alerta">estimada</Badge>}</> : p.semDia}
        </p>
        {p.onde && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-3 [overflow-wrap:anywhere]">{p.onde.como}.</p>}
        {p.datas.length > 1 && (
          <button type="button" aria-expanded={aberto} onClick={() => setAberto((v) => !v)} className="toque mt-1 py-1 text-[13px] font-medium text-accent-text hover:underline">
            {aberto ? "Esconder as datas" : `Ver as ${p.datas.length} datas`}
          </button>
        )}
        {aberto && <ul className="mt-1.5 space-y-1.5 border-l-2 border-line pl-3">{p.datas.map((x) => <Data key={x.data + x.titulo} x={x} proxima={x === d} />)}</ul>}
      </div>
      <div className="flex shrink-0 gap-1.5 max-sm:w-full max-sm:pl-[4.25rem]">
        {saiu && !SEM_VAGA.includes(p.exameId) && <Button tamanho="sm" variante="primario" onClick={onPassei} aria-label={`Passei: ${p.nome}`}>Passei</Button>}
        {p.onde && <VerResultado onde={p.onde} nome={p.nome} />}
      </div>
    </li>
  );
}

function Data({ x, proxima }: { x: DataResultado; proxima: boolean }) {
  return (
    <li className={cx("text-[13px] leading-snug", x.data < hojeISO() ? "text-ink-3" : proxima ? "font-semibold text-ink" : "text-ink-2")}>
      <span className="tnum">{dataMedia(x.data)}</span>: {x.titulo}{!x.confirmada && " (estimada)"}
    </li>
  );
}
