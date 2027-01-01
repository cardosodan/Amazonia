"use client";

import { useEffect, useMemo, useState } from "react";
import { FONTE_ENEM_USP_2025, FONTE_ENEM_USP_2026, FONTE_ENEM_USP_2026_C3, RESOLUCAO_ENEM_USP_2027 } from "@/data/enemUsp";
import { FONTE_PROUNI } from "@/data/prouniCortes";
import { notasDoSisu } from "@/lib/dominio";
import { useFiltro, useFiltroSim } from "@/lib/filtroUrl";
import { carregarOutros, carregarProuni, carregarUsp, linhasProuni, linhasSisu, linhasUsp, type BaseProuni, type CursoUsp } from "@/lib/outros";
import { notasCompletas, type BaseSisu, type CursoOficial } from "@/lib/sisu";
import { atualizar, useEstado } from "@/lib/store";
import { ListaOutros } from "../ListaOutros";
import { NotasCard } from "../NotasCard";
import { Aviso, Carregando, Chip, PageHeader, Painel, Segmented } from "../ui";
import { DetalheCurso } from "./Sisu";

function useDados<T>(ler: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => { ler().then(setDados).catch(() => setErro(true)); }, [ler]);
  return { dados, erro };
}

function Topo({ titulo, sub, children, erro, pronto }: { titulo: string; sub: string; children: React.ReactNode; erro: boolean; pronto: boolean }) {
  const estado = useEstado();
  if (!estado) return <Carregando />;
  return (
    <>
      <PageHeader kicker="Fora do meu foco" titulo={titulo} sub={sub} />
      <div className="mb-5"><NotasCard estado={estado} notas={notasDoSisu(estado)} /></div>
      {erro ? <Aviso tom="perigo">Não foi possível carregar os cursos. Recarregue a página.</Aviso> : pronto ? children : <Carregando />}
    </>
  );
}

const Nota = ({ children }: { children: React.ReactNode }) => <p className="mt-4 text-[12px] leading-relaxed text-ink-3">{children}</p>;
const Fonte = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">{children}</a>;

/** Sisu e USP juntos, por curso ou por faculdade. */
export function OutrosCursos({ por }: { por: "curso" | "ies" }) {
  const estado = useEstado();
  const sisu = useDados<BaseSisu>(carregarOutros);
  const usp = useDados<CursoUsp[]>(carregarUsp);
  const [aberto, setAberto] = useState<CursoOficial | null>(null);
  const notas = estado ? notasDoSisu(estado) : null;
  const linhas = useMemo(() => (sisu.dados && usp.dados && notas ? [...linhasSisu(sisu.dados, notas), ...linhasUsp(usp.dados, notas)] : []), [sisu.dados, usp.dados, notas]);
  const favs = new Set(estado?.sisu.favoritos);
  const salvar = (id: string) => atualizar((s) => { s.sisu.favoritos = s.sisu.favoritos.includes(id) ? s.sisu.favoritos.filter((x) => x !== id) : [...s.sisu.favoritos, id]; });
  return (
    <Topo
      titulo={por === "curso" ? "Outros cursos em que eu passaria" : "O que eu passaria em cada faculdade"}
      sub={por === "curso"
        ? "Medicina, Direito, Psicologia e todos os cursos que não estão no modo verde, comparados com a sua nota do Enem."
        : "As públicas do Sisu e a USP, com todos os cursos fora do seu foco que você passaria em cada uma."}
      erro={sisu.erro || usp.erro}
      pronto={!!sisu.dados && !!usp.dados && !!notas}
    >
      <ListaOutros linhas={linhas} por={por} completas={!!notas && notasCompletas(notas)} famosos={por === "curso"} onAbrir={setAberto} />
      <Nota>
        Corte = nota da última pessoa aprovada na chamada regular do Sisu {sisu.dados?.anos.at(-1)}, em ampla concorrência (relatórios oficiais do MEC). Na USP, é a <Fonte href={FONTE_ENEM_USP_2026_C3}>3ª chamada do Enem-USP 2026</Fonte>. Só cursos presenciais, com as regras do resto do site: sem institutos federais e sem câmpus do interior fora de SP, do RJ e das 50 públicas mais bem colocadas no RUF 2025.
      </Nota>
      <Painel aberto={!!aberto} onFechar={() => setAberto(null)} titulo={aberto ? `${aberto.curso} · ${aberto.ies}` : ""}>
        {aberto && sisu.dados && notas && <DetalheCurso c={aberto} base={sisu.dados} notas={notas} fav={favs.has(String(aberto.id))} onFav={() => salvar(String(aberto.id))} />}
      </Painel>
    </Topo>
  );
}

