"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { EXAMES } from "@/data/exames";
import { BOLSAS } from "@/data/bolsas";
import { CURSOS_FGV } from "@/data/fgv";
import { INSTITUICOES, seloInstituicao, type Instituicao } from "@/data/instituicoes";
import { criarAcompanhamento } from "@/data/inicial";
import { enderecoCom, useFiltro } from "@/lib/filtroUrl";
import { exameDe, mediaEnem, mostraTaxa, notasDoSisu, PROVA_ROTULO } from "@/lib/dominio";
import { dataCurta, dinheiro, fechou, hojeISO, normalizar, numero } from "@/lib/format";
import { janelasDe, melhorSituacao, situacao, DIAS_BREVE, type Situacao } from "@/lib/inscricoes";
import { atualizar, useEstado } from "@/lib/store";
import type { AppState, Exame } from "@/lib/types";
import { inscricaoFeita } from "@/lib/feitas";
import { inscricoesPossiveis } from "@/lib/minhasInscricoes";
import { resultadoDe } from "@/lib/resultados";
import { notaPonderada } from "@/lib/sisu";
import { AntesDePagar } from "../AntesDePagar";
import { PassoAPasso } from "../PassoAPasso";
import { PucsEnem } from "../PucsEnem";
import { Bolsas, SelosBolsa } from "../Bolsas";
import { BotaoInscrito } from "../BotaoInscrito";
import { IconCheck, IconExternal, IconPlus, IconSearch } from "../icons";
import { Aviso, Badge, Button, Carregando, Chip, cx, Input, LinkButton, PageHeader, Painel, Segmented, Stat, Vazio } from "../ui";
import { TagRuf } from "../TagRuf";
import { LinhaResultado } from "../VerResultado";

type Grupo = "nacional" | "publica" | "privada" | "exterior" | "custom";

interface Bloco {
  id: string;
  sigla: string;
  nome: string;
  local: string;
  grupo: Grupo;
  exames: Exame[];
  inst?: Instituicao;
  site: string;
  sit: Situacao;
  porExame: { exame: Exame; sit: Situacao }[];
}

const GRUPO_ROTULO: Record<Grupo, string> = {
  nacional: "Nacional",
  publica: "Pública",
  privada: "Privada",
  exterior: "Exterior",
  custom: "Personalizado",
};

const NACIONAIS = ["enem", "sisu", "prouni", "fies", "behring", "pbmax"];

function montarBlocos(estado: AppState): Bloco[] {
  const sit = (e: Exame) => situacao(janelasDe(e, estado.acompanhamentos[e.id]), undefined, e.semData);
  const bloco = (b: Omit<Bloco, "sit" | "porExame">): Bloco => {
    const porExame = b.exames.map((exame) => ({ exame, sit: sit(exame) }));
    return {
      ...b,
      porExame,
      sit: melhorSituacao(porExame.map((p) => p.sit)),
    };
  };
  const out: Bloco[] = [];
  for (const id of NACIONAIS) {
    const e = EXAMES.find((x) => x.id === id);
    if (e) out.push(bloco({ id: e.id, sigla: e.nome.split(" ")[0], nome: e.nome, local: e.id === "behring" ? "Bolsa para universidade pública" : e.id === "pbmax" ? "Bolsa para quem entrou na faculdade" : "Nacional · online", grupo: "nacional", exames: [e], site: e.site }));
  }
  for (const inst of INSTITUICOES) {
    const exames = (inst.exames ?? []).map((id) => exameDe(estado, id)).filter((e): e is Exame => !!e);
    out.push(bloco({
      id: inst.id,
      sigla: inst.sigla,
      nome: inst.nome,
      local: inst.uf.length === 2 && inst.regiao !== "Exterior" ? `${inst.cidade} – ${inst.uf}` : inst.cidade,
      grupo: inst.tipo === "privada" ? "privada" : inst.tipo === "internacional" ? "exterior" : "publica",
      exames,
      inst,
      site: inst.site,
    }));
  }
  for (const e of estado.examesCustom) {
    out.push(bloco({ id: e.id, sigla: e.nome, nome: e.instituicao, local: e.cidades.join(", "), grupo: "custom", exames: [e], site: e.site }));
  }
  return out;
}

