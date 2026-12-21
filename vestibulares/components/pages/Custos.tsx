"use client";

import Link from "next/link";
import { useEstado } from "@/lib/store";
import { custoTotal, exameDe } from "@/lib/dominio";
import { MESES, dataCurta, dinheiro, diasAte, hojeISO } from "@/lib/format";
import { GraficoBarras } from "../charts";
import { IconPlane } from "../icons";
import { Aviso, Badge, Card, CardHeader, Carregando, PageHeader, Stat, Vazio } from "../ui";

export function Custos() {
  const estado = useEstado();
  if (!estado) return <Carregando />;
  const hoje = hojeISO();
  const linhas = Object.values(estado.acompanhamentos)
    .filter((a) => !["desistiu", "nao-aprovado"].includes(a.status))
    .map((a) => {
      const e = exameDe(estado, a.exameId);
      const provas = a.eventos.filter((ev) => ev.tipo === "prova").sort((x, y) => x.data.localeCompare(y.data));
      const proxProva = provas.find((p) => p.data >= hoje) ?? provas[provas.length - 1];
      return { a, e, c: custoTotal(a), proxProva };
    })
    .sort((x, y) => y.c.total - x.c.total);

  const total = linhas.reduce((s, l) => s + l.c.total, 0);
  const pago = linhas.reduce((s, l) => s + (l.a.taxaPaga ? l.c.taxa : 0) + (l.a.viagem.pago ? l.c.viagem : 0), 0);
  const taxas = linhas.reduce((s, l) => s + l.c.taxa, 0);
  const viagens = linhas.reduce((s, l) => s + l.c.viagem, 0);

  // custo por mês (mês da próxima prova, ou da criação)
  const meses = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + i);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const porMes = meses.map((m) => linhas.filter((l) => l.proxProva?.data.startsWith(m)).reduce((s, l) => s + l.c.total, 0));

  // agrupamento de viagens por cidade
  const porCidade = new Map<string, { nome: string; data: string }[]>();
  for (const l of linhas) {
    const cidade = l.a.viagem.cidade.trim();
    if (!cidade || /manaus|online/i.test(cidade) || !l.proxProva || l.proxProva.data < hoje) continue;
    porCidade.set(cidade, [...(porCidade.get(cidade) ?? []), { nome: l.e?.nome ?? l.a.exameId, data: l.proxProva.data }]);
  }
  const viagensAgrupaveis = [...porCidade.entries()]
    .map(([cidade, provas]) => ({ cidade, provas: provas.sort((a, b) => a.data.localeCompare(b.data)) }))
    .filter((v) => v.provas.length > 0)
    .sort((a, b) => a.provas[0].data.localeCompare(b.provas[0].data));

  return (
    <>
      <PageHeader kicker="Planejar" titulo="Custos & viagens" sub="Quanto vão custar as inscrições e as viagens saindo de Manaus. Edite os valores em cada vestibular." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat rotulo="Total previsto" valor={dinheiro(total)} />
        <Stat rotulo="Já pago" valor={dinheiro(pago)} detalhe={total ? `${Math.round((pago / total) * 100)}% do total` : undefined} />
        <Stat rotulo="Taxas de inscrição" valor={dinheiro(taxas)} />
        <Stat rotulo="Viagens" valor={dinheiro(viagens)} detalhe="passagem + hospedagem + outros" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader titulo="Gasto por mês" sub="Agrupado pelo mês da próxima prova de cada vestibular" />
          <GraficoBarras rotulosX={meses.map((m) => `${MESES[Number(m.slice(5)) - 1]}/${m.slice(2, 4)}`)} valores={porMes.map((v) => v || null)} formatar={(v) => dinheiro(v)} rotuloAcessivel="Gasto previsto por mês" />
        </Card>
        <Card>
          <CardHeader titulo="Viagens por cidade" sub="Provas na mesma cidade e em datas próximas podem virar uma viagem só." />
          {viagensAgrupaveis.length === 0 ? (
            <p className="text-[13.5px] text-ink-3">Preencha a cidade da prova em cada vestibular para planejar as viagens.</p>
          ) : (
            <ul className="space-y-3">
              {viagensAgrupaveis.map((v) => {
                const span = v.provas.length > 1 ? diasAte(v.provas[v.provas.length - 1].data) - diasAte(v.provas[0].data) : 0;
                return (
                  <li key={v.cidade} className="rounded-xl border border-line p-3">
                    <p className="flex items-center gap-2 text-[14px] font-semibold"><IconPlane size={16} className="text-accent-text" /> {v.cidade}</p>
                    <ul className="mt-1.5 space-y-0.5 text-[13px] text-ink-2">
                      {v.provas.map((p) => <li key={p.nome + p.data} className="flex justify-between gap-2"><span>{p.nome}</span><span className="tnum">{dataCurta(p.data)}</span></li>)}
                    </ul>
                    {v.provas.length > 1 && span <= 21 && <Badge tom="acento" className="mt-2">Dá para juntar: {span} dias entre a 1ª e a última prova</Badge>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-4" padded={false}>
        {linhas.length === 0 ? (
          <div className="p-5"><Vazio titulo="Nenhum vestibular acompanhado" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabela-cards w-full min-w-[720px] text-[13.5px]">
              <thead className="bg-surface-2 text-left text-[12px] text-ink-3">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Vestibular</th>
                  <th className="px-2 py-2.5 font-medium">Próxima prova</th>
                  <th className="px-2 py-2.5 text-right font-medium">Taxa</th>
                  <th className="px-2 py-2.5 text-right font-medium">Viagem</th>
                  <th className="px-2 py-2.5 text-right font-medium">Total</th>
                  <th className="px-5 py-2.5 text-right font-medium">Situação</th>
                </tr>
              </thead>
              <tbody className="tnum">
                {linhas.map(({ a, e, c, proxProva }) => (
                  <tr key={a.exameId} className="border-t border-line">
                    <td className="px-5 py-2.5"><Link href={`/vestibulares/?id=${a.exameId}`} className="font-medium hover:underline">{e?.nome ?? a.exameId}</Link><p className="text-[12px] text-ink-3">{a.viagem.cidade || "—"}</p></td>
                    <td data-label="Próxima prova" data-full className="px-2 py-2.5 text-ink-2">{proxProva ? `${dataCurta(proxProva.data)}${proxProva.confirmada ? "" : " (est.)"}` : "—"}</td>
                    <td data-label="Taxa" className="px-2 py-2.5 text-right">{a.taxa != null ? dinheiro(a.taxa) : e?.moeda && e.moeda !== "BRL" && e.taxa ? <span className="text-ink-3">≈ {dinheiro(e.taxa, e.moeda)}</span> : "—"}</td>
                    <td data-label="Viagem" className="px-2 py-2.5 text-right">{c.viagem ? dinheiro(c.viagem) : "—"}</td>
                    <td data-label="Total" className="px-2 py-2.5 text-right font-semibold">{dinheiro(c.total)}</td>
                    <td data-label="Situação" className="px-5 py-2.5 text-right">
                      {c.total === 0 ? <Badge>sem custo</Badge> : (a.taxaPaga || !c.taxa) && (a.viagem.pago || !c.viagem) ? <Badge tom="sucesso">pago</Badge> : <Badge tom="alerta">pendente</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="mt-4">
        <Aviso>As taxas vêm preenchidas com valores de referência de ciclos anteriores. Taxas em dólar ou euro (SAT, DET, Portugal) aparecem como referência: digite o valor em reais no vestibular para entrar no total.</Aviso>
      </div>
    </>
  );
}
