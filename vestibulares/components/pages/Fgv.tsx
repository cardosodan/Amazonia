"use client";

import Link from "next/link";
import { chamadosEm2026, CICLO_FGV, CURSOS_FGV, resultadoFgv, type CursoFgv } from "@/data/fgv";
import { notaPonderada } from "@/lib/sisu";
import { notasDoSisu } from "@/lib/dominio";
import { inscricaoFeita, isencaoAprovada } from "@/lib/feitas";
import { dataCurta, dinheiro, fechou } from "@/lib/format";
import { useEstado } from "@/lib/store";
import type { NotasEnem } from "@/lib/types";
import { BotaoInscrito, BotaoIsencao } from "../BotaoInscrito";
import { VerResultado } from "../VerResultado";
import { Badge, Card, CardHeader, Carregando, LinkButton, PageHeader } from "../ui";

const FECHA = { fim: "2027-01-08", fechaEm: "2027-01-08T17:00:00-04:00" };
const CIDADES = ["São Paulo", "Rio de Janeiro", "Brasília"] as const;
const AREAS = ["Linguagens", "Humanas", "Natureza", "Matemática", "Redação"];

function pesosEmTexto(p: CursoFgv["pesos"]) {
  const fora = AREAS.filter((_, i) => p[i] === 0);
  const dobro = AREAS.flatMap((a, i) => (p[i] > 1 ? [`${a} vale ${p[i]}`] : []));
  return [...dobro, ...(fora.length ? [`${fora.join(" e ")} não conta${fora.length > 1 ? "m" : ""}`] : [])].join(", ") || "Todas as provas valem igual";
}

export function Fgv() {
  const estado = useEstado();
  if (!estado) return <Carregando />;
  const notas = notasDoSisu(estado);
  const feitas = CURSOS_FGV.filter((c) => inscricaoFeita(estado, c.id, CICLO_FGV)).length;
  const isentas = CURSOS_FGV.filter((c) => inscricaoFeita(estado, c.id, CICLO_FGV) && isencaoAprovada(estado, c.id, CICLO_FGV)).length;
  const fechada = fechou(FECHA);
  return (
    <>
      <PageHeader
        kicker="Entrada em 2027"
        titulo="FGV pelo Enem"
        sub="Todos os cursos da FGV que aceitam a nota do Enem. Cada curso é uma inscrição separada, com um pedido de isenção em cada uma. Os avisos da FGV chegam para quem marca “Já fiz”."
      />
      <Card className="mb-5">
        <CardHeader titulo={fechada ? "As inscrições fecharam" : "Como se inscrever sem pagar"} />
        {fechada ? (
          <p className="text-[14px] text-ink-2">A inscrição pela nota do Enem fechou em 8 de janeiro. Veja abaixo onde sai o resultado de cada curso.</p>
        ) : (
          <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-2">
            <li>Abra o link do curso e escolha a entrada pela nota do Enem. Use o mesmo número de inscrição do Enem em todos.</li>
            <li>Peça a isenção e anexe a declaração da escola, até <b className="font-semibold text-ink">5 de janeiro</b>. Ela precisa ter papel timbrado, carimbo e assinatura da direção, e dizer que a bolsa foi integral, durante todo o médio, pela sua condição socioeconômica. Quem fez escola pública manda o histórico.</li>
            <li>Não pague o boleto. A resposta sai em uns 7 dias úteis, em “Acompanhar”. Se negarem, dá para pagar até 8 de janeiro, às 17h de Manaus.</li>
            <li>Volte aqui e marque “Já fiz”. Quando a FGV aprovar, marque “Isenção aprovada”.</li>
          </ol>
        )}
        <p className="mt-3 text-[13px] leading-relaxed text-ink-3">A isenção é só da taxa. A mensalidade é outra conta: a bolsa se pede depois do resultado, com as regras de cada escola. Só dá para se matricular em um curso.</p>
      </Card>
      <p className="tnum mb-3 text-[13px] font-semibold text-ink-2">{feitas} de {CURSOS_FGV.length} marcados{isentas > 0 && ` · ${isentas} com isenção aprovada`}</p>
      <div className="space-y-5">
        {CIDADES.map((cidade) => (
          <Card key={cidade}>
            <CardHeader titulo={cidade} />
            <ul className="divide-y divide-line">
              {CURSOS_FGV.filter((c) => c.cidade === cidade).map((c) => <Curso key={c.id} c={c} notas={notas} fechada={fechada} feita={inscricaoFeita(estado, c.id, CICLO_FGV)} />)}
            </ul>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">A FGV não publica a nota do último aprovado, então passar do mínimo não garante a vaga. Os chamados de 2026 foram contados nas listas que ela publicou, e o número pode mudar em 2027. Dados do edital unificado de 2027 e das páginas dos cursos, vistos em 24/12/2026. Veja também <Link href="/bolsas" className="underline">Bolsas</Link>.</p>
    </>
  );
}

function Curso({ c, notas, fechada, feita }: { c: CursoFgv; notas: NotasEnem; fechada: boolean; feita: boolean }) {
  const media = notaPonderada(notas, c.pesos);
  const abaixo = (c.minimo != null && media != null && media < c.minimo) || (c.minimoLC != null && notas.ling != null && notas.ling < c.minimoLC);
  const nome = `FGV ${c.nome} (${c.cidade})`;
  const base = `https://processoseletivo.fgv.br/${c.codigo}`;
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-semibold leading-snug text-ink">
        {c.nome}
        {abaixo && <Badge tom="alerta">Você está abaixo do mínimo</Badge>}
      </p>
      <p className="tnum mt-1 text-[13px] leading-relaxed text-ink-2">
        {c.vagas} vagas pelo Enem · taxa {dinheiro(c.taxa)} · mensalidade {c.mensalidade}
      </p>
      <p className="tnum text-[13px] leading-relaxed text-ink-2 first-letter:uppercase">
        {media != null && <>Sua média: <b className="font-semibold text-ink">{media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</b> · </>}
        {c.minimo ? `mínimo ${c.minimo}` : "sem nota mínima"}{c.minimoLC ? `, e ${c.minimoLC} em Linguagens` : ""}
      </p>
      <p className="tnum text-[13px] leading-relaxed text-ink-2">
        Em 2026: <b className="font-semibold text-ink">{chamadosEm2026(c)}</b>
      </p>
      <p className="text-[12.5px] leading-relaxed text-ink-3">
        {pesosEmTexto(c.pesos)}. Vale o Enem de {c.desde} a 2026{c.ingles ? ", só com a prova de inglês" : ""}.{c.obs ? ` ${c.obs}` : ""} Resultado: {dataCurta(resultadoFgv(c))} (estimada).
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {!fechada && !feita && <LinkButton href={`${base}/inscricao`} variante="primario" className="h-9 text-[13.5px]">Fazer a inscrição</LinkButton>}
        <BotaoInscrito exameId={c.id} ciclo={CICLO_FGV} nome={nome} curto />
        {feita && <BotaoIsencao exameId={c.id} ciclo={CICLO_FGV} nome={nome} curto />}
        {feita && <LinkButton href={`${base}/ACOMPANHAMENTO`} className="h-9 text-[13.5px]">Acompanhar</LinkButton>}
        <VerResultado onde={{ url: `https://vestibular.fgv.br/resultados?nid=${c.nid}`, como: "Na página de resultados do curso" }} nome={nome} className="h-9" />
      </div>
    </li>
  );
}
