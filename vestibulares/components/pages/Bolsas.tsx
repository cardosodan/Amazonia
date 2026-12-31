"use client";

import Link from "next/link";
import { BOLSAS, type BolsasDaFaculdade } from "@/data/bolsas";
import { EXAMES } from "@/data/exames";
import { INSTITUICOES } from "@/data/instituicoes";
import { useFiltro } from "@/lib/filtroUrl";
import { dataCurta, fechou } from "@/lib/format";
import { isencao, momento, valeAPena, type Momento } from "@/lib/bolsas";
import { rendaEmSM } from "@/lib/plano";
import { useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { Bolsas, ordemBolsa } from "../Bolsas";
import { BotaoInscrito } from "../BotaoInscrito";
import { DadosProuni } from "../DadosProuni";
import { TagRuf } from "../TagRuf";
import { Aviso, Card, CardHeader, Carregando, Chip, PageHeader } from "../ui";

const GRUPOS: { id: Momento; chip: string; titulo: string; sub: string }[] = [
  { id: "agora", chip: "Ainda dá tempo", titulo: "Ainda dá tempo", sub: "Têm bolsa com inscrição aberta hoje. A que fecha antes vem primeiro." },
  { id: "breve", chip: "Fique de olho", titulo: "Fique de olho", sub: "Não estão abertas, mas podem abrir ou ter sobra nas próximas semanas." },
  { id: "depois", chip: "Já fechou", titulo: "Já fechou: só na próxima", sub: "Para entrar agora, não dá mais. Prepare-se para a próxima edição." },
  { id: "nao", chip: "Não servem", titulo: "Não servem para você", sub: "Não têm bolsa própria para o seu caso. Algumas aceitam o ProUni." },
];
const behring = EXAMES.find((e) => e.id === "behring")?.janelas?.[0];
const pbmax = EXAMES.find((e) => e.id === "pbmax")?.janelas?.[0];
const NOTA = { sim: 0, depende: 1, nao: 2 };

/** Dá para esta pessoa concorrer sem pagar, ou pagando menos. */
function semTaxa(b: BolsasDaFaculdade, estado: AppState) {
  const v = isencao(b.isencao, estado.perfil);
  return b.isencao.tem === "gratis" || (!!v && v.resposta !== "nao");
}

export function BolsasPagina() {
  const estado = useEstado();
  const [filtro, setFiltro] = useFiltro<Momento | "todas" | "vale" | "isencao">("ver", "todas", ["todas", "vale", "isencao", ...GRUPOS.map((g) => g.id)]);
  if (!estado) return <Carregando />;
  const p = estado.perfil;
  const semRenda = rendaEmSM(p) == null;

  const todas = INSTITUICOES.filter((i) => i.id in BOLSAS)
    .map((i) => ({ i, m: momento(BOLSAS[i.id], estado), nota: valeAPena(BOLSAS[i.id], estado).nota, livre: semTaxa(BOLSAS[i.id], estado) }))
    .sort((a, b) => (a.m.ate ?? "9").localeCompare(b.m.ate ?? "9") || NOTA[a.nota] - NOTA[b.nota] || ordemBolsa(a.i.id) - ordemBolsa(b.i.id));
  const passa = (x: (typeof todas)[number], f: typeof filtro) => f === "todas" || (f === "vale" ? x.nota === "sim" : f === "isencao" ? x.livre : x.m.momento === f);
  const conta = (f: typeof filtro) => todas.filter((x) => passa(x, f)).length;
  const chips: [typeof filtro, string][] = [["todas", "Todas"], ["vale", "Vale a pena"], ...GRUPOS.map((g): [typeof filtro, string] => [g.id, g.chip]), ["isencao", "Sem taxa ou com isenção"]];

  return (
    <>
      <PageHeader
        kicker="Particulares"
        titulo="Bolsas"
        sub="Onde você ainda tem chance, onde já passou e se vale a pena tentar. Abra cada uma para ver quantas bolsas são, quem pode e quanto paga."
      />

      <Card className="mb-4">
        <details open={semRenda}>
          <summary className="cursor-pointer list-none focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
            <CardHeader titulo="Seus dados" sub={<>As respostas desta página saem daqui. Ficam só no seu aparelho. <span className="font-semibold text-accent-text underline underline-offset-2">Abrir ou fechar</span></>} />
          </summary>
          <DadosProuni p={p} />
          {semRenda && <div className="mt-3"><Aviso tom="alerta">Sem a renda, não dá para saber quais bolsas de 100% servem para você.</Aviso></div>}
        </details>
      </Card>

      {behring && !fechou(behring) && (
        <Card className="mb-4">
          <CardHeader titulo="Vai para universidade pública? Bolsa Behring" sub={`Até R$ 1.700 por mês, mais apoio de moradia, para quem vai cursar computação em federal ou estadual. É grátis e fecha em ${dataCurta(behring.fim)}.`} />
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/inscricoes/?f=behring" className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface">Ver como se inscrever</Link>
            <BotaoInscrito exameId="behring" ciclo={behring.ciclo} nome="Bolsa Behring" />
          </div>
        </Card>
      )}

      {pbmax && !fechou(pbmax) && (
        <Card className="mb-4">
          <CardHeader titulo="Vai começar a faculdade em 2027? PBMax" sub="R$ 1.200 por mês até o fim do curso, para baixa renda com boa nota no Enem. Vale para públicas e algumas particulares. A pré-inscrição está aberta e é grátis." />
          <Link href="/inscricoes/?f=pbmax" className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface">Ver como se inscrever</Link>
        </Card>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {chips.filter(([f]) => f === "todas" || f === filtro || conta(f) > 0).map(([f, r]) => <Chip key={f} ativo={filtro === f} onClick={() => setFiltro(f)}>{r} ({conta(f)})</Chip>)}
      </div>

      {GRUPOS.map((g) => {
        const l = todas.filter((x) => x.m.momento === g.id && passa(x, filtro));
        if (!l.length) return null;
        return (
          <section key={g.id} className="mb-8">
            <h2 className="font-display text-[20px] font-bold">{g.titulo}</h2>
            <p className="mb-3 text-[13.5px] text-ink-3">{g.sub}</p>
            <ul className="grid items-start gap-3 lg:grid-cols-2">
              {l.map(({ i }) => (
                <li key={i.id} className="min-w-0">
                  <Card>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h3 className="font-display text-[17px] font-bold">{i.sigla}</h3>
                      <TagRuf inst={i} />
                    </div>
                    <p className="mb-2 text-[12.5px] text-ink-3">{i.cidade} – {i.uf}</p>
                    <Bolsas id={i.id} estado={estado} />
                    <Link href={`/inscricoes/?f=${i.id}`} className="mt-1 inline-flex min-h-9 items-center text-[13px] text-ink-3 underline underline-offset-2">Ver datas e inscrição</Link>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <Card>
        <CardHeader titulo="ProUni" sub="Bolsa de 100% ou 50% do governo, em várias destas faculdades. É grátis e usa só a nota do Enem." />
        <Link href="/plano-prouni/" className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-surface">Abrir o Plano ProUni</Link>
      </Card>
    </>
  );
}
