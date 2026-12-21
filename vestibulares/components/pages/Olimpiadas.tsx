"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { EXAMES } from "@/data/exames";
import {
  AREAS_OLIMPIADA, CURSOS_VO_UNICAMP, FONTE_FUVEST_VO, FONTE_UNESP_VO, FONTE_VO_UNICAMP, OLIMPIADAS, PONTOS_UNICAMP, QUADRO_VAGAS_UNICAMP,
  cursosQueAceitam, pontosOuroUnicamp, type AreaOlimpiada, type Olimpiada,
} from "@/data/olimpiadas";
import { janelasDe, situacao } from "@/lib/inscricoes";
import { dataCurta } from "@/lib/format";
import { atualizar, useEstado } from "@/lib/store";
import type { AppState } from "@/lib/types";
import { IconAlert, IconExternal, IconInfo, IconMedal, IconStar } from "../icons";
import { Aviso, Badge, Button, Card, CardHeader, Carregando, Chip, LinkButton, PageHeader, Painel, Segmented, Vazio, cx } from "../ui";

/** Processos de vagas olímpicas e a faculdade de cada um (para abrir em Inscrições). */
const PROCESSOS_VO: { exame: string; inst: string; nome: string }[] = [
  { exame: "olimpicas", inst: "unicamp", nome: "Unicamp" },
  { exame: "olimpicas-usp", inst: "usp", nome: "USP" },
  { exame: "olimpicas-unesp", inst: "unesp", nome: "Unesp" },
  { exame: "olimpicas-ufcg", inst: "ufcg", nome: "UFCG" },
  { exame: "olimpicas-ufc", inst: "ufc", nome: "UFC" },
  { exame: "olimpicas-ufms", inst: "ufms", nome: "UFMS" },
];

type Filtro = "todas" | "engenharia" | "sigo";

function siteOuBusca(o: Olimpiada) {
  return o.site ?? `https://www.google.com/search?q=${encodeURIComponent(`${o.nome} ${o.sigla} inscrições site oficial`)}`;
}