type Filtro = "todas" | "abertas" | "breve" | "feitas";

/** Inscrições próprias abertas agora nesta faculdade (o Sisu conta só no quadro dele). */
function abertasDe(b: Bloco) {
  return b.porExame.filter((p) => p.sit.tipo === "aberta" && p.sit.janela && (b.grupo === "nacional" || !NACIONAIS.includes(p.exame.id)));
}

function tudoFeito(b: Bloco, estado: AppState) {
  const l = abertasDe(b);
  return l.length > 0 && l.every((p) => inscricaoFeita(estado, p.exame.id, p.sit.janela!.ciclo));
}

/** Nomes das inscrições que você já fez em cada quadro, inclusive as de prazo já encerrado. */
function feitasPorBloco(blocos: Bloco[], estado: AppState): Map<string, { nome: string; ano?: string }[]> {
  const minhas = inscricoesPossiveis(estado).filter((x) => x.feita);
  const cidadeFgv = new Map(CURSOS_FGV.map((c) => [c.id, c.cidade as string]));
  return new Map(blocos.map((b) => [b.id, minhas.filter((x) =>
    cidadeFgv.has(x.exameId) ? b.id.startsWith("fgv-") && b.inst?.cidade === cidadeFgv.get(x.exameId)
      : x.exameId === "vo-unesp" ? b.id === "unesp"
        : b.exames.some((e) => e.id === x.exameId) && (b.grupo === "nacional" || !NACIONAIS.includes(x.exameId))).map((x) => ({ nome: x.nome, ano: x.ciclo.match(/20\d\d/)?.[0] }))]));
}

/** Abertas: a que fecha antes vem primeiro. As outras: a que abre antes. */
function dataDaOrdem(b: Bloco) {
  const j = b.sit.janela;
  return (b.sit.tipo === "aberta" ? j?.fim : j?.ini ?? j?.fim) ?? "9";
}

/** Quantos quadros aparecem de cada vez. */
const PAGINA = 24;

