"use client";

import { useEffect, useMemo, useState } from "react";
import { EXAMES } from "@/data/exames";
import { FONTE_RUF } from "@/data/ruf";
import { notasDoSisu } from "@/lib/dominio";
import { dataCurta } from "@/lib/format";
import { RESULTADO_ENEM } from "@/lib/janeiro";
import { itemSisu } from "@/lib/plano";
import { PLANO_EXTRA, useCursosExtras } from "@/lib/planoExtra";
import { type BaseSisu, carregarBase, notasCompletas } from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import { CursoNoPlano } from "../CursoNoPlano";
import { DuasOpcoes } from "../DuasOpcoes";
import { IconAlert } from "../icons";
import { Matricula } from "../Matricula";
import { NotasCard } from "../NotasCard";
import { EscolherOpcoes, Etapas, NotaDoPlano } from "../Plano";
import { Aviso, Carregando, PageHeader } from "../ui";

const SISU = EXAMES.find((e) => e.id === "sisu")!.janelas![0];

export function PlanoSisu() {
  const estado = useEstado();
  const [base, setBase] = useState<BaseSisu | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => { carregarBase().then(setBase).catch((e) => setErro(String(e))); }, []);

  const extras = useCursosExtras();

  const notas = useMemo(() => (estado ? notasDoSisu(estado) : null), [estado]);
  const itens = useMemo(() => {
    if (!base || !notas) return [];
    const ultimo = base.anos[base.anos.length - 1];
    return [...base.cursos.filter((c) => c.ult === ultimo || c.v27), ...extras].map((c) => itemSisu(c, notas));
  }, [base, notas, extras]);
  if (!estado || !notas) return <Carregando />;

  const opcoes = estado.opcoesSisu ?? [];
  return (
    <>
      <PageHeader
        kicker={`Inscrição de ${dataCurta(SISU.ini!)} a ${dataCurta(SISU.fim)}`}
        titulo="Plano Sisu"
        sub="Deixe a 1ª e a 2ª opção escolhidas antes de a inscrição abrir. A nota já é calculada com os pesos de cada curso."
      />
      {notasCompletas(notas) ? <NotaDoPlano estado={estado} notas={notas} /> : <div className="mb-4"><NotasCard estado={estado} notas={notas} /></div>}
      {erro && <Aviso tom="perigo" icone={<IconAlert size={16} />}>Não consegui carregar a base do Sisu ({erro}). Recarregue a página.</Aviso>}
      {!base && !erro && <div className="skeleton h-96" />}
      {base && (
        <>
          <DuasOpcoes tipo="sisu" itens={itens} opcoes={opcoes} parciais={estado.parciaisSisu ?? {}} vazio={(n) => <>Na lista abaixo, toque em <b className="text-ink-2">{n}ª</b> no curso que você quer aqui, ou use a sugestão.</>} />
          <EscolherOpcoes
            tipo="sisu"
            itens={itens}
            opcoes={opcoes}
            favoritos={estado.sisu.favoritos}
            extra={PLANO_EXTRA}
            onFav={(id) => atualizar((s) => { s.sisu.favoritos = s.sisu.favoritos.includes(id) ? s.sisu.favoritos.filter((x) => x !== id) : [...s.sisu.favoritos, id]; })}
            detalhe={(i) => <CursoNoPlano c={[...base.cursos, ...extras].find((c) => String(c.id) === i.id)} notas={notas} />}
          />
        </>
      )}
      <Etapas
        titulo="Passo a passo do Sisu 2027"
        etapas={[
          { quando: "Agora", titulo: "Marque os finalistas", texto: "Toque na estrela dos cursos em dúvida e deixe a 1ª e a 2ª opção escolhidas. Junte também os documentos da matrícula.", ate: RESULTADO_ENEM },
          { quando: dataCurta(RESULTADO_ENEM), titulo: "Troque a nota e revise", texto: "Coloque a nota oficial do Enem 2026. As folgas mudam na hora, e talvez a sua 1ª opção também.", ate: RESULTADO_ENEM },
          { quando: dataCurta(SISU.ini!), titulo: "Inscreva-se no primeiro dia", texto: "Entre no site do Sisu com a conta gov.br e ponha as duas opções. Dá para trocar quantas vezes quiser até o fim.", ate: SISU.ini },
          { quando: `Até ${dataCurta(SISU.fim)}, 22h59 de Manaus`, titulo: "Acompanhe a nota parcial todo dia", texto: "Anote a nota de corte parcial em cada opção, lá em cima. Se o corte passar da sua nota, troque. Vale a última escolha salva.", ate: SISU.fim },
          { quando: dataCurta("2027-01-29"), titulo: "Resultado", texto: "Passou? Siga as datas de matrícula da universidade, porque quem perde o prazo perde a vaga.", ate: "2027-01-29" },
          { quando: `Até ${dataCurta("2027-02-02")}`, titulo: "Lista de espera", texto: "Não passou na chamada regular? Entre na lista de espera pelo site do Sisu. Muita gente entra por ela.", ate: "2027-02-02" },
          { quando: "Meio do ano, se o MEC repetir", titulo: "Sisu+ (ainda não anunciado para 2027)", texto: "Em 2026 foi uma etapa extra e sem taxa, com inscrição de 15 a 19/06, para as vagas que sobraram no 2º semestre. Só entrou quem tinha se inscrito no Sisu de janeiro, então não deixe de se inscrever agora." },
        ]}
      />
      <Matricula estado={estado} />
      <p className="mt-6 text-[12px] leading-relaxed text-ink-3">Cortes da ampla concorrência na chamada regular do último Sisu. Corte passado não garante o próximo. O top 50 é a posição entre as universidades públicas no <a href={FONTE_RUF} target="_blank" rel="noopener noreferrer" className="underline">RUF 2025</a>.</p>
    </>
  );
}