export function Olimpiadas() {
  const estado = useEstado();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filtro, setFiltro] = useState<Filtro>("engenharia");
  const [area, setArea] = useState<AreaOlimpiada | "todas">("todas");

  const abrir = useCallback((id: string | null) => {
    router.replace(id ? `${pathname}?o=${encodeURIComponent(id)}` : pathname, { scroll: false });
  }, [pathname, router]);

  const linhas = useMemo(() => OLIMPIADAS.map((o) => {
    const sit = situacao(o.janelas);
    const { diretos, afins } = cursosQueAceitam(o.sigla);
    return { o, sit, diretos, afins, pontos: pontosOuroUnicamp(o.sigla) };
  }), []);

  if (!estado) return <Carregando />;

  const seguidas = new Set(estado.olimpiadas);
  const publica = estado.perfil.escola === "publica";
  const lista = linhas
    .filter((l) => filtro === "todas" || (filtro === "engenharia" ? l.diretos.length + l.afins.length > 0 : seguidas.has(l.o.id)))
    .filter((l) => area === "todas" || l.o.area === area)
    .sort((a, b) => b.diretos.length - a.diretos.length || b.afins.length - a.afins.length || a.sit.ordem - b.sit.ordem);

  const aberta = OLIMPIADAS.find((o) => o.id === params.get("o"));

  return (
    <>
      <PageHeader
        kicker="Vagas olímpicas"
        titulo="Olimpíadas que abrem portas"
        sub="As olimpíadas que mais contam nas vagas olímpicas de Unicamp, USP, Unesp e UFCG, com o que vale para cada engenharia e quando cada uma costuma abrir inscrição."
      />

      <VagasAbertas estado={estado} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Aviso tom="info" icone={<IconInfo size={16} />}>
          <b>Para entrar em 2028, as medalhas de 2026 e 2027 são as que contam.</b> Na Unicamp 2027, só valem premiações dos dois anos anteriores (2025 e 2026). Se a regra se mantiver, 2027 é o seu último ano para conquistar medalhas. Quase todas as olimpíadas abrem inscrição no 1º semestre e pedem que a <b>escola</b> inscreva: fale com a coordenação já em fevereiro.
        </Aviso>
        {!publica ? (
          <Aviso tom="alerta" icone={<IconAlert size={16} />}>
            Pelo seu perfil (escola privada), a <b>OBFEP</b> não está disponível, porque é só para escolas públicas. A OBMEP aceita escolas privadas, mas na Unicamp ela vale metade de uma OBM ou OBF. Seu foco deve ser <b>OBM, OBF e OBI</b>.
          </Aviso>
        ) : (
          <Aviso tom="sucesso" icone={<IconMedal size={16} />}>
            Você estuda em escola pública: além de OBM, OBF e OBI, você pode fazer a <b>OBMEP</b> e a <b>OBFEP</b>, que valem em quase todas as engenharias da Unicamp.
          </Aviso>
        )}
      </div>

      <div className="mb-4 mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented<Filtro>
          valor={filtro}
          onChange={setFiltro}
          opcoes={[
            { valor: "engenharia", rotulo: "Valem para os meus cursos" },
            { valor: "todas", rotulo: `Todas (${OLIMPIADAS.length})` },
            { valor: "sigo", rotulo: `Sigo (${seguidas.size})` },
          ]}
        />
        <p className="text-[12.5px] text-ink-3">&quot;Valem para os meus cursos&quot; = aceitas em algum dos seus cursos na Unicamp 2027.</p>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <Chip ativo={area === "todas"} onClick={() => setArea("todas")}>Todas as áreas</Chip>
        {(Object.keys(AREAS_OLIMPIADA) as AreaOlimpiada[]).map((a) => (
          <Chip key={a} ativo={area === a} onClick={() => setArea(a)}>{AREAS_OLIMPIADA[a]}</Chip>
        ))}
      </div>

      {lista.length === 0 ? (
        <Vazio icone={<IconStar size={28} />} titulo={filtro === "sigo" ? "Você ainda não segue nenhuma olimpíada" : "Nada com esse filtro"} texto={filtro === "sigo" ? "Abra uma olimpíada e toque em Seguir para montar sua lista." : "Tente outra área."} />
      ) : (
        <ul key={`${filtro}-${area}`} className="cascata grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {lista.map(({ o, sit, diretos, afins, pontos }) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => abrir(o.id)}
                className="levanta flex h-full w-full flex-col rounded-[22px] border border-line bg-surface p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display truncate text-[22px] font-extrabold leading-tight tracking-[-0.03em]">{o.sigla}</span>
                  {seguidas.has(o.id) && <IconStar size={15} filled className="mt-1 shrink-0 text-warn" aria-label="Você segue" />}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-ink-3">{o.nome}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tom={sit.tom}>
                    {sit.tipo === "aberta" && <span className="pulso size-1.5 rounded-full bg-current" aria-hidden />}
                    {sit.rotulo}
                  </Badge>
                  {o.soPublica && <Badge tom="roxo">Só escola pública</Badge>}
                </div>
                <div className="mt-auto pt-3">
                  {diretos.length + afins.length > 0 ? (
                    <p className="text-[12px] text-ink-2">
                      <b className="text-ink">{diretos.length + afins.length}</b> curso{diretos.length + afins.length > 1 ? "s" : ""} seu{diretos.length + afins.length > 1 ? "s" : ""} na Unicamp
                      {pontos != null && <span className="text-ink-3"> · ouro = {pontos} pts</span>}
                    </p>
                  ) : (
                    <p className="text-[12px] text-ink-3">Não vale para os seus cursos na Unicamp</p>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <TabelaUnicamp />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Pontuacao />
        <Card>
          <CardHeader titulo="USP, Unesp e UFCG" sub="Cada uma tem a própria lista de olimpíadas aceitas por curso." />
          <ul className="space-y-3 text-[14px] text-ink-2">
            <li><b className="text-ink">USP (Fuvest):</b> 233 vagas olímpicas em 2027, a maioria em exatas e engenharias. A lista por curso e a pontuação mínima estão no edital da Fuvest. Não conseguimos abrir o site da Fuvest para conferir a lista daqui.</li>
            <li><b className="text-ink">Unesp:</b> 461 vagas em 2027 e 60 olimpíadas aceitas (regionais, nacionais, ibero-americanas e internacionais), listadas no Manual do Candidato.</li>
            <li><b className="text-ink">UFCG:</b> processo próprio (PSVO), com inscrição na página da universidade.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <LinkButton href={FONTE_FUVEST_VO}><IconExternal size={15} /> Edital Fuvest</LinkButton>
            <LinkButton href={FONTE_UNESP_VO}><IconExternal size={15} /> Vestibular Unesp</LinkButton>
          </div>
        </Card>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-ink-3">
        Fontes: Comvest/Unicamp, Vagas Olímpicas 2027 (<a className="text-accent-text underline" href={FONTE_VO_UNICAMP} target="_blank" rel="noreferrer">página oficial</a>), e calendários de 2026 divulgados pelos organizadores e pela imprensa. As datas de 2027 são estimativas até cada olimpíada publicar o regulamento.
      </p>

      <Painel aberto={!!aberta} onFechar={() => abrir(null)} titulo={aberta ? `${aberta.sigla} · ${aberta.nome}` : ""}>
        {aberta && <Detalhe o={aberta} seguindo={seguidas.has(aberta.id)} />}
      </Painel>
    </>
  );
}

function VagasAbertas({ estado }: { estado: AppState }) {
  const itens = PROCESSOS_VO.map((p) => {
    const ex = EXAMES.find((e) => e.id === p.exame);
    if (!ex) return null;
    return { ...p, sit: situacao(janelasDe(ex, estado.acompanhamentos[ex.id])) };
  }).filter((x): x is NonNullable<typeof x> => x != null);
  return (
    <Card tom="escuro">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[18px] font-bold">Inscrições de vagas olímpicas</h2>
        <Link href="/inscricoes/" className="text-[13px] font-medium text-accent hover:underline">Ver todas as inscrições</Link>
      </div>
      <p className="mt-1 text-[13px] text-inv-ink-2">Para usar medalhas que você já tem. Estas são do ingresso 2027.</p>
      <ul className="cascata mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        {itens.map((i) => (
          <li key={i.exame}>
            <Link href={`/inscricoes/?f=${i.inst}`} className="levanta flex h-full flex-col rounded-2xl bg-white/[0.06] p-3.5 hover:bg-white/[0.1]">
              <span className="font-display text-[19px] font-extrabold">{i.nome}</span>
              <span className={cx("mt-1 inline-flex items-center gap-1.5 text-[12.5px] font-medium", i.sit.tipo === "aberta" ? "text-accent" : "text-inv-ink-2")}>
                {i.sit.tipo === "aberta" && <span className="pulso size-1.5 rounded-full bg-current" aria-hidden />}
                {i.sit.rotulo}
              </span>
              {i.sit.detalhe && <span className="text-[12px] text-inv-ink-2">{i.sit.detalhe}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Detalhe({ o, seguindo }: { o: Olimpiada; seguindo: boolean }) {
  const sit = situacao(o.janelas);
  const { diretos, afins } = cursosQueAceitam(o.sigla);
  const pontos = pontosOuroUnicamp(o.sigla);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tom={sit.tom}>{sit.rotulo}</Badge>
        <Badge>{AREAS_OLIMPIADA[o.area]}</Badge>
        {o.soPublica && <Badge tom="roxo">Só escola pública</Badge>}
      </div>
      <p className="text-[14.5px] leading-relaxed text-ink-2">{o.sobre}</p>
      {o.dica && (
        <Aviso tom="acento" icone={<IconMedal size={16} />}>{o.dica}</Aviso>
      )}

      <section className="rounded-[20px] border border-line bg-surface p-4">
        <h3 className="font-display text-[15px] font-bold">Inscrição</h3>
        <p className="mt-1 text-[14px] text-ink-2"><b className="text-ink">Quem inscreve:</b> {o.quemInscreve}</p>
        {o.janelas.length > 0 ? (
          <table className="mt-3 w-full text-[13.5px]">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="py-1 pr-3 font-medium">Edição</th>
                <th className="py-1 pr-3 font-medium">Inscrições</th>
                <th className="py-1 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {o.janelas.map((j) => (
                <tr key={j.ciclo} className="border-t border-line align-top">
                  <td className="py-1.5 pr-3 text-ink-2">{j.ciclo}</td>
                  <td className="tnum py-1.5 pr-3">
                    {j.ini ? `${dataCurta(j.ini)} → ${dataCurta(j.fim)}` : `até ${dataCurta(j.fim)}`}
                    {j.obs && <p className="text-[12px] text-ink-3">{j.obs}</p>}
                  </td>
                  <td className="py-1.5"><Badge tom={j.confirmada ? "sucesso" : "neutro"}>{j.confirmada ? "Divulgada" : "Estimada"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-[13.5px] text-ink-3">Não encontramos as datas de inscrição. Elas costumam sair no regulamento, no início do ano. Confira no site oficial.</p>
        )}
        {o.provas && <p className="mt-3 text-[13.5px] text-ink-2"><b className="text-ink">Provas:</b> {o.provas}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href={siteOuBusca(o)} variante="primario"><IconExternal size={15} /> {o.site ? "Site oficial" : "Buscar site oficial"}</LinkButton>
          <Button
            onClick={() => atualizar((s) => { s.olimpiadas = seguindo ? s.olimpiadas.filter((x) => x !== o.id) : [...s.olimpiadas, o.id]; })}
            aria-pressed={seguindo}
          >
            <IconStar size={15} filled={seguindo} className={seguindo ? "text-warn" : ""} /> {seguindo ? "Seguindo" : "Seguir"}
          </Button>
        </div>
      </section>

      <section className="rounded-[20px] border border-line bg-surface p-4">
        <h3 className="font-display text-[15px] font-bold">Vale para quais cursos da Unicamp (2027)</h3>
        {diretos.length + afins.length === 0 ? (
          <p className="mt-1 text-[13.5px] text-ink-3">Não vale para nenhum dos seus cursos na Unicamp.</p>
        ) : (
          <>
            {pontos != null && <p className="mt-1 text-[13px] text-ink-3">Ouro nacional vale {pontos} pontos{afins.length && !diretos.length ? " (olimpíada afim)" : ""}.</p>}
            <ul className="mt-3 space-y-1.5">
              {diretos.map((c) => (
                <li key={c.curso} className="flex items-start justify-between gap-3 text-[13.5px]">
                  <span>{c.curso}{c.obs && <span className="block text-[12px] text-ink-3">{c.obs}</span>}</span>
                  <Badge tom="sucesso">{c.vagas} vaga{c.vagas > 1 ? "s" : ""}</Badge>
                </li>
              ))}
              {afins.map((c) => (
                <li key={c.curso} className="flex items-start justify-between gap-3 text-[13.5px] text-ink-2">
                  <span>{c.curso} <span className="text-[12px] text-ink-3">(afim: menos pontos)</span></span>
                  <Badge>{c.vagas} vaga{c.vagas > 1 ? "s" : ""}</Badge>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

function TabelaUnicamp() {
  const [aberto, setAberto] = useState(false);
  const cursos = aberto ? CURSOS_VO_UNICAMP : CURSOS_VO_UNICAMP.slice(0, 6);
  return (
    <Card className="mt-8">
      <CardHeader
        titulo="O que cada curso da Unicamp aceita"
        sub="Seus cursos nas Vagas Olímpicas 2027, em ordem de prioridade. Tracejadas: olimpíadas afins (menos pontos)."
        acao={<LinkButton href={QUADRO_VAGAS_UNICAMP}><IconExternal size={15} /> Quadro oficial</LinkButton>}
      />
      <ul className="divide-y divide-line">
        {cursos.map((c) => (
          <li key={c.curso} className="py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[14px] font-semibold">{c.curso}</p>
              <span className="tnum shrink-0 text-[12.5px] text-ink-3">{c.vagas} vaga{c.vagas > 1 ? "s" : ""}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {c.aceitas.map((s) => <Sigla key={s} s={s} />)}
              {c.afins?.map((s) => <Sigla key={s} s={s} afim />)}
            </div>
            {c.obs && <p className="mt-1 text-[12px] text-warn">{c.obs}</p>}
          </li>
        ))}
      </ul>
      {CURSOS_VO_UNICAMP.length > 6 && (
        <Button className="mt-2" tamanho="sm" variante="fantasma" onClick={() => setAberto((v) => !v)}>
          {aberto ? "Mostrar menos" : `Ver os ${CURSOS_VO_UNICAMP.length} cursos`}
        </Button>
      )}
    </Card>
  );
}

const NACIONAIS = new Set(OLIMPIADAS.map((o) => o.sigla));

function Sigla({ s, afim }: { s: string; afim?: boolean }) {
  const nacional = NACIONAIS.has(s);
  return (
    <span
      title={afim ? "Afim: menos pontos e menor prioridade" : nacional ? "Olimpíada brasileira" : "Olimpíada internacional ou ibero-americana"}
      className={cx(
        "rounded-full px-2 py-0.5 text-[11.5px] font-semibold",
        afim ? "border border-dashed border-line-strong text-ink-3" : nacional ? "bg-accent-soft text-accent-text" : "bg-surface-2 text-ink-2",
      )}
    >
      {s}
    </span>
  );
}

function Pontuacao() {
  const linhas: [string, readonly number[]][] = [
    ["Brasileiras (OBM, OBF, OBI, OBQ…)", PONTOS_UNICAMP.brasileira],
    ["Escola pública (OBMEP, OBFEP)", PONTOS_UNICAMP.escolaPublica],
    ["Afins do curso", PONTOS_UNICAMP.afim],
    ["Ibero-americanas", PONTOS_UNICAMP.ibero],
    ["Internacionais", PONTOS_UNICAMP.internacional],
  ];
  return (
    <Card>
      <CardHeader titulo="Pontos por medalha na Unicamp" sub="Quadro de Pontuações 2027. Na ibero-americana e na internacional, só participar já vale 240 e 360 pontos." />
      <table className="tabela-cards tabela-justa w-full text-[13.5px]">
        <thead>
          <tr className="text-left text-[12px] text-ink-3">
            <th className="pb-2 font-medium">Tipo de olimpíada</th>
            <th className="pb-2 text-right font-medium">Bronze</th>
            <th className="pb-2 text-right font-medium">Prata</th>
            <th className="pb-2 text-right font-medium">Ouro</th>
          </tr>
        </thead>
        <tbody className="tnum">
          {linhas.map(([rot, p]) => (
            <tr key={rot} className="border-t border-line">
              <td className="py-2 pr-3">{rot}</td>
              <td data-label="Bronze" className="py-2 text-right">{p[0]}</td>
              <td data-label="Prata" className="py-2 text-right">{p[1]}</td>
              <td data-label="Ouro" className="py-2 text-right font-semibold">{p[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