export function Inscricoes() {
  const estado = useEstado();
  const router = useRouter();
  const params = useSearchParams();
  const selecionado = params.get("f");
  const [filtro, setFiltro] = useFiltro<Filtro>("ver", "todas", ["todas", "abertas", "breve", "feitas"]);
  const [grupo, setGrupo] = useFiltro<Grupo | "bolsa" | "aqui" | "todos">("grupo", "todos", ["todos", "aqui", "publica", "privada", "bolsa", "nacional", "exterior", "custom"]);
  const [busca, setBusca] = useFiltro<string>("q", "");
  const [pagina, setPagina] = useState({ filtro: "", n: PAGINA });

  const abrir = useCallback((id: string | null) => {
    router.replace(enderecoCom("f", id), { scroll: false });
  }, [router]);

  const blocos = useMemo(() => (estado ? montarBlocos(estado) : []), [estado]);

  if (!estado) return <Carregando />;

  const feitas = new Set(blocos.filter((b) => tudoFeito(b, estado)).map((b) => b.id));
  const jaFiz = feitasPorBloco(blocos, estado);
  const comFeita = blocos.filter((b) => jaFiz.get(b.id)?.length || feitas.has(b.id)).length;
  const abertas = blocos.filter((b) => b.sit.tipo === "aberta" && !feitas.has(b.id)).sort((a, b) => dataDaOrdem(a).localeCompare(dataDaOrdem(b)));
  const breve = blocos.filter((b) => b.sit.tipo === "breve");
  const q = normalizar(busca);
  const lista = blocos
    .filter((b) =>
      (filtro === "todas" || (filtro === "feitas" ? feitas.has(b.id) || !!jaFiz.get(b.id)?.length : filtro === "abertas" ? b.sit.tipo === "aberta" && !feitas.has(b.id) : b.sit.tipo === "aberta" || b.sit.tipo === "breve")) &&
      (grupo === "todos" || (grupo === "aqui" ? b.exames.some((e) => e.prova === "manaus" || e.prova === "online" || e.ingresso.some((i) => /enem/i.test(i))) : grupo === "bolsa" ? !!b.inst && seloInstituicao(b.inst).rotulo === "Bolsa" : b.grupo === grupo)) &&
      (!q || normalizar(`${b.sigla} ${b.nome} ${b.local} ${b.exames.map((e) => e.nome).join(" ")} ${b.inst?.cursos.join(" ") ?? ""}`).includes(q)))
    .sort((a, b) => Number(feitas.has(a.id)) - Number(feitas.has(b.id)) || a.sit.ordem - b.sit.ordem || dataDaOrdem(a).localeCompare(dataDaOrdem(b)) || a.sigla.localeCompare(b.sigla));
  // mudou o filtro: volta para a primeira página
  const chave = `${filtro}|${grupo}|${busca}`;
  const limite = pagina.filtro === chave ? pagina.n : PAGINA;
  const aberto = blocos.find((b) => b.id === selecionado) ?? null;

  return (
    <>
      <PageHeader
        kicker="Inscrições"
        titulo="Onde as inscrições estão abertas"
        sub={`Um quadro para cada faculdade e programa. A situação é calculada pelas datas de hoje (${dataCurta(hojeISO())}). Datas marcadas como estimadas ainda não saíram em edital: confirme sempre no site oficial antes de se planejar.`}
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat rotulo={feitas.size ? "Abertas que faltam" : "Abertas agora"} valor={abertas.length} tom={abertas.length ? "sucesso" : undefined} detalhe={`${abertas.slice(0, 3).map((b) => b.sigla).join(", ") || "Nenhuma hoje"}${feitas.size ? ` · ${feitas.size} já feita${feitas.size > 1 ? "s" : ""}` : ""}`} />
        <Stat rotulo={`Abrem em até ${DIAS_BREVE} dias`} valor={breve.length} tom={breve.length ? "alerta" : undefined} detalhe={breve.slice(0, 3).map((b) => b.sigla).join(", ") || "—"} />
        <Stat rotulo="Faculdades e programas" valor={blocos.length} detalhe="Públicas, privadas e exterior" />
      </div>

      {abertas.some((b) => b.porExame.some((p) => p.sit.tipo === "aberta" && p.exame.id !== "sisu" && p.sit.janela?.ciclo.includes("2027"))) && (
        <div className="mb-5">
          <Aviso tom="info">
            Algumas inscrições abertas agora são do <b>ingresso 2027</b> e usam o Enem 2026, como o Enem-USP. Se você fez o Enem 2026 como concluinte, ainda dá tempo. Seu ciclo principal (provas em 2027) aparece como &quot;Ingresso 2028&quot;.
          </Aviso>
        </div>
      )}

      <PucsEnem aberto={/\bpuc/.test(q)} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented<Filtro>
          valor={filtro}
          onChange={setFiltro}
          opcoes={[
            { valor: "todas", rotulo: "Todas" },
            { valor: "abertas", rotulo: `Abertas (${abertas.length})` },
            { valor: "breve", rotulo: "+ Em breve" },
            ...(comFeita || filtro === "feitas" ? [{ valor: "feitas" as const, rotulo: `Já fiz (${comFeita})` }] : []),
          ]}
        />
        <label className="relative block lg:w-72">
          <IconSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <Input aria-label="Buscar faculdade" placeholder="Buscar faculdade, cidade ou curso…" value={busca} onChange={(e) => setBusca(e.target.value)} className="pl-9" />
        </label>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {([
          ["todos", "Todas"],
          ["aqui", "Dá para fazer de Manaus"],
          ["publica", "Públicas"],
          ["privada", "Particulares"],
          ["bolsa", "Particulares com bolsa"],
          ["nacional", "Programas nacionais"],
          ["exterior", "Exterior"],
          ...(estado.examesCustom.length ? [["custom", "Personalizados"]] : []),
        ] as [Grupo | "bolsa" | "aqui" | "todos", string][]).map(([v, r]) => (
          <Chip key={v} ativo={grupo === v} onClick={() => setGrupo(v)}>{r}</Chip>
        ))}
      </div>

      {lista.length === 0 ? (
        <Vazio titulo="Nada com esse filtro" texto="Tente outro filtro ou limpe a busca." />
      ) : (
        <ul key={`${filtro}-${lista.length}`} className="cascata grid gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {lista.slice(0, limite).map((b) => <Quadro key={b.id} b={b} estado={estado} feito={feitas.has(b.id)} jaFiz={jaFiz.get(b.id) ?? []} acompanhado={b.exames.some((e) => estado.acompanhamentos[e.id] && (b.grupo === "nacional" || !NACIONAIS.includes(e.id)))} onClick={() => abrir(b.id)} />)}
        </ul>
      )}
      {lista.length > limite && (
        <div className="mt-4 flex justify-center">
          <Button onClick={() => setPagina({ filtro: chave, n: limite + PAGINA })}>Mostrar mais ({lista.length - limite} restantes)</Button>
        </div>
      )}

      <Painel aberto={!!aberto} onFechar={() => abrir(null)} titulo={aberto ? aberto.nome : ""}>
        {aberto && <Detalhe b={aberto} estado={estado} />}
      </Painel>
    </>
  );
}

