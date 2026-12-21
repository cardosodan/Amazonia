"use client";

import Link from "next/link";
import { EXAMES } from "@/data/exames";
import { useEstado } from "@/lib/store";
import { dinheiro } from "@/lib/format";
import type { Exame } from "@/lib/types";
import { Aviso, Badge, Card, Carregando, PageHeader } from "../ui";

type Linha = { e: Exame; valor: number | null; moeda: "BRL" | "USD" | "EUR"; paga: boolean };

function Lista({ titulo, linhas }: { titulo: string; linhas: Linha[] }) {
  if (linhas.length === 0) return null;
  return (
    <Card className="mt-4" padded={false}>
      <h2 className="font-display border-b border-line px-5 py-3 text-[15px] font-semibold">{titulo}</h2>
      <ul>
        {linhas.map(({ e, valor, moeda, paga }) => (
          <li key={e.id} className="flex items-start justify-between gap-3 border-t border-line px-5 py-3 first:border-t-0">
            <div className="min-w-0">
              <Link href={`/vestibulares/?id=${e.id}`} className="font-medium [overflow-wrap:anywhere] hover:underline">{e.nome}</Link>
              <p className="text-[12.5px] text-ink-3 [overflow-wrap:anywhere]">{e.taxaObs ?? e.instituicao}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tnum text-[15px] font-semibold">{valor === 0 ? "Gratuita" : dinheiro(valor, moeda)}</p>
              {paga && <Badge tom="sucesso" className="mt-1">paga</Badge>}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Valores() {
  const estado = useEstado();
  if (!estado) return <Carregando />;

  const linhas: Linha[] = [...EXAMES, ...estado.examesCustom].map((e) => {
    const a = estado.acompanhamentos[e.id];
    const estrangeira = !!e.moeda && e.moeda !== "BRL";
    // se você digitou o valor em reais no vestibular, ele vale aqui
    if (a?.taxa != null) return { e, valor: a.taxa, moeda: "BRL", paga: a.taxaPaga };
    return { e, valor: e.taxa ?? null, moeda: estrangeira ? e.moeda! : "BRL", paga: !!a?.taxaPaga };
  });
  const porValor = (x: Linha, y: Linha) => (x.valor ?? Infinity) - (y.valor ?? Infinity) || x.e.nome.localeCompare(y.e.nome, "pt-BR");

  const pagas = linhas.filter((l) => l.moeda === "BRL" && l.valor !== 0).sort(porValor);
  const gratuitas = linhas.filter((l) => l.valor === 0).sort(porValor);
  const exterior = linhas.filter((l) => l.moeda !== "BRL" && l.valor !== 0).sort(porValor);

  return (
    <>
      <PageHeader kicker="Planejar" titulo="Valores das inscrições" sub="Quanto custa se inscrever em cada vestibular, do mais barato ao mais caro." />
      <Lista titulo="Pagas" linhas={pagas} />
      <Lista titulo="Gratuitas" linhas={gratuitas} />
      <Lista titulo="No exterior (em dólar ou euro)" linhas={exterior} />
      <div className="mt-4">
        <Aviso>Os valores são os do último edital ou de referência de anos anteriores. Confirme no edital antes de pagar. Quem estudou em escola pública ou tem baixa renda muitas vezes consegue isenção.</Aviso>
      </div>
    </>
  );
}