export function OutrosUsp() {
  const estado = useEstado();
  const { dados, erro } = useDados<CursoUsp[]>(carregarUsp);
  const notas = estado ? notasDoSisu(estado) : null;
  const linhas = useMemo(() => (dados && notas
    ? linhasUsp(dados, notas).map((l) => {
        const c = dados[Number(l.id.slice(1))];
        const br = (v: number | null) => (v == null ? "sem chamado" : v.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
        return { ...l, detalhe: `${l.detalhe} · 1ª chamada ${br(c.c1)} · em 2025, na 7ª, ${br(c.c25)}` };
      })
    : []), [dados, notas]);
  return (
    <Topo titulo="USP pelo Enem, nos outros cursos" sub="O Enem-USP é a seleção da própria USP com a nota do Enem. Aqui estão todos os cursos dela que não são do seu foco." erro={erro} pronto={!!dados && !!notas}>
      <ListaOutros linhas={linhas} por="curso" completas={!!notas && notasCompletas(notas)} famosos />
      <Nota>
        Ponto final mínimo de quem foi chamado em ampla concorrência: <Fonte href={FONTE_ENEM_USP_2026}>1ª</Fonte> e <Fonte href={FONTE_ENEM_USP_2026_C3}>3ª chamadas de 2026</Fonte> e <Fonte href={FONTE_ENEM_USP_2025}>7ª chamada de 2025</Fonte>. A margem usa a 3ª de 2026, e a nota cai a cada chamada. Sua nota usa os pesos de 2027, do Anexo II da <Fonte href={RESOLUCAO_ENEM_USP_2027}>resolução</Fonte>.
      </Nota>
    </Topo>
  );
}

export function OutrosProuni() {
  const estado = useEstado();
  const { dados, erro } = useDados<BaseProuni>(carregarProuni);
  const [bolsa, setBolsa] = useFiltro<"100" | "50">("bolsa", "100", ["100", "50"]);
  const [por, setPor] = useFiltro<"curso" | "ies">("por", "curso", ["curso", "ies"]);
  const [conhecidas, setConhecidas] = useFiltroSim("conhecidas");
  const notas = estado ? notasDoSisu(estado) : null;
  const linhas = useMemo(() => (dados && notas ? linhasProuni(dados, notas, bolsa === "50" ? 50 : 100, conhecidas) : []), [dados, notas, bolsa, conhecidas]);
  return (
    <Topo titulo="ProUni nos outros cursos" sub="Todas as particulares com bolsa do ProUni em cursos presenciais, comparadas com a sua média simples do Enem, que é a nota que o ProUni usa." erro={erro} pronto={!!dados && !!notas}>
      <ListaOutros
        linhas={linhas}
        por={por}
        completas={!!notas && notasCompletas(notas)}
        famosos
        extra={<>
          <Segmented<"100" | "50"> valor={bolsa} onChange={setBolsa} opcoes={[{ valor: "100", rotulo: "Bolsa 100%" }, { valor: "50", rotulo: "Bolsa 50%" }]} />
          <Segmented<"curso" | "ies"> valor={por} onChange={setPor} opcoes={[{ valor: "curso", rotulo: "Por curso" }, { valor: "ies", rotulo: "Por faculdade" }]} />
          <Chip ativo={conhecidas} onClick={() => setConhecidas(!conhecidas)}>Só as mais conhecidas</Chip>
        </>}
      />
      <Nota>
        Cortes da ampla concorrência no <Fonte href={FONTE_PROUNI}>painel oficial do MEC</Fonte>, nos cursos ofertados no ProUni 2026/1. Quando o painel só mostra 450 (a nota mínima, que não é um corte), aparece o da edição anterior, indicada ao lado. Bolsa de 100%: renda de até 1,5 salário mínimo por pessoa; de 50%: até 3. O corte muda a cada edição.
      </Nota>
    </Topo>
  );
}