const BORDA: Partial<Record<Situacao["tipo"], string>> = {
  aberta: "border-success/50",
  breve: "border-warn/50",
};

function Quadro({ b, estado, feito, jaFiz, acompanhado, onClick }: { b: Bloco; estado: AppState; feito: boolean; /** Inscrições feitas aqui, mesmo as de prazo encerrado. */ jaFiz: { nome: string; ano?: string }[]; acompanhado: boolean; onClick: () => void }) {
  // com mais de uma aberta, o botão marca a primeira que falta
  const minhas = abertasDe(b);
  const alvo = minhas.find((p) => !inscricaoFeita(estado, p.exame.id, p.sit.janela!.ciclo)) ?? minhas[0];
  const rotuloFeita = jaFiz.length > 1 ? `${jaFiz.length} inscrições feitas` : "Inscrição feita";
  return (
    <li className={cx("levanta flex flex-col rounded-[22px] border bg-surface", BORDA[b.sit.tipo] ?? "border-line")}>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full flex-1 flex-col rounded-[22px] p-4 text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <div className="flex items-start justify-between gap-2">
          <span className="font-display truncate text-[21px] font-extrabold leading-tight tracking-[-0.03em] text-ink">{b.sigla}</span>
          <span className="flex shrink-0 items-center gap-1">
            {acompanhado && <IconCheck size={15} className="text-accent" aria-label="Você acompanha" />}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-[12.5px] text-ink-3">{b.local}</p>
        <div className="mt-3 flex flex-wrap gap-1">
          <Badge tom={feito ? "sucesso" : b.sit.tom}>
            {!feito && b.sit.tipo === "aberta" && <span className="pulso size-1.5 rounded-full bg-current" aria-hidden />}
            {feito && <IconCheck size={12} />}
            {feito ? rotuloFeita : b.sit.rotulo}
          </Badge>
          {!feito && jaFiz.length > 0 && <Badge tom="sucesso"><IconCheck size={12} /> {rotuloFeita}</Badge>}
        </div>
        {/* o ano evita confundir com a próxima, que ainda vai abrir */}
        {!feito && jaFiz.length > 0 && jaFiz.length < 3 && <p className="mt-1.5 text-[12px] font-medium leading-snug text-ink-2">{jaFiz.map(({ nome, ano }) => (!ano || nome.includes(ano) ? nome : b.exames.length > 1 ? `${nome} ${ano}` : `Ingresso ${ano}`)).join(" · ")}</p>}
        <p className="mt-2 line-clamp-2 text-[12px] leading-snug text-ink-3">
          {b.exames.length
            ? b.exames.map((e) => rotuloCurto(e, b)).join(" · ")
            : b.inst?.ingresso.join(" · ")}
        </p>
        <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-2.5">
          {b.inst ? (() => { const s = seloInstituicao(b.inst); return <Badge tom={s.tom} className="uppercase tracking-wide text-[10.5px]">{s.rotulo}</Badge>; })()
            : <span className="text-[11.5px] font-medium text-ink-3">{GRUPO_ROTULO[b.grupo]}</span>}
          {b.inst && <TagRuf inst={b.inst} />}
          {b.inst && <SelosBolsa id={b.inst.id} className="max-w-full !whitespace-normal text-[11px] leading-snug" />}
        </span>
      </button>
      {alvo && <BotaoInscrito exameId={alvo.exame.id} ciclo={alvo.sit.janela!.ciclo} nome={minhas.length > 1 ? alvo.exame.nome : b.sigla} curto className="mx-3 mb-3" />}
    </li>
  );
}

function rotuloCurto(e: Exame, b: Bloco) {
  if (e.id === "sisu" && b.grupo !== "nacional") return "Sisu";
  // EUA: o que decide é a nota de inglês e a taxa
  if (e.ingresso.includes("Inglês (MET)")) return `${b.inst?.ingresso[1]} · ${e.taxa ? `US$ ${e.taxa}` : "grátis"} · ${e.nome}`;
  if (e.id.startsWith("enem-")) return e.nome;
  if (b.grupo === "nacional") return e.formato.split(".")[0];
  return e.nome.replace(/\s\d{4}(\/\d)?/, "").replace(` (${b.sigla})`, "");
}

function Detalhe({ b, estado }: { b: Bloco; estado: AppState }) {
  const temSisu = !!b.inst?.sisu?.length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {b.inst && (() => { const s = seloInstituicao(b.inst); return <Badge tom={s.tom}>{s.rotulo}</Badge>; })()}
        <Badge tom={b.sit.tom}>{b.sit.rotulo}</Badge>
        {b.inst && <SelosBolsa id={b.inst.id} />}
        <span className="text-[13px] text-ink-3">{b.local}</span>
      </div>
      {b.inst?.destaque && <p className="text-[14px] leading-relaxed text-ink-2">{b.inst.destaque}</p>}

      {b.porExame.length === 0 && (
        <Aviso tom="neutro">
          Ainda não temos o calendário desta faculdade cadastrado. Formas de ingresso: <b>{b.inst?.ingresso.join(", ")}</b>. Veja as datas no site oficial e, se quiser, cadastre um vestibular personalizado em Vestibulares.
        </Aviso>
      )}

      {b.porExame.map(({ exame, sit }) => (
        <Processo key={exame.id} exame={exame} sit={sit} estado={estado} via={exame.id === "sisu" && b.grupo !== "nacional"} />
      ))}

      {b.inst && (b.inst.bolsas || b.inst.id in BOLSAS) && (
        <div>
          <h3 className="mb-1.5 text-[13px] font-semibold uppercase tracking-wide text-ink-3">Bolsas</h3>
          {b.inst.bolsas ? <p className="text-[14px] text-ink-2">{b.inst.bolsas}</p> : <Bolsas id={b.inst.id} estado={estado} aberto />}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {b.inst?.id.startsWith("fgv-") && <Link href="/fgv" className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-[14px] font-semibold text-ink hover:bg-surface-2">Todos os cursos da FGV</Link>}
        <LinkButton href={b.site} variante="primario"><IconExternal size={15} /> Site oficial</LinkButton>
        {(temSisu || b.id === "unicamp" || b.id === "usp" || b.inst?.ingresso.includes("ProUni")) && (
          <Link href={`/chances/?inst=${b.id}`} className="inline-flex h-10 items-center rounded-xl border border-line bg-surface px-3.5 text-[14px] font-medium text-ink hover:border-line-strong">
            Ver se eu passo aqui
          </Link>
        )}
      </div>
    </div>
  );
}

/** Cortes de quem não publica nota (Exame.estimativa), comparados com a sua média. */
function Estimativa({ e, media }: { e: NonNullable<Exame["estimativa"]>; media: number | null }) {
  return (
    <div className="mt-3 rounded-xl border border-line bg-surface p-3">
      <h4 className="text-[13.5px] font-semibold text-ink">Notas de corte</h4>
      <ul className="mt-1 divide-y divide-line">
        {e.linhas.map((l) => (
          <li key={l.curso + l.oque} className="flex items-start justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-ink">{l.curso}</p>
              <p className="text-[12.5px] text-ink-3">{l.oque}{l.chute && <b className="font-semibold text-ink-2"> · chute</b>}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tnum text-[14px] font-semibold text-ink">{l.ate ? `${l.de} a ${l.ate}` : l.de}</p>
              {media != null
                ? <Badge tom={media >= (l.ate ?? l.de) ? "sucesso" : media >= l.de ? "alerta" : "perigo"}>{media >= (l.ate ?? l.de) ? l.chute ? "Boa chance" : /mínimo/i.test(l.oque) ? "Acima do mínimo" : `+${numero(media - l.de, 0)}` : media >= l.de ? "Na disputa" : "Abaixo"}</Badge>
                : null}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-3">{media != null && <>Sua média {e.pesos ? "com os pesos" : "simples"}: <b className="tnum text-ink-2">{numero(media, 1)}</b>. </>}{e.base}{e.fonte && <> <a href={e.fonte} target="_blank" rel="noopener noreferrer" className="underline">Fonte dos cortes do Fies</a>.</>}</p>
    </div>
  );
}

function Processo({ exame, sit, estado, via }: { exame: Exame; sit: Situacao; estado: AppState; via: boolean }) {
  const janelas = janelasDe(exame, estado.acompanhamentos[exame.id]);
  const acomp = estado.acompanhamentos[exame.id];
  // a inscrição que vale agora ou, se acabou de fechar, a que ainda espera resultado
  const hoje = hojeISO();
  const esperando = janelas.filter((j) => fechou(j)).map((j) => resultadoDe(exame.id, j.ciclo)).find((r) => r?.data && r.data >= hoje);
  const res = exame.custom ? null : sit.tipo === "aberta" ? resultadoDe(exame.id, sit.janela?.ciclo) : esperando ?? resultadoDe(exame.id, sit.janela?.ciclo);
  const pre = sit.tipo === "aberta" || !sit.janela || fechou(sit.janela) ? undefined : exame.preInscricao;
  const bloqueado = exame.id === "enem-unicamp" && estado.perfil.escola !== "publica";
  return (
    <section className="rounded-2xl border border-line bg-surface-2 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-[15.5px] font-semibold text-ink">{via ? "Entrada pelo Sisu (nota do Enem)" : exame.nome}</h3>
          <p className="mt-0.5 text-[13px] text-ink-3">{via ? "As vagas desta universidade são preenchidas pelo Sisu. A inscrição é única, no site do MEC." : exame.resumo}</p>
        </div>
        <Badge tom={sit.tom}>{sit.rotulo}</Badge>
      </div>

      {exame.quemPode && (
        <div className="mt-3">
          <Aviso tom={bloqueado ? "perigo" : "neutro"}>
            <b>Quem pode:</b> {exame.quemPode}
            {bloqueado && <> Pelo seu perfil (escola {estado.perfil.escola.startsWith("privada") ? "privada" : estado.perfil.escola}), você não se encaixa. Ajuste em Ajustes, se estiver errado.</>}
          </Aviso>
        </div>
      )}

      {!via && (sit.tipo === "aberta" || pre) && !(sit.janela && inscricaoFeita(estado, exame.id, sit.janela.ciclo)) && <PassoAPasso exame={exame} className="mt-3" />}

      {janelas.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="text-left text-[12px] text-ink-3">
                <th className="py-1 pr-3 font-medium">Ciclo</th>
                <th className="py-1 pr-3 font-medium">Inscrições</th>
                <th className="py-1 font-medium max-sm:hidden">Data</th>
              </tr>
            </thead>
            <tbody>
              {janelas.map((j, i) => (
                <tr key={i} className="border-t border-line align-top">
                  <td className="py-1.5 pr-3 text-ink-2">{j.ciclo}</td>
                  <td className="tnum py-1.5 pr-3 text-ink">
                    {j.ini ? `${dataCurta(j.ini)} → ${dataCurta(j.fim)}` : `até ${dataCurta(j.fim)}`} <span className="text-ink-3">{j.fim.slice(0, 4)}</span>
                    <span className="ml-1.5 sm:hidden"><Badge tom={j.confirmada ? "sucesso" : "neutro"}>{j.confirmada ? "Confirmada" : "Estimada"}</Badge></span>
                    {j.obs && <p className="text-[12px] text-ink-3">{j.obs}</p>}
                  </td>
                  <td className="py-1.5 max-sm:hidden"><Badge tom={j.confirmada ? "sucesso" : "neutro"}>{j.confirmada ? "Confirmada" : "Estimada"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-2">
        {exame.prova && <Badge tom={exame.prova === "manaus" ? "sucesso" : exame.prova === "online" ? "info" : "neutro"}>{PROVA_ROTULO[exame.prova]}</Badge>}
        {mostraTaxa(exame) && <span>
          Taxa:{" "}
          <b className="text-ink">
            {exame.taxa == null ? "—" : exame.taxa === 0 ? "grátis" : exame.moeda && exame.moeda !== "BRL" ? `${exame.moeda} ${exame.taxa}` : dinheiro(exame.taxa)}
          </b>
          {exame.taxa ? " (aprox.)" : ""}
        </span>}
        {exame.taxaObs && <span className="text-ink-3">{exame.taxaObs}</span>}
      </div>

      {exame.estimativa && <Estimativa e={exame.estimativa} media={exame.estimativa.pesos ? notaPonderada(notasDoSisu(estado), exame.estimativa.pesos) : mediaEnem(notasDoSisu(estado))} />}

      {res?.onde && <LinhaResultado quando={res.quando} onde={res.onde} nome={exame.nome} className="mt-3" />}

      {!via && sit.tipo === "aberta" && !(sit.janela && inscricaoFeita(estado, exame.id, sit.janela.ciclo)) && <AntesDePagar exame={exame} className="mt-3" />}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!via && sit.tipo === "aberta" && sit.janela && <BotaoInscrito exameId={exame.id} ciclo={sit.janela.ciclo} nome={exame.nome} className="h-9 text-[13.5px]" />}
        <LinkButton href={pre ?? exame.site} className="h-9 text-[13.5px]"><IconExternal size={14} /> {via ? "Site do Sisu" : pre ? "Fazer a pré-inscrição" : exame.semData ? "Fazer o cadastro" : "Página da inscrição"}</LinkButton>
        {acomp ? (
          <Link href={`/vestibulares/?id=${exame.id}`} className="inline-flex h-9 items-center rounded-xl px-3 text-[13.5px] font-medium text-accent-text hover:bg-accent-soft">
            <IconCheck size={14} className="mr-1" /> No seu plano · editar datas
          </Link>
        ) : (
          <Button tamanho="sm" onClick={() => atualizar((s) => { s.acompanhamentos[exame.id] = criarAcompanhamento(exame, "interesse"); })}>
            <IconPlus size={14} /> Acompanhar
          </Button>
        )}
      </div>
    </section>
  );
}
